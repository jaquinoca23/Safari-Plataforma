const form = document.getElementById("registerForm");
const resultado = document.getElementById("resultado");

// URL del servidor backend (ajusta si es necesario)
const API_URL = 'http://localhost:3000/api';

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const nombre_usuario = document.getElementById("usuario").value.trim();
    const correo = document.getElementById("email").value.trim();
    const contraseña = document.getElementById("password").value;

    // Limpiar mensajes anteriores
    resultado.className = "resultado-mensaje";
    resultado.innerText = "";

    // Validación básica
    if (!nombre_usuario || !correo || !contraseña) {
        resultado.className = "resultado-mensaje error";
        resultado.innerText = " Por favor, completa todos los campos.";
        return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
        resultado.className = "resultado-mensaje error";
        resultado.innerText = "Por favor, ingresa un email válido.";
        return;
    }

    // Validar longitud de contraseña
    if (contraseña.length < 6) {
        resultado.className = "resultado-mensaje error";
        resultado.innerText = " La contraseña debe tener al menos 6 caracteres.";
        return;
    }

    // Deshabilitar el botón mientras se procesa
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.innerHTML = '<span>Registrando...</span>';

    try {
        // Enviar datos al servidor
        const response = await fetch(`${API_URL}/registro`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre_usuario: nombre_usuario,
                correo: correo,
                contraseña: contraseña
            })
        });

        const data = await response.json();

        if (data.success) {
            resultado.className = "resultado-mensaje success";
            resultado.innerText = "✅ ¡Usuario registrado con éxito! Redirigiendo...";
            
            // Guardar información del usuario en localStorage (opcional)
            localStorage.setItem('usuarioActual', JSON.stringify({
                id_usuario: data.id_usuario,
                nombre_usuario: nombre_usuario,
                correo: correo
            }));

            setTimeout(function() {
                window.location.href = "login.html";
            }, 1000);
        } else {
            resultado.className = "resultado-mensaje error";
            resultado.innerText = `❌ ${data.message}`;
            submitButton.disabled = false;
            submitButton.innerHTML = '<span>Crear cuenta</span><svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        }
    } catch (error) {
        console.error('Error al registrar:', error);
        resultado.className = "resultado-mensaje error";
        resultado.innerText = "❌ Error de conexión. Asegúrate de que el servidor esté corriendo.";
        submitButton.disabled = false;
        submitButton.innerHTML = '<span>Crear cuenta</span><svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
});

