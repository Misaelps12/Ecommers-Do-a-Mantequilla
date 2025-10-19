// Redirige al registro si el usuario no está logueado
if (localStorage.getItem('usuarioLogueado') !== 'true') {
    window.location.href = '../pages/registro.html';
}






