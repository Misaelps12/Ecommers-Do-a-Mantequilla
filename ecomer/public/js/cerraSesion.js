function cerrarSesion() {
    if (confirm('¿Seguro que deseas cerrar sesión?')) {
        localStorage.removeItem('usuarioLogueado');
        window.location.href = '../pages/registro.html';
    }
}
