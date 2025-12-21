// URL del servidor backend (ajusta si es necesario)
const API_URL = 'http://localhost:3000/api';

document.getElementById("formLogin").addEventListener("submit", async function(event) {
    event.preventDefault();

    let nombre_usuario = document.getElementById("usuario").value.trim();
    let contraseña = document.getElementById("password").value;
    let resultado = document.getElementById("resultado");

    // Limpiar mensajes anteriores
    resultado.className = "resultado-mensaje";
    resultado.innerText = "";

    // Validación básica
    if (!nombre_usuario || !contraseña) {
        resultado.className = "resultado-mensaje error";
        resultado.innerText = "❌ Por favor, completa todos los campos.";
        return;
    }

    // Deshabilitar el botón mientras se procesa
    const submitButton = document.querySelector('.btn-submit');
    const originalButtonContent = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.innerHTML = '<span>Iniciando sesión...</span>';

    try {
        // Enviar datos al servidor
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre_usuario: nombre_usuario,
                contraseña: contraseña
            })
        });

        const data = await response.json();

        if (data.success) {
            resultado.className = "resultado-mensaje success";
            resultado.innerText = "✅ Iniciando sesión...";
            
            // Guardar información del usuario en localStorage
            localStorage.setItem('usuarioActual', JSON.stringify(data.usuario));
            
            // Redirigir después de un breve delay
            setTimeout(function() {
                window.location.href = "home.html";
            }, 500);
        } else {
            resultado.className = "resultado-mensaje error";
            resultado.innerText = `❌ ${data.message}`;
            submitButton.disabled = false;
            submitButton.innerHTML = originalButtonContent;
        }
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        resultado.className = "resultado-mensaje error";
        resultado.innerText = "❌ Error de conexión. Asegúrate de que el servidor esté corriendo.";
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonContent;
    }
});