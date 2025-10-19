const contenedorTarjetas = document.getElementById('productos-container');

function crearTarjetasProductos(productos) {
    // Limpiar contenedor antes de agregar productos (opcional)
    contenedorTarjetas.innerHTML = '';
    
    //Crear las tarjetas de productos
    productos.forEach(producto => {
        const nuevoProducto = document.createElement('div');
        nuevoProducto.className = 'tarjeta-producto';
        nuevoProducto.innerHTML = `
            <img src="${producto.img}" alt="${producto.nombre}">
            <h3>${producto.nombre}</h3>
            <p>Precio: $${producto.precio.toLocaleString()}</p>
            <button class="btn-agregar" data-id="${producto.id}">Agregar al carrito</button>
        `;
         // Agregar el evento al botón de agregar una Nueva tarjeta
        contenedorTarjetas.appendChild(nuevoProducto);
        // Asignar el evento al botón de agregar al carrito
        nuevoProducto.getElementsByTagName('button')[0].addEventListener('click',() => agregarAlCarrito(producto));
    });
}

crearTarjetasProductos(productos);


async function cargarProductos() {
    const res = await fetch('http://localhost:3000/api/productos');
    const productos = await res.json();
    crearTarjetasProductos(productos);
}

document.addEventListener('DOMContentLoaded', cargarProductos);

