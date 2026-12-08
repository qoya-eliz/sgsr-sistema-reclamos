// Estructura común del panel: protege la página, arma el menú lateral y la barra superior
const panel = {
    ROLES: {
        ASESOR: 'ASESOR',
        TRIAJE: 'TRIAJE',
        RESOLUTOR: 'RESOLUTOR',
        SUPERVISOR: 'SUPERVISOR',
        ADMINISTRADOR: 'ADMINISTRADOR'
    },

    // Opciones del menú lateral según el rol guardado en el token
    // deshabilitada: opción de un caso de uso fuera del alcance del MVP
    MENUS: {
        ASESOR: {
            etiqueta: 'ASESOR',
            opciones: [
                { id: 'registro', texto: 'Registro asistido', icono: 'bi-file-earmark-plus', enlace: '/panel/registro-asistido.html' }
            ]
        },
        TRIAJE: {
            etiqueta: 'ANALISTA',
            opciones: [
                { id: 'bandeja', texto: 'Bandeja de triaje', icono: 'bi-inbox', enlace: '/panel/bandeja.html' }
            ]
        },
        RESOLUTOR: {
            etiqueta: 'RESOLUTOR',
            opciones: [
                { id: 'bandeja', texto: 'Reclamos del área', icono: 'bi-folder2-open', enlace: '/panel/bandeja.html' }
            ]
        },
        SUPERVISOR: {
            etiqueta: 'SUPERVISOR',
            opciones: [
                { id: 'pendientes', texto: 'Respuestas pendientes', icono: 'bi-file-earmark-check', enlace: '/panel/bandeja.html?vista=pendientes' },
                { id: 'consulta', texto: 'Consultar reclamos', icono: 'bi-search', enlace: '/panel/bandeja.html?vista=consulta' },
                { id: 'reportes', texto: 'Reportes', icono: 'bi-bar-chart', deshabilitada: true }
            ]
        },
        ADMINISTRADOR: {
            etiqueta: 'ADMIN',
            opciones: [
                { id: 'consulta', texto: 'Consultar reclamos', icono: 'bi-search', enlace: '/panel/bandeja.html?vista=consulta' },
                { id: 'usuarios', texto: 'Usuarios', icono: 'bi-people', deshabilitada: true },
                { id: 'categorias', texto: 'Categorías', icono: 'bi-tag', deshabilitada: true },
                { id: 'reportes', texto: 'Reportes', icono: 'bi-bar-chart', deshabilitada: true }
            ]
        }
    },

    // Opciones: roles permitidos, opción activa del menú y migas de pan
    iniciar({ roles, opcionActiva, miga }) {
        const usuario = apiCliente.obtenerUsuario();
        if (!apiCliente.obtenerToken() || !usuario) {
            window.location.href = '/panel/login.html';
            return null;
        }
        if (!roles.includes(usuario.rol)) {
            window.location.href = this.paginaInicial(usuario.rol);
            return null;
        }
        this.dibujarMenu(usuario, opcionActiva);
        this.dibujarBarra(usuario, miga);
        return usuario;
    },

    paginaInicial(rol) {
        if (rol === this.ROLES.ASESOR) {
            return '/panel/registro-asistido.html';
        }
        if (rol === this.ROLES.SUPERVISOR) {
            return '/panel/bandeja.html?vista=pendientes';
        }
        if (rol === this.ROLES.ADMINISTRADOR) {
            return '/panel/bandeja.html?vista=consulta';
        }
        return '/panel/bandeja.html';
    },

    dibujarMenu(usuario, opcionActiva) {
        const menu = this.MENUS[usuario.rol];
        const opciones = menu.opciones.map((opcion) => {
            if (opcion.deshabilitada) {
                return `<span class="opcion-menu deshabilitada" title="Disponible en una versión posterior">
                    <i class="bi ${opcion.icono}"></i><span>${opcion.texto}</span></span>`;
            }
            const clase = opcion.id === opcionActiva ? 'opcion-menu activa' : 'opcion-menu';
            return `<a class="${clase}" href="${opcion.enlace}"><i class="bi ${opcion.icono}"></i><span>${opcion.texto}</span></a>`;
        }).join('');

        document.getElementById('menuLateral').innerHTML = `
            <div class="marca-lateral"><i class="bi bi-journal-text"></i></div>
            <div class="rol-lateral">${menu.etiqueta}</div>
            <nav>${opciones}</nav>
            <button type="button" class="opcion-menu opcion-salir" id="botonSalir">
                <i class="bi bi-box-arrow-right"></i><span>Salir</span>
            </button>`;
        document.getElementById('botonSalir').addEventListener('click', () => apiCliente.cerrarSesion());
    },

    dibujarBarra(usuario, miga) {
        const iniciales = `${usuario.nombres.charAt(0)}${usuario.apellidos.charAt(0)}`.toUpperCase();
        const migas = miga.map((texto, indice) => (
            indice === miga.length - 1
                ? `<span class="actual">${texto}</span>`
                : `<span>${texto}</span>`
        )).join(' / ');
        document.getElementById('barraSuperior').innerHTML = `
            <div class="d-flex align-items-center gap-3">
                <span class="marca-sistema"><i class="bi bi-journal-text"></i>Sistema de Reclamos</span>
                <span class="miga-pan d-none d-md-inline">${migas}</span>
            </div>
            <div class="d-flex align-items-center gap-2">
                <span class="avatar">${apiCliente.escapar(iniciales)}</span>
                <div class="lh-sm">
                    <div class="fw-semibold small">${apiCliente.escapar(usuario.nombres)} ${apiCliente.escapar(usuario.apellidos)}</div>
                    <div class="texto-suave" style="font-size:0.75rem">${apiCliente.escapar(usuario.nombreRol)}</div>
                </div>
            </div>`;
    },

    // Descarga una evidencia con el token y la abre en otra pestaña
    async abrirEvidencia(idEvidencia) {
        const respuesta = await fetch(`/api/internos/evidencias/${idEvidencia}/archivo`, {
            headers: { Authorization: `Bearer ${apiCliente.obtenerToken()}` }
        });
        if (!respuesta.ok) {
            alert('No se pudo abrir la evidencia');
            return;
        }
        const blob = await respuesta.blob();
        window.open(URL.createObjectURL(blob), '_blank');
    }
};
