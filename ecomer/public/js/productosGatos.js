
//Agregamos los datos de los productos de gatos al carrito de compras
const productos = [
   {
    id: 1,
    nombre: "Comida húmeda Churú Atún",
    img: "../Imagenes/gato/Churu de atun 56 GR.png", 
    precio: 1000,
    categoria: "Snacks",
    marca: "Churu",
    descripcion: "Comida húmeda para gatos sabor atún",
    stock: 15,
    sabor: "atún",
  },
  
   {
    id: 2,
    nombre: "Comida húmeda Churú Atún",
    img: "../Imagenes/gato/Churu de atun 56 GR.png",
    precio: 2000,
    categoria: "Snacks",
    marca: "Churu",
    descripcion: "Comida húmeda para gatos sabor atún",
    stock: 15,
    sabor: "atún",
  },
  
   {
    id: 3,
    nombre: "Comida húmeda Churú Atún",
    img: "../Imagenes/gato/Churu de atun 56 GR.png",
    precio: 3000,
    categoria: "Snacks",
    marca: "Churu",
    descripcion: "Comida húmeda para gatos sabor atún",
    stock: 15,
    sabor: "atún",
  },
   
  {
    id: 4,
    nombre: "Comida húmeda Churú Atún",
    img: "../Imagenes/gato/Churu de atun 56 GR.png",
    precio: 4000,
    categoria: "Snacks",
    marca: "Churu",
    descripcion: "Comida húmeda para gatos sabor atún",
    stock: 15,
    sabor: "atún",
  },

   {
    id: 5,
    nombre: "Comida húmeda Churú Atún",
    img: "../Imagenes/gato/Churu de atun 56 GR.png",
    precio: 5000,
    categoria: "Snacks",
    marca: "Churu",
    descripcion: "Comida húmeda para gatos sabor atún",
    stock: 15,
    sabor: "atún",
  },

   {
    id: 6,
    nombre: "Comida húmeda Churú Atún",
    img: "../Imagenes/gato/Churu de atun 56 GR.png",
    precio: 6000,
    categoria: "Snacks",
    marca: "Churu",
    descripcion: "Comida húmeda para gatos sabor atún",
    stock: 15,
    sabor: "atún",
  },
]
async function cargarProductos() {
    const res = await fetch('http://localhost:3000/api/productos');
    const productos = await res.json();
    const productosPerros = productos.filter(p => p.categoria === 'perro');
    crearTarjetasProductos(productosPerros);
}


