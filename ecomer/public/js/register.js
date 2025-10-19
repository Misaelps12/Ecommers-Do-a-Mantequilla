const formRegister = document.querySelector(".form-register");
const inputUserName = document.querySelector(".form-register input[type='text']");
const inputEmail = document.querySelector(".form-register input[type='email']");
const inputPassword = document.querySelector(".form-register input[type='password']");
const inputRol = document.querySelector(".form-register select[name='rol']");

const alertaError = document.querySelector(".form-register .alerta-Error");
const alertaExito = document.querySelector(".form-register .alerta-Exito");

const userNameRegex = /^[a-zA-Z0-9\_\-]{4,30}$/;
const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-.]+$/;
const passwordRegex = /^.{4,12}$/;

const estadoValidacionCampos = {
    userName: false,
    userEmail: false,
    userPassword: false,
    userRol: true, 
}

document.addEventListener("DOMContentLoaded", ()=>{
        formRegister.addEventListener("submit", e => {
        e.preventDefault();
        enviarFormulario()
    });

    inputUserName.addEventListener("input", () =>{
        validarCampo(userNameRegex,inputUserName, "El usuario tiene que ser de 4 a 30 caracteres y solo puede contener, letras y guión bajo.")
    })
    
    inputEmail.addEventListener("input", () =>{
        validarCampo(emailRegex, inputEmail, "El correo solo puede contener letras, números, guiones y guíon bajo.")
    })
    
    inputPassword.addEventListener("input", () =>{
        validarCampo(passwordRegex, inputPassword, "La contraseña tiene que ser de 4 a 12 digitos.")
    })
})

function validarCampo(regularExpresion, campo, mensaje){
    const validarCampo = regularExpresion.test(campo.value);
    if (validarCampo){
        eliminarAlerta(campo.parentElement.parentElement)
        estadoValidacionCampos[campo.name] = true;
        campo.parentElement.classList.remove("error");
        return;
    } 
    
    estadoValidacionCampos[campo.name] = false;    
    mostrarAlertar(campo.parentElement.parentElement, mensaje)
    campo.parentElement.classList.add("error");
    
}

function mostrarAlertar(referencia,mensaje){
    eliminarAlerta(referencia)
    const alertaDiv = document.createElement("div");
    alertaDiv.classList.add("alerta")
    alertaDiv.textContent = mensaje;
    referencia.appendChild(alertaDiv)
}


function eliminarAlerta(referencia){
    const alerta = referencia.querySelector(".alerta")
    console.log(alerta)
    if(alerta){
        alerta.remove(alerta)
    }
}

function enviarFormulario() {
    if (estadoValidacionCampos.userName && estadoValidacionCampos.userEmail && estadoValidacionCampos.userPassword) {
        fetch('http://localhost:3000/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre: inputUserName.value,
                email: inputEmail.value,
                password: inputPassword.value,
            })
        })
        .then(response => {
            if (response.ok) {
                alertaExito.textContent = 'Formulario enviado correctamente.';
                alertaExito.style.display = 'block';
                alertaError.style.display = 'none';
                formRegister.reset();
            } else {
                alertaError.textContent = 'Hubo un error al enviar el formulario.';
                alertaError.style.display = 'block';
                alertaExito.style.display = 'none';
            }
        })
        .catch(error => {
            alertaError.textContent = 'Error al enviar los datos.';
            alertaError.style.display = 'block';
            alertaExito.style.display = 'none';
            console.error('Error al enviar los datos:', error);
        });
    } else {
        alertaError.textContent = 'Por favor, completa todos los campos correctamente.';
        alertaError.style.display = 'block';
        alertaExito.style.display = 'none';
    }
}






