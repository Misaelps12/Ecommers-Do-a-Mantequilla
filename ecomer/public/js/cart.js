// Elementos del DOM
const elementos = {
  contenedor: document.getElementById('productos-container'),
  unidades: document.getElementById('unidades'),
  precio: document.getElementById('precio'),
  reiniciar: document.getElementById('reiniciarCarrito'),
  comprar: document.getElementById('comprar'),
  cuentaCarrito: document.getElementById('cuenta-carrito')
};

// Inicialización al cargar la página
document.addEventListener('DOMContentLoaded', function() {
  // Mostrar productos y totales inmediatamente
  actualizarInterfazCompleta();
  
  // Configurar eventos
  configurarEventos();
});

function actualizarInterfazCompleta() {
  crearTarjetasProductos();
  actualizarTotales();
  actualizarNumeroCarrito(); // Esta línea asegura que el número se mantenga
}

function configurarEventos() {
  // Evento para reiniciar carrito
  elementos.reiniciar?.addEventListener('click', function() {
    localStorage.removeItem('productos');
    actualizarInterfazCompleta();
  });

  // Evento para comprar
  elementos.comprar?.addEventListener('click', async function() {
    const productos = obtenerProductos();
    if (productos.length === 0) {
      alert('El carrito está vacío');
      return;
    }

    // Verificar stock antes de comprar
    let sinStock = productos.find(p => (p.cantidad || 1) > (p.stock || 0));
    if (sinStock) {
      alert(`No hay suficiente stock para: ${sinStock.nombre}`);
      return;
    }

    // Realizar la compra en el backend
    try {
      const res = await fetch('http://localhost:3000/api/comprar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productos })
      });
      const data = await res.json();
      if (data.success) {
        alert('Compra realizada con éxito! Total: $' + calcularTotal(productos).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' }));
        localStorage.removeItem('productos');
        actualizarInterfazCompleta();
      } else {
        alert(data.message || 'Error al realizar la compra');
      }
    } catch (error) {
      alert('Error al conectar con el servidor');
    }
  });
}

// Funciones principales
function crearTarjetasProductos() {
  const productos = obtenerProductos();
  elementos.contenedor.innerHTML = productos.length === 0 
    ? '<p class="mensaje-vacio">No hay productos en el carrito</p>'
    : productos.map(crearTarjetaProducto).join('');

  if (productos.length > 0) {
    agregarEventosProductos();
  }
}

// Funciones auxiliares
function obtenerProductos() {
  return JSON.parse(localStorage.getItem('productos')) || [];
}

function guardarProductos(productos) {
  localStorage.setItem('productos', JSON.stringify(productos));
}

function crearTarjetaProducto(producto) {
  return `
    <div class="tarjeta-producto" data-id="${producto.id}">
      <img src="${producto.img}" alt="${producto.nombre}">
      <h3>${producto.nombre}</h3>
      <p>Precio: ${producto.precio.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })}</p>
      <div class="contador">
        <button class="btn-restar">-</button>
        <span class="cantidad">${producto.cantidad || 1}</span>
        <button class="btn-sumar">+</button>
      </div>
    </div>
  `;
}

// Manejo de eventos de productos
function agregarEventosProductos() {
  document.querySelectorAll('.btn-sumar').forEach(btn => {
    btn.addEventListener('click', manejarSuma);
  });

  document.querySelectorAll('.btn-restar').forEach(btn => {
    btn.addEventListener('click', manejarResta);
  });
}

function manejarSuma(e) {
  const tarjeta = e.target.closest('.tarjeta-producto');
  const productoId = tarjeta.dataset.id;
  const productos = obtenerProductos();
  const producto = productos.find(p => p.id == productoId);
  
  if (producto) {
    producto.cantidad++;
    guardarProductos(productos);
    actualizarInterfazCompleta();
  }
}

function manejarResta(e) {
  const tarjeta = e.target.closest('.tarjeta-producto');
  const productoId = tarjeta.dataset.id;
  const productos = obtenerProductos();
  const index = productos.findIndex(p => p.id == productoId);
  
  if (index !== -1) {
    const producto = productos[index];
    producto.cantidad--;
    
    if (producto.cantidad <= 0) {
      productos.splice(index, 1);
    }
    
    guardarProductos(productos);
    actualizarInterfazCompleta();
  }
}

// Funciones de cálculo y actualización
function actualizarTotales() {
  const productos = obtenerProductos();
  const { unidades, precio } = productos.reduce((total, producto) => ({
    unidades: total.unidades + (producto.cantidad || 0),
    precio: total.precio + (producto.precio * (producto.cantidad || 0))
  }), { unidades: 0, precio: 0 });

  elementos.unidades.textContent = unidades;
  elementos.precio.textContent = precio.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' });
}

function calcularTotal(productos) {
  return productos.reduce((total, producto) => 
    total + (producto.precio * (producto.cantidad || 0)), 0);
}

function actualizarNumeroCarrito() {
  const totalProductos = obtenerProductos().reduce(
    (total, producto) => total + (producto.cantidad || 0), 0);
  
  // Actualizar todos los contadores en la página
  document.querySelectorAll('.numero-carrito').forEach(el => {
    el.textContent = totalProductos;
  });
  
  // Actualizar el contador principal si existe
  if (elementos.cuentaCarrito) {
    elementos.cuentaCarrito.textContent = totalProductos;
  }
}