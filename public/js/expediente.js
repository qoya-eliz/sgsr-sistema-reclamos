// Dibujo del expediente, compartido por atencion.html y visado.html
const expediente = {
    ETIQUETAS_ACCION: {
        REGISTRO: 'Registro del reclamo',
        DERIVACION_AUTOMATICA: 'Derivación automática',
        ENVIO_A_TRIAJE: 'Envío a triaje',
        DERIVACION_TRIAJE: 'Derivación de triaje',
        INICIO_ATENCION: 'Inicio de atención',
        SOLICITUD_SUBSANACION: 'Solicitud de subsanación',
        SUBSANACION: 'Subsanación',
        REGISTRO_RESPUESTA: 'Registro de respuesta',
        DEVOLUCION_RESPUESTA: 'Devolución de respuesta',
        VISADO_CIERRE: 'Visado y cierre',
        ENVIO_CODIGO: 'Envío del código',
        AVISO_CORREO: 'Aviso por correo'
    },

    ETIQUETAS_CANAL_INGRESO: { WEB: 'WEB', PRESENCIAL: 'PRESENCIAL' },
    ETIQUETAS_CANAL_INCIDENCIA: {
        OFICINA: 'OFICINA',
        PAGINA_WEB: 'PÁGINA WEB',
        APLICACION: 'APLICACIÓN',
        WHATSAPP: 'WHATSAPP',
        OTRO: 'OTRO'
    },

    // Carga el expediente completo del reclamo indicado en ?id=
    async cargar(idReclamo) {
        return apiCliente.llamar(`/api/internos/reclamos/${idReclamo}`, { autenticado: true });
    },

    // Documento enmascarado: solo se muestran los últimos 4 caracteres
    enmascararDocumento(numero) {
        return numero.length > 4 ? `••••${numero.slice(-4)}` : numero;
    },

    texto(id, valor) {
        document.getElementById(id).textContent = valor || '';
    },

    dibujarHistorial(historial) {
        document.getElementById('cuerpoHistorial').innerHTML = historial.map((evento) => {
            const cambio = evento.estadoNuevo
                ? `${apiCliente.ETIQUETAS_ESTADO[evento.estadoAnterior] || 'Inicio'} → ${apiCliente.ETIQUETAS_ESTADO[evento.estadoNuevo]}`
                : '';
            const descripcion = [cambio, evento.detalle].filter(Boolean).join(' · ');
            const usuario = evento.tipoResponsable === 'USUARIO' ? evento.nombreUsuario
                : (evento.tipoResponsable === 'CLIENTE' ? 'Cliente' : 'Sistema');
            return `<tr>
                <td>${apiCliente.formatearFechaHora(evento.fechaHora)}</td>
                <td><i class="bi bi-file-earmark-text"></i> ${this.ETIQUETAS_ACCION[evento.accion] || evento.accion}</td>
                <td>${apiCliente.escapar(descripcion)}</td>
                <td>${apiCliente.escapar(usuario)}</td>
            </tr>`;
        }).join('');
    },

    dibujarEvidencias(evidencias, idResumen, idLista) {
        const html = evidencias.length ? evidencias.map((e) => `
            <div class="tarjeta py-2 mb-2 d-flex justify-content-between align-items-center">
                <div><i class="bi bi-paperclip"></i> <strong>${apiCliente.escapar(e.nombreOriginal)}</strong>
                    <div class="small texto-suave">${apiCliente.formatearTamano(e.tamanoBytes)} · ${e.tipoArchivo}</div></div>
                <button type="button" class="btn btn-contorno btn-sm" data-evidencia="${e.idEvidencia}">Ver evidencia <i class="bi bi-box-arrow-up-right"></i></button>
            </div>`).join('') : '<p class="texto-suave mb-0">El reclamo no tiene evidencias adjuntas.</p>';
        for (const id of [idResumen, idLista].filter(Boolean)) {
            const contenedor = document.getElementById(id);
            contenedor.innerHTML = html;
            contenedor.querySelectorAll('[data-evidencia]').forEach((boton) => {
                boton.addEventListener('click', () => panel.abrirEvidencia(boton.dataset.evidencia));
            });
        }
    },

    dibujarRespuestas(respuestas, idContenedor) {
        document.getElementById(idContenedor).innerHTML = respuestas.length ? respuestas.map((r) => `
            <div class="tarjeta mb-2">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <strong>Versión ${r.numeroVersion} · ${apiCliente.ETIQUETAS_DICTAMEN[r.resultadoDictamen]}</strong>
                    <span class="insignia insignia-${r.estadoVisado.toLowerCase()}">${{ PENDIENTE: 'Pendiente de visado', APROBADA: 'Aprobada', OBSERVADA: 'Observada' }[r.estadoVisado]}</span>
                </div>
                <div class="etiqueta-lectura">Fundamentación</div>
                <p style="white-space:pre-line">${apiCliente.escapar(r.fundamentacion)}</p>
                ${r.accionesCorrectivas ? `<div class="etiqueta-lectura">Acciones correctivas</div><p style="white-space:pre-line">${apiCliente.escapar(r.accionesCorrectivas)}</p>` : ''}
                ${r.observacionesVisado ? `<div class="alert alert-warning mb-0"><strong>Observaciones del supervisor:</strong> ${apiCliente.escapar(r.observacionesVisado)}</div>` : ''}
                <div class="small texto-suave mt-2">Registrada el ${apiCliente.formatearFechaHora(r.fechaRegistro)}</div>
            </div>`).join('') : '<p class="texto-suave mb-0">Aún no hay respuestas registradas.</p>';
    },

    mostrarError(mensaje) {
        const alerta = document.getElementById('alertaExpediente') || document.getElementById('alertaVisado');
        alerta.textContent = mensaje;
        alerta.classList.remove('d-none');
    }
};
