function agregarAlCarrito(producto) {
    // Obtener el carrito actual del localStorage
    let carrito = JSON.parse(localStorage.getItem('productos')) || [];

    //Buscar si el producto ya está en el carrito
    const indice = carrito.findIndex(item => item.id === producto.id);

    //Si el producto no existe, lo agregamos con cantidad 1
    if (indice === -1) {
        const nuevoProducto = {
            ...producto,
            cantidad: 1
        };
        carrito.push(nuevoProducto);
    }
    // 4. Si ya existe, sumamos 1 a la cantidad
    else {
        carrito[indice].cantidad += 1;
    }

    //Guardar el carrito actualizado
    localStorage.setItem('productos', JSON.stringify(carrito));

    // Actualizar el contador del carrito
    actualizarNumeroCarrito();

    //Devolver la nueva cantidad (opcional)
    return carrito[indice === -1 ? carrito.length - 1 : indice].cantidad;
}

// Función auxiliar para actualizar el contador (puede obtener datos de localStorage o del servidor)
async function actualizarNumeroCarrito(modo = 'cliente') {
    if (modo === 'cliente') {
        const carrito = JSON.parse(localStorage.getItem('productos')) || [];
        const total = carrito.reduce((sum, item) => sum + item.cantidad, 0);
        document.querySelector('.carrito-contador').textContent = total;
    } else {
        try {
            const respuesta = await fetch('/api/carrito/total');
            const datos = await respuesta.json();
            document.querySelector('.carrito-contador').textContent = datos.total;
        } catch (error) {
            console.error('Error al obtener total del carrito:', error);
        }
    }
}

function restarAlCarrito(producto) {
    // Obtener los productos guardados en localStorage (si existen)
    const memoria = JSON.parse(localStorage.getItem('productos')) || [];

    // Verificar si el producto ya está en el carrito
    const indiceProducto = memoria.findIndex(p => p.id === producto.id);

    if (indiceProducto === -1) {
        // Si el producto NO está en el carrito, no hacemos nada (o podrías lanzar un error)
        console.warn("El producto no está en el carrito");
        return; // Salimos de la función
    } else {
        // Si el producto YA está en el carrito, disminuimos su cantidad
        memoria[indiceProducto].cantidad--;

        // Si la cantidad llega a 0, lo eliminamos del carrito
        if (memoria[indiceProducto].cantidad <= 0) {
            memoria.splice(indiceProducto, 1);
        }
    }

    // Guardamos el carrito actualizado en localStorage
    localStorage.setItem('productos', JSON.stringify(memoria));

    // Actualizamos el número del carrito en la página
    actualizarNumeroCarrito();
}

//Toma un producto del carrito y le agrega 1 y lo devuelve
function getNuevoProductoParaMemoria(producto) {
    const nuevoProducto = { ...producto, cantidad: 1 };
    return nuevoProducto;
}

const cuentaCarritoElement = document.getElementById('cuenta-carrito');

function actualizarNumeroCarrito() {
    // Obtenemos los productos del carrito (o array vacío si no hay)
    const memoria = JSON.parse(localStorage.getItem('productos')) || [];
    
    //Calculamos el total de productos
    const totalProductos = memoria.reduce((total, producto) => {
        return total + (producto.cantidad || 0); // Usamos || 0 por seguridad
    }, 0);
    
    //Actualizamos TODOS los elementos con la clase "numero-carrito"
    document.querySelectorAll('.numero-carrito').forEach(element => {
        element.textContent = totalProductos;
    });
    
    //Actualizamos el elemento específico del carrito (con verificación)
    if (cuentaCarritoElement) {
        cuentaCarritoElement.textContent = totalProductos;
    }
}


const botonComprar = document.getElementById('boton-comprar');

// Función para comprar (vacía el carrito y muestra confirmación)
function comprar() {
  const carrito = JSON.parse(localStorage.getItem('productos')) || [];
  
  if (carrito.length === 0) {
    alert("⚠️ El carrito está vacío. Agrega productos antes de comprar.");
    return;
  }

  // Simular proceso de compra
  alert("✅ Compra realizada con éxito. ¡Gracias por tu compra!");
  
  // Vaciar el carrito después de comprar
  localStorage.removeItem('productos');
  
  // Actualizar la UI
  actualizarNumeroCarrito();
  crearTarjetasProductos();
}

// Evento al hacer clic en "Comprar"
botonComprar.addEventListener('click', comprar);

// Opcional: Deshabilitar botón si el carrito está vacío
function actualizarBotonComprar() {
  const carrito = JSON.parse(localStorage.getItem('productos')) || [];
  botonComprar.disabled = carrito.length === 0;
}

// Ejecutar al cargar la página y cuando cambie el carrito
document.addEventListener('DOMContentLoaded', actualizarBotonComprar);
window.addEventListener('storage', actualizarBotonComprar);

//Ejecutamos al cargar la página para mostrar el número actual
document.addEventListener('DOMContentLoaded', actualizarNumeroCarrito);
document.getElementById('comprar').addEventListener('click', comprarCarrito);
