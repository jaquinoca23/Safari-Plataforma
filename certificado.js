
// Función para generar y descargar el certificado
function generarCertificado(nombreEstudiante, cursoNombre, porcentaje, fecha) {
    // Cargar jsPDF desde CDN si no está disponible
    if (typeof jsPDF === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        script.onload = () => generarCertificadoPDF(nombreEstudiante, cursoNombre, porcentaje, fecha);
        document.head.appendChild(script);
        return;
    }
    
    generarCertificadoPDF(nombreEstudiante, cursoNombre, porcentaje, fecha);
}

function generarCertificadoPDF(nombreEstudiante, cursoNombre, porcentaje, fecha) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
    });

    // Colores del certificado
    const colorPrincipal = '#58a6ff';
    const colorSecundario = '#10b981';
    const colorTexto = '#1f2328';

    // Fondo decorativo
    doc.setFillColor(88, 166, 255);
    doc.rect(0, 0, 297, 210, 'F');

    // Borde interno blanco
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.rect(10, 10, 277, 190, 'FD');

    // Título del certificado
    doc.setTextColor(88, 166, 255);
    doc.setFontSize(48);
    doc.setFont('helvetica', 'bold');
    doc.text('CERTIFICADO', 148.5, 50, { align: 'center' });

    // Subtítulo
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'normal');
    doc.text('de Aprobación', 148.5, 65, { align: 'center' });

    // Texto de certificación
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(14);
    doc.text('Se certifica que', 148.5, 85, { align: 'center' });

    // Nombre del estudiante
    doc.setTextColor(88, 166, 255);
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.text(nombreEstudiante.toUpperCase(), 148.5, 105, { align: 'center' });

    // Texto del curso
    doc.setTextColor(30, 30, 30);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('ha completado exitosamente el curso de', 148.5, 120, { align: 'center' });

    // Nombre del curso
    doc.setTextColor(16, 185, 129);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text(cursoNombre, 148.5, 138, { align: 'center' });

    // Porcentaje y fecha
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`con un puntaje de ${porcentaje}%`, 148.5, 155, { align: 'center' });
    doc.text(`Fecha de emisión: ${fecha}`, 148.5, 170, { align: 'center' });

    // Línea de firma izquierda
    doc.setDrawColor(150, 150, 150);
    doc.line(50, 180, 120, 180);
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(10);
    doc.text('Firma del Director', 85, 185, { align: 'center' });

    // Línea de firma derecha
    doc.line(177, 180, 247, 180);
    doc.text('Firma del Instructor', 212, 185, { align: 'center' });

    // Logo o sello (opcional - puedes agregar una imagen si la tienes)
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(10);
    doc.text('Safari School', 148.5, 195, { align: 'center' });

    // Generar nombre del archivo
    const nombreArchivo = `Certificado_${cursoNombre.replace(/\s+/g, '_')}_${nombreEstudiante.replace(/\s+/g, '_')}.pdf`;
    
    // Descargar el PDF
    doc.save(nombreArchivo);
}

// Función para obtener el nombre del estudiante (desde localStorage o prompt)
function obtenerNombreEstudiante() {
    // Intentar obtener el nombre del localStorage
    let nombre = localStorage.getItem('nombreEstudiante');
    
    if (!nombre) {
        // Si no existe, pedirlo al usuario
        nombre = prompt('Por favor, ingresa tu nombre completo para el certificado:');
        if (nombre && nombre.trim()) {
            nombre = nombre.trim();
            // Guardar para próximas veces
            localStorage.setItem('nombreEstudiante', nombre);
        } else {
            nombre = 'Estudiante'; // Nombre por defecto
        }
    }
    
    return nombre;
}

// Función para obtener la fecha actual formateada
function obtenerFechaActual() {
    const fecha = new Date();
    const opciones = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        timeZone: 'America/Lima'
    };
    return fecha.toLocaleDateString('es-ES', opciones);
}

