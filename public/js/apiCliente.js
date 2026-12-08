// Utilidades compartidas por el portal y el panel (sin frameworks)
const apiCliente = {
    CLAVE_TOKEN: 'sgsrToken',
    CLAVE_USUARIO: 'sgsrUsuario',

    ETIQUETAS_ESTADO: {
        REGISTRADO: 'Registrado',
        EN_REVISION: 'En revisión',
        ASIGNADO: 'Asignado',
        EN_ATENCION: 'En atención',
        EN_OBSERVACION: 'En observación',
        RESPONDIDO: 'Respondido',
        CERRADO: 'Cerrado'
    },

    ETIQUETAS_DICTAMEN: {
        ATENDIDO: 'Atendido',
        APROBADO_PARCIALMENTE: 'Aprobado parcialmente',
        RECHAZADO: 'Rechazado'
    },

    obtenerToken() {
        return localStorage.getItem(this.CLAVE_TOKEN);
    },

    obtenerUsuario() {
        try {
            return JSON.parse(localStorage.getItem(this.CLAVE_USUARIO));
        } catch (error) {
            return null;
        }
    },

    guardarSesion(token, usuario) {
        localStorage.setItem(this.CLAVE_TOKEN, token);
        localStorage.setItem(this.CLAVE_USUARIO, JSON.stringify(usuario));
    },

    cerrarSesion() {
        localStorage.removeItem(this.CLAVE_TOKEN);
        localStorage.removeItem(this.CLAVE_USUARIO);
        window.location.href = '/panel/login.html';
    },

    // Llama a la API; "cuerpo" puede ser un objeto (JSON) o un FormData
    async llamar(ruta, { metodo = 'GET', cuerpo = null, autenticado = false } = {}) {
        const opciones = { method: metodo, headers: {} };
        if (autenticado) {
            opciones.headers.Authorization = `Bearer ${this.obtenerToken()}`;
        }
        if (cuerpo instanceof FormData) {
            opciones.body = cuerpo;
        } else if (cuerpo) {
            opciones.headers['Content-Type'] = 'application/json';
            opciones.body = JSON.stringify(cuerpo);
        }

        let respuesta;
        try {
            respuesta = await fetch(ruta, opciones);
        } catch (error) {
            throw new Error('No se pudo conectar con el servidor. Intente nuevamente.');
        }

        if (respuesta.status === 401 && autenticado) {
            this.cerrarSesion();
            throw new Error('Su sesión ha expirado');
        }
        const datos = await respuesta.json().catch(() => ({}));
        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'Ocurrió un error. Intente nuevamente.');
        }
        return datos;
    },

    escapar(texto) {
        const elemento = document.createElement('div');
        elemento.textContent = texto === null || texto === undefined ? '' : String(texto);
        return elemento.innerHTML;
    },

    // Convierte 'AAAA-MM-DD' o 'AAAA-MM-DD HH:MM:SS' en un Date local
    aFecha(valor) {
        const [fecha, hora = '00:00:00'] = String(valor).split(/[ T]/);
        const [anio, mes, dia] = fecha.split('-').map(Number);
        const [horas, minutos] = hora.split(':').map(Number);
        return new Date(anio, mes - 1, dia, horas || 0, minutos || 0);
    },

    formatearFecha(valor) {
        if (!valor) {
            return '-';
        }
        return this.aFecha(valor).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
    },

    formatearFechaHora(valor) {
        if (!valor) {
            return '-';
        }
        const fecha = this.aFecha(valor);
        const dia = fecha.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
        const hora = fecha.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });
        return `${dia} · ${hora}`;
    },

    insigniaEstado(estado) {
        const etiqueta = this.ETIQUETAS_ESTADO[estado] || estado;
        return `<span class="insignia insignia-${String(estado).toLowerCase()}">${this.escapar(etiqueta)}</span>`;
    },

    parametroUrl(nombre) {
        return new URLSearchParams(window.location.search).get(nombre);
    },

    formatearTamano(bytes) {
        return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
};
