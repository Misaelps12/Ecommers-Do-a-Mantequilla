(function () {

    document.addEventListener("DOMContentLoaded", () => {
        const formLogin = document.querySelector(".form-login");
        if (!formLogin) return;

        const inputEmail = document.querySelector("#loginUserEmail");
        const inputPassword = document.querySelector("#loginUserPassword");
        if (!inputEmail || !inputPassword) return;

        const alertaError = document.querySelector(".form-login .alerta-Error");
        const alertaExito = document.querySelector(".form-login .alerta-Exito");

        const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-.]+$/;
        const passwordRegex = /^.{4,12}$/;

        const estadoValidacionCampos = {
            userEmail: false,
            userPassword: false,
        };

        //Verifica si el usuario ya está logueado
        if (localStorage.getItem('usuarioLogueado') === 'true') {
            redirigirSegunRol();
        }

        formLogin.addEventListener("submit", e => {
            e.preventDefault();
            enviarFormulario();
        });

        inputEmail.addEventListener("input", () => {
            validarCampo(emailRegex, inputEmail, "El correo solo puede contener letras, números, guiones y guíon bajo.");
        });

        inputPassword.addEventListener("input", () => {
            validarCampo(passwordRegex, inputPassword, "La contraseña tiene que ser de 4 a 12 digitos.");
        });

        function validarCampo(regularExpresion, campo, mensaje) {
            const valido = regularExpresion.test(campo.value);
            if (valido) {
                eliminarAlerta(campo.parentElement.parentElement);
                estadoValidacionCampos[campo.name] = true;
                campo.parentElement.classList.remove("error");
                return;
            }
            estadoValidacionCampos[campo.name] = false;
            mostrarAlertar(campo.parentElement.parentElement, mensaje);
            campo.parentElement.classList.add("error");
        }

        function mostrarAlertar(referencia, mensaje) {
            eliminarAlerta(referencia);
            const alertaDiv = document.createElement("div");
            alertaDiv.classList.add("alerta");
            alertaDiv.textContent = mensaje;
            referencia.appendChild(alertaDiv);
        }

        function eliminarAlerta(referencia) {
            const alerta = referencia.querySelector(".alerta");
            if (alerta) {
                alerta.remove();
            }
        }

        // Funciones de validación
        function validarCampo(regularExpresion, campo, mensaje) {
            const valido = regularExpresion.test(campo.value);
            if (valido) {
                eliminarAlerta(campo.parentElement.parentElement);
                estadoValidacionCampos[campo.name] = true;
                campo.parentElement.classList.remove("error");
                return;
            }
            estadoValidacionCampos[campo.name] = false;
            mostrarAlerta(campo.parentElement.parentElement, mensaje);
            campo.parentElement.classList.add("error");
        }

        function mostrarAlerta(referencia, mensaje) {
            eliminarAlerta(referencia);
            const alertaDiv = document.createElement("div");
            alertaDiv.classList.add("alerta");
            alertaDiv.textContent = mensaje;
            referencia.appendChild(alertaDiv);
        }

        function eliminarAlerta(referencia) {
            const alerta = referencia.querySelector(".alerta");
            if (alerta) {
                alerta.remove();
            }
        }

        // Función para redirigir según el rol
        function redirigirSegunRol() {
            const rol = localStorage.getItem('rolUsuario');
            if (rol === 'admin') {
                window.location.href = '../pages/panelAdmin.html';
            } else {
                window.location.href = '../pages/carrito.html';
            }
        }

        // Función principal para enviar el formulario
        async function enviarFormulario() {
            if (!estadoValidacionCampos.userEmail || !estadoValidacionCampos.userPassword) {
                mostrarMensajeError('Por favor, completa todos los campos correctamente.');
                return;
            }

            try {
                const response = await fetch('http://localhost:3000/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email: inputEmail.value,
                        password: inputPassword.value
                    })
                });

                if (!response.ok) {
                    throw new Error('Credenciales incorrectas o error del servidor');
                }

                const data = await response.json();
                manejarRespuestaExitosa(data);

            } catch (error) {
                mostrarMensajeError(error.message || 'Error al iniciar sesión. Inténtalo de nuevo.');
                console.error('Error en el login:', error);
            }
        }

        function manejarRespuestaExitosa(data) {
            // Guardar datos de sesión
            localStorage.setItem('usuarioLogueado', 'true');
            localStorage.setItem('rolUsuario', data.rol);
            localStorage.setItem('nombreUsuario', data.nombre);
            localStorage.setItem('emailUsuario', data.email);

            // Mostrar mensaje de éxito
            if (alertaExito) {
                const mensaje = data.rol === 'admin'
                    ? `Bienvenido administrador, ${data.nombre}`
                    : `Bienvenido, ${data.nombre}`;

                alertaExito.textContent = mensaje;
                alertaExito.style.display = 'block';
                if (alertaError) alertaError.style.display = 'none';
            }

            // Redirigir después de breve espera
            setTimeout(redirigirSegunRol, 1500);
        }

        function mostrarMensajeError(mensaje) {
            if (alertaError) {
                alertaError.textContent = mensaje;
                alertaError.style.display = 'block';
                if (alertaExito) alertaExito.style.display = 'none';
            }
        }
    });
})();




