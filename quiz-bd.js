// quiz-bd.js

// Respuestas correctas (La clave es el nombre de la pregunta, el valor es la opción correcta)
const correctAnswers = {
    question1: 'B', // 1. Base de datos que organiza datos en tablas relacionadas
    question2: 'B', // 2. Structured Query Language - Lenguaje estándar para consultar y manipular datos
    question3: 'B', // 3. Campo que identifica de forma única cada registro
    question4: 'B', // 4. SELECT
    question5: 'B', // 5. Operación que combina filas de dos o más tablas
    question6: 'B', // 6. Organizar datos para reducir redundancia y mejorar integridad
    question7: 'B', // 7. Tabla virtual basada en resultado de consulta SQL
    question8: 'B', // 8. Estructura que mejora velocidad de consultas
    question9: 'B', // 9. Campo que hace referencia a clave primaria de otra tabla
    question10: 'B' // 10. Autenticación, backups, consultas parametrizadas, limitar permisos
};

const form = document.getElementById('quizForm');
const totalQuestions = Object.keys(correctAnswers).length;
const pointsPerQuestion = 2;
const totalPoints = totalQuestions * pointsPerQuestion;
const resultsContainer = document.getElementById('results');

form.addEventListener('submit', function(event) {
    // Previene el envío estándar del formulario
    event.preventDefault();

    let score = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    
    // 1. Calcular la puntuación
    for (const [questionName, correctValue] of Object.entries(correctAnswers)) {
        const selector = `input[name="${questionName}"]:checked`;
        const selectedOption = form.querySelector(selector);
        
        if (selectedOption && selectedOption.value === correctValue) {
            score += pointsPerQuestion;
            correctCount++;
        } else if (selectedOption) {
            incorrectCount++;
        }
    }

    // 2. Mostrar los resultados
    displayResults(score, correctCount, incorrectCount);
});

function displayResults(totalScore, correctCount, incorrectCount) {
    const percentage = Math.round((totalScore / totalPoints) * 100);
    const formElement = document.getElementById('quizForm');
    
    // Obtener el nombre del estudiante
    const nombreEstudiante = document.getElementById('nombreEstudiante')?.value || obtenerNombreEstudiante();
    
    // Guardar el nombre en localStorage
    if (nombreEstudiante && nombreEstudiante.trim()) {
        localStorage.setItem('nombreEstudiante', nombreEstudiante.trim());
    }
    
    // Oculta el formulario y muestra los resultados
    formElement.style.display = 'none';
    resultsContainer.style.display = 'block';

    let message = '';
    let alertClass = '';
    const aprobado = percentage >= 80;

    if (aprobado) {
        message = '¡Excelente! Has demostrado un conocimiento sólido en Base de Datos.';
        alertClass = 'alert-success';
    } else if (percentage >= 60) {
        message = '¡Buen trabajo! Tienes un entendimiento básico, pero revisa las áreas débiles.';
        alertClass = 'alert-warning';
    } else {
        message = 'Debes repasar los Fundamentos de Base de Datos para aprobar el curso.';
        alertClass = 'alert-danger';
    }

    // Botón de certificado solo si aprobó (80% o más)
    const botonCertificado = aprobado ? `
        <button class="btn btn-warning btn-lg" onclick="descargarCertificado('${nombreEstudiante}', ${percentage})">
            Descargar Certificado
        </button>
    ` : '';

    resultsContainer.innerHTML = `
        <div class="alert ${alertClass} text-center" role="alert">
            <h4 class="alert-heading">📊 Resultados del Examen</h4>
            <hr>
            <div class="row mt-4">
                <div class="col-md-6 mb-3">
                    <div class="card border-success">
                        <div class="card-body text-success">
                            <h5 class="card-title">✅ Respuestas Correctas</h5>
                            <p class="fs-1 fw-bold mb-0">${correctCount}</p>
                            <small>Puntos obtenidos: ${totalScore}/${totalPoints}</small>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 mb-3">
                    <div class="card border-danger">
                        <div class="card-body text-danger">
                            <h5 class="card-title">❌ Respuestas Incorrectas</h5>
                            <p class="fs-1 fw-bold mb-0">${incorrectCount}</p>
                            <small>Puntos perdidos: ${(incorrectCount * pointsPerQuestion)}</small>
                        </div>
                    </div>
                </div>
            </div>
            <hr>
            <p class="fs-2 mb-2">Puntuación Total: <strong>${totalScore} / ${totalPoints}</strong></p>
            <p class="fs-1 fw-bold mb-3">${percentage}%</p>
            <p class="mb-0">${message}</p>
            ${aprobado ? '<div class="mt-3"><i class="fas fa-trophy text-warning" style="font-size: 3rem;"></i></div>' : ''}
        </div>
        <div class="d-grid gap-2 mt-4">
            ${botonCertificado}
            <button class="btn btn-primary btn-lg" onclick="window.location.href='ruta-bd.html'">Volver al Curso</button>
            <button class="btn btn-secondary" onclick="window.location.reload()">Repetir Examen</button>
        </div>
    `;

    // Desplazarse al inicio de los resultados
    window.scrollTo(0, 0);
}

// Función para descargar el certificado
function descargarCertificado(nombre, porcentaje) {
    const cursoNombre = 'Base de Datos';
    const fecha = obtenerFechaActual();
    generarCertificado(nombre, cursoNombre, porcentaje, fecha);
}

