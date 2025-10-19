// server.js
const express = require('express');
const mysql = require('mysql2/promise'); // Usamos la versión con promesas
const bodyParser = require('body-parser');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');

const app = express();
const puerto = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// Configuración del pool de conexiones MySQL
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'ecomers',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Middleware de autenticación JWT
const autenticar = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return res.status(401).send('Acceso no autorizado');

        const decoded = jwt.verify(token, 'tu_secreto_jwt');
        req.userId = decoded.id;
        next();
    } catch (error) {
        res.status(401).send('Token inválido');
    }
};

// Verificar conexión al iniciar
async function verificarConexion() {
    try {
        const connection = await pool.getConnection();
        console.log('Conexión exitosa a la base de datos');
        connection.release();
    } catch (error) {
        console.error('Error al conectar a la base de datos:', error);
        process.exit(1);
    }
}
verificarConexion();

// Ruta para contacto (convertida a async/await)
app.post('/enviar', async (req, res) => {
    try {
        const { nombre, email, mensaje } = req.body;
        
        await pool.execute(
            'INSERT INTO contacto (nombre, email, mensaje) VALUES (?, ?, ?)',
            [nombre, email, mensaje]
        );
        
        res.status(200).send('Datos recibidos y guardados.');
    } catch (error) {
        console.error('Error al guardar los datos:', error);
        res.status(500).send('Error en el servidor.');
    }
});

// Ruta para registro (convertida a async/await)
app.post('/register', async (req, res) => {
    try {
        const { nombre, email, password, rol = 'user' } = req.body;
        
        // Verificar si el usuario ya existe
        const [users] = await pool.execute(
            'SELECT id FROM usuarios WHERE email = ?', 
            [email]
        );
        
        if (users.length > 0) {
            return res.status(400).send('El usuario ya existe');
        }
        
        await pool.execute(
            'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
            [nombre, email, password, rol]
        );
        
        res.status(200).send('Datos recibidos y guardados.');
    } catch (error) {
        console.error('Error al registrar usuario:', error);
        res.status(500).send('Error en el servidor.');
    }
});

// Ruta para login 
app.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const [users] = await pool.execute(
            'SELECT id, nombre, email, rol FROM usuarios WHERE email = ? AND password = ?',
            [email, password]
        );
        
        if (users.length === 0) {
            return res.status(401).send('Correo o contraseña incorrectos');
        }

        const user = users[0];
        const token = jwt.sign(
            { id: user.id, email: user.email, rol: user.rol },
            'tu_secreto_jwt',
            { expiresIn: '1h' }
        );

        res.json({
            nombre: user.nombre,
            email: user.email,
            rol: user.rol,
            token
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).send('Error en el servidor.');
    }
});

// Ruta para carrito 
app.post('/api/carrito/agregar', autenticar, async (req, res) => {
    try {
        const { producto_id, cantidad = 1 } = req.body;
        const userId = req.userId;

        // Verificar si el producto existe
        const [products] = await pool.execute(
            'SELECT id FROM productos WHERE id = ?',
            [producto_id]
        );
        
        if (products.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        // Verificar si ya está en el carrito
        const [cartItems] = await pool.execute(
            'SELECT id, cantidad FROM carrito WHERE usuario_id = ? AND producto_id = ?',
            [userId, producto_id]
        );

        let nuevaCantidad;
        
        if (cartItems.length > 0) {
            nuevaCantidad = cartItems[0].cantidad + cantidad;
            await pool.execute(
                'UPDATE carrito SET cantidad = ? WHERE id = ?',
                [nuevaCantidad, cartItems[0].id]
            );
        } else {
            nuevaCantidad = cantidad;
            await pool.execute(
                'INSERT INTO carrito (usuario_id, producto_id, cantidad) VALUES (?, ?, ?)',
                [userId, producto_id, cantidad]
            );
        }

        res.json({ 
            success: true,
            nuevaCantidad,
            message: 'Producto agregado al carrito'
        });
    } catch (error) {
        console.error('Error al agregar al carrito:', error);
        res.status(500).json({ 
            success: false,
            error: 'Error al agregar al carrito' 
        });
    }
});

// Ruta para obtener todos los productos
app.get('/api/productos', async (req, res) => {
    try {
        const [productos] = await pool.execute('SELECT * FROM productos');
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener productos' });
    }
});

// Productos para perros
app.get('/api/productos/perros', async (req, res) => {
    try {
        const [productos] = await pool.execute("SELECT * FROM productos WHERE categoria = 'perro'");
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener productos de perros' });
    }
});

// Productos para gatos
app.get('/api/productos/gatos', async (req, res) => {
    try {
        const [productos] = await pool.execute("SELECT * FROM productos WHERE categoria = 'gato'");
        res.json(productos);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener productos de gatos' });
    }
});

// Ruta para procesar compra y descontar stock
app.post('/api/comprar', async (req, res) => {
    const productos = req.body.productos;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Verificar stock y descontar
        for (const prod of productos) {
            const [rows] = await connection.execute(
                'SELECT stock FROM productos WHERE id = ? FOR UPDATE',
                [prod.id]
            );
            if (!rows.length || rows[0].stock < (prod.cantidad || 1)) {
                await connection.rollback();
                return res.json({ success: false, message: `No hay suficiente stock para: ${prod.nombre}` });
            }
            await connection.execute(
                'UPDATE productos SET stock = stock - ? WHERE id = ?',
                [prod.cantidad || 1, prod.id]
            );
        }

        await connection.commit();
        res.json({ success: true });
    } catch (error) {
        await connection.rollback();
        res.json({ success: false, message: 'Error al procesar la compra' });
    } finally {
        connection.release();
    }
});

// Configuración de almacenamiento de multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, 'public', 'uploads'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Ruta para subir foto de usuario
app.post('/api/usuario/foto', upload.single('foto'), async (req, res) => {
    const userId = req.body.userId; // Debes enviar el ID del usuario
    const fotoPath = '/uploads/' + req.file.filename;
    try {
        await pool.execute('UPDATE usuarios SET foto = ? WHERE id = ?', [fotoPath, userId]);
        res.json({ success: true, foto: fotoPath });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Error al guardar la foto' });
    }
});

// Configuración de almacenamiento para imágenes de productos
const storageProductos = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, './public', 'uploads', 'productos'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const uploadProducto = multer({ storage: storageProductos });

// Ruta para agregar producto con imagen
app.post('/api/productos', uploadProducto.single('imgFile'), async (req, res) => {
    console.log(req.body, req.file);
    const { nombre, precio, categoria, marca, descripcion, stock, sabor, estado } = req.body;
    let img = '';
    if (req.file) {
        img = '/uploads/productos/' + req.file.filename;
    }
    try {
        await pool.execute(
            'INSERT INTO productos (nombre, img, precio, categoria, marca, descripcion, stock, sabor, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [nombre, img, precio, categoria, marca, descripcion, stock, sabor, estado || 'activo']
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Error al crear producto' });
    }
});

// Ruta para agregar producto sin imagen
app.post('/api/productos/sin-imagen', async (req, res) => {
    const { nombre, precio, categoria, marca, descripcion, stock, sabor, estado } = req.body;
    try {
        await pool.execute(
            'INSERT INTO productos (nombre, precio, categoria, marca, descripcion, stock, sabor, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [nombre, precio, categoria, marca, descripcion, stock, sabor, estado || 'activo']
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Error al crear producto' });
    }
});

// Eliminar producto por ID
app.delete('/api/productos/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.execute('DELETE FROM productos WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Error al eliminar producto' });
    }
});

app.listen(puerto, () => {
    console.log(`Servidor corriendo en http://localhost:${puerto}`);
});