const radios = document.querySelectorAll('input[name="pago"]');
const seleccionCursos = document.getElementById("seleccionCursos");
const checkboxesCursos = document.querySelectorAll('input[name="cursos"]');
const btnAgregarCursos = document.getElementById("btnAgregarCursos");
const totalPendiente = document.getElementById("totalPendiente");
const metodoPago = document.getElementById("metodoPago");
const pagoTarjeta = document.getElementById("pagoTarjeta");
const pagoYape = document.getElementById("pagoYape");
const btnPagar = document.querySelector(".pagar-btn");

const PRECIO_MATRICULA = 150;
let total = 0;
let detallePago = [];
let cursosSeleccionados = [];

// Nombres de los cursos
const nombresCursos = {
  'ciberseguridad': 'Fundamentos de Ciberseguridad',
  'redes': 'Seguridad en Redes',
  'contrasenas': 'Gestión de Contraseñas y Accesos',
  'bd': 'Base de Datos',
  'web': 'Desarrollo Web'
};

// Cargar curso pre-seleccionado desde localStorage
window.addEventListener('DOMContentLoaded', () => {
  const cursoSeleccionado = localStorage.getItem('cursoSeleccionado');
  if (cursoSeleccionado) {
    // Seleccionar el radio de "curso" y mostrar la sección
    document.querySelector('input[name="pago"][value="curso"]').checked = true;
    seleccionCursos.classList.remove("hidden");
    
    // Marcar el checkbox del curso seleccionado
    const checkbox = document.querySelector(`input[name="cursos"][value="${cursoSeleccionado}"]`);
    if (checkbox) {
      checkbox.checked = true;
      actualizarTotalCursos();
    }
    
    // Limpiar localStorage
    localStorage.removeItem('cursoSeleccionado');
  }
});

// Mostrar selección de cursos si elige "curso"
radios.forEach((radio) => {
  radio.addEventListener("change", () => {
    if (radio.value === "curso") {
      seleccionCursos.classList.remove("hidden");
      // Limpiar matrícula si estaba seleccionada
      const matriculaEnDetalle = detallePago.find(item => item.includes("Matrícula"));
      if (matriculaEnDetalle) {
        total -= PRECIO_MATRICULA;
        detallePago = detallePago.filter(item => !item.includes("Matrícula"));
      }
      actualizarTotal();
    } else {
      seleccionCursos.classList.add("hidden");
      
      // Remover todos los cursos del total y detalle
      const totalCursos = cursosSeleccionados.reduce((sum, curso) => sum + curso.precio, 0);
      total = total - totalCursos;
      cursosSeleccionados = [];
      
      // Filtrar solo la matrícula del detalle
      detallePago = detallePago.filter(item => item.includes("Matrícula"));
      
      // Limpiar checkboxes
      checkboxesCursos.forEach(cb => cb.checked = false);
      
      // Agregar matrícula si no está ya
      if (!detallePago.includes("Matrícula - S/150.00")) {
        total += PRECIO_MATRICULA;
        detallePago.push("Matrícula - S/150.00");
      }
      actualizarTotal();
    }
  });
});

// Actualizar total cuando se selecciona/deselecciona un curso
checkboxesCursos.forEach(checkbox => {
  checkbox.addEventListener('change', () => {
    actualizarTotalCursos();
  });
});

// Función para actualizar el total basado en cursos seleccionados
function actualizarTotalCursos() {
  // Guardar el total anterior de cursos para restarlo correctamente
  const totalAnteriorCursos = cursosSeleccionados.reduce((sum, curso) => sum + curso.precio, 0);
  
  // Remover todos los cursos del detalle (filtrar solo matrícula si existe)
  const matriculaItem = detallePago.find(item => item.includes("Matrícula"));
  detallePago = matriculaItem ? [matriculaItem] : [];
  
  // Restar el total anterior de cursos
  total = total - totalAnteriorCursos;
  
  // Limpiar array de cursos seleccionados
  cursosSeleccionados = [];
  
  // Agregar solo los cursos seleccionados actualmente
  checkboxesCursos.forEach(checkbox => {
    if (checkbox.checked) {
      const cursoId = checkbox.value;
      const precio = parseFloat(checkbox.getAttribute('data-precio'));
      const nombre = nombresCursos[cursoId] || cursoId;
      
      // Agregar curso al array y al total
      cursosSeleccionados.push({ id: cursoId, nombre, precio });
      total += precio;
      detallePago.push(`${nombre} - S/${precio.toFixed(2)}`);
    }
  });
  
  actualizarTotal();
}

// Actualizar total cuando se hace clic en el botón (opcional, ya se actualiza automáticamente)
btnAgregarCursos.addEventListener("click", () => {
  actualizarTotalCursos();
});

// Actualiza el total mostrado
function actualizarTotal() {
  totalPendiente.textContent = total.toFixed(2);
}

// Cambiar método de pago
metodoPago.addEventListener("change", () => {
  if (metodoPago.value === "yape") {
    pagoYape.classList.remove("hidden");
    pagoTarjeta.classList.add("hidden");
  } else {
    pagoTarjeta.classList.remove("hidden");
    pagoYape.classList.add("hidden");
  }
});

// Procesar el pago
btnPagar.addEventListener("click", () => {
  if (total <= 0) {
    alert("⚠️ No has seleccionado ningún pago. Por favor elige matrícula o cursos.");
    return;
  }

  const metodo = metodoPago.value === "yape" ? "Yape 💜" : "Tarjeta 💳";
  
  // Construir resumen con formato mejorado
  let resumenDetalle = "🧾 Resumen del pago:\n";
  detallePago.forEach(item => {
    resumenDetalle += `📄 ${item}\n`;
  });
  
  const resumen = `
✅ Pago realizado correctamente

${resumenDetalle}
💰 Total pagado: S/${total.toFixed(2)}
💳 Método: ${metodo}

Gracias por tu pago 😄
`;

  alert(resumen);

  // Guardar cursos comprados en localStorage (solo si se seleccionaron cursos)
  if (cursosSeleccionados.length > 0) {
    const cursosComprados = JSON.parse(localStorage.getItem('cursosComprados') || '[]');
    cursosSeleccionados.forEach(curso => {
      // Evitar duplicados
      if (!cursosComprados.includes(curso.id)) {
        cursosComprados.push(curso.id);
      }
    });
    localStorage.setItem('cursosComprados', JSON.stringify(cursosComprados));
  }

  // Reiniciar valores
  total = 0;
  detallePago = [];
  cursosSeleccionados = [];
  totalPendiente.textContent = "0.00";
  checkboxesCursos.forEach(cb => cb.checked = false);
  radios.forEach((r) => (r.checked = false));
  seleccionCursos.classList.add("hidden");
  
  // Redirigir a home después del pago
  setTimeout(() => {
    window.location.href = 'home.html';
  }, 1000);
});
