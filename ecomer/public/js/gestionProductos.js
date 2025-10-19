document.addEventListener('DOMContentLoaded', cargarProductos);

async function cargarProductos() {
    const tbody = document.querySelector('.products-table tbody');
    tbody.innerHTML = '<tr><td colspan="8">Cargando...</td></tr>';
    try {
        const res = await fetch('http://localhost:3000/api/productos');
        const productos = await res.json();

        if (!Array.isArray(productos) || productos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8">No hay productos</td></tr>';
            return;
        }

        tbody.innerHTML = '';
        productos.forEach(producto => {
            tbody.innerHTML += `
                <tr>
                    <td>${producto.id}</td>
                    <td class="product-image"><img src="${producto.img || ''}" alt="${producto.nombre}" style="max-width:60px;max-height:60px;"></td>
                    <td>${producto.nombre}</td>
                    <td>${producto.categoria}</td>
                    <td>${Number(producto.precio).toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })}</td>
                    <td>${producto.stock}</td>
                    <td><span class="status-badge ${producto.estado === 'activo' ? 'active' : 'inactive'}">${producto.estado || 'activo'}</span></td>
                    <td class="actions">
                        <button class="btn-edit" data-id="${producto.id}"><i class='bx bx-edit'></i></button>
                        <button class="btn-delete" data-id="${producto.id}"><i class='bx bx-trash'></i></button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="8">Error al cargar productos</td></tr>';
    }
}

document.addEventListener('click', async function(e) {
    if (e.target.closest('.btn-delete')) {
        const id = e.target.closest('.btn-delete').dataset.id;
        if (confirm('¿Seguro que deseas eliminar este producto?')) {
            const res = await fetch(`http://localhost:3000/api/productos/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                cargarProductos();
            } else {
                alert('Error al eliminar producto');
            }
        }
    }
    
});

// Modal y formulario
const modal = document.getElementById('modal-producto');
const cerrarModal = document.getElementById('cerrar-modal');
const form = document.getElementById('form-producto');
const modalTitulo = document.getElementById('modal-titulo');
const guardarBtn = document.getElementById('guardar-btn');

// Abrir modal para agregar
document.getElementById('add-product-btn').addEventListener('click', () => {
    modalTitulo.textContent = 'Agregar Producto';
    form.reset();
    document.getElementById('producto-id').value = '';
    modal.style.display = 'block';
});

// Cerrar modal
cerrarModal.onclick = () => modal.style.display = 'none';
window.onclick = e => { if (e.target === modal) modal.style.display = 'none'; };

// Abrir modal para editar
document.addEventListener('click', async function(e) {
    if (e.target.closest('.btn-edit')) {
        const id = e.target.closest('.btn-edit').dataset.id;
        const res = await fetch(`http://localhost:3000/api/productos`);
        const productos = await res.json();
        const prod = productos.find(p => p.id == id);
        if (prod) {
            modalTitulo.textContent = 'Editar Producto';
            document.getElementById('producto-id').value = prod.id;
            document.getElementById('nombre').value = prod.nombre;
            document.getElementById('img').value = prod.img || '';
            document.getElementById('precio').value = prod.precio;
            document.getElementById('categoria').value = prod.categoria;
            document.getElementById('marca').value = prod.marca || '';
            document.getElementById('descripcion').value = prod.descripcion || '';
            document.getElementById('stock').value = prod.stock;
            document.getElementById('sabor').value = prod.sabor || '';
            document.getElementById('estado').value = prod.estado || 'activo';
            modal.style.display = 'block';
        }
    }
});

// Guardar producto (crear o editar)
form.onsubmit = async function(e) {
    e.preventDefault();
    const id = document.getElementById('producto-id').value;
    const formData = new FormData(form);

    let url = 'http://localhost:3000/api/productos';
    let method = 'POST';

    if (id) {

        alert('La edición con imagen no está implementada en este ejemplo.');
        return;
    }

    const res = await fetch(url, {
        method,
        body: formData
    });
    const data = await res.json();
    if (data.success) {
        modal.style.display = 'none';
        cargarProductos();
    } else {
        alert('Error al guardar producto');
    }
};