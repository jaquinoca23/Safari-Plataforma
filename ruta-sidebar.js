// Script para bloquear/desbloquear cursos en el sidebar según su estado de compra

document.addEventListener('DOMContentLoaded', function() {
    // Mapeo de IDs de cursos a sus rutas
    const cursosInfo = {
        'ciberseguridad': 'ruta.html',
        'redes': 'ruta-redes.html',
        'contrasenas': 'ruta-contrasenas.html',
        'bd': 'ruta-bd.html',
        'web': 'ruta-ingenieria-web.html'
    };

    // Obtener cursos comprados del localStorage
    const cursosComprados = JSON.parse(localStorage.getItem('cursosComprados') || '[]');

    // Verificar cada curso en el sidebar (excluyendo el enlace de Inicio)
    Object.keys(cursosInfo).forEach(cursoId => {
        const sidebarLink = document.querySelector(`[data-curso="${cursoId}"]`);
        
        if (sidebarLink) {
            const estaComprado = cursosComprados.includes(cursoId);
            
            if (estaComprado) {
                // Curso comprado - habilitar acceso
                sidebarLink.classList.remove('curso-bloqueado');
                sidebarLink.classList.add('curso-comprado');
                sidebarLink.href = cursosInfo[cursoId];
                sidebarLink.style.pointerEvents = 'auto';
                sidebarLink.style.cursor = 'pointer';
                sidebarLink.style.opacity = '1';
                // Remover cualquier onclick de bloqueo
                const nuevoLink = sidebarLink.cloneNode(true);
                sidebarLink.parentNode.replaceChild(nuevoLink, sidebarLink);
                nuevoLink.href = cursosInfo[cursoId];
            } else {
                // Curso no comprado - bloquear acceso
                sidebarLink.classList.remove('curso-comprado');
                sidebarLink.classList.add('curso-bloqueado');
                // Si tiene la clase active pero no está comprado, quitar active
                if (sidebarLink.classList.contains('active')) {
                    sidebarLink.classList.remove('active');
                }
                sidebarLink.href = '#';
                sidebarLink.style.pointerEvents = 'none';
                sidebarLink.style.cursor = 'not-allowed';
                sidebarLink.style.opacity = '0.4';
            }
        }
    });
});


