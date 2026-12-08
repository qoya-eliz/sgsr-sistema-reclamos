// Expediente e inicio de atención del Analista Resolutor (P15)
const usuarioAtencion = panel.iniciar({
    roles: [panel.ROLES.RESOLUTOR],
    opcionActiva: 'bandeja',
    miga: ['Atención al cliente', 'Resolución', 'Expediente']
});
const idReclamoAtencion = Number(apiCliente.parametroUrl('id'));

async function cargarExpediente() {
    const datos = await expediente.cargar(idReclamoAtencion);
    const { reclamo, reclamante } = datos;
    const nombre = [reclamante.nombresRazonSocial, reclamante.apellidos].filter(Boolean).join(' ');

    expediente.texto('codigoReclamo', reclamo.codigoSeguimiento);
    document.getElementById('estadoReclamo').innerHTML = apiCliente.insigniaEstado(reclamo.estado);
    expediente.texto('areaReclamo', reclamo.area || 'Sin asignar');
    expediente.texto('responsableReclamo', reclamo.responsable || 'Sin asignar');
    expediente.texto('datoNombre', nombre);
    expediente.texto('datoCorreo', reclamante.correo || 'No consignado');
    expediente.texto('etiquetaDocumento', reclamante.tipoDocumento);
    expediente.texto('datoDocumento', expediente.enmascararDocumento(reclamante.numeroDocumento));
    expediente.texto('datoTelefono', reclamante.telefono || 'No consignado');
    expediente.texto('datoCategoria', reclamo.categoria);
    expediente.texto('datoDescripcion', reclamo.descripcion);
    expediente.texto('datoCanalIngreso', expediente.ETIQUETAS_CANAL_INGRESO[reclamo.canalIngreso]);
    expediente.texto('datoCanalIncidente', expediente.ETIQUETAS_CANAL_INCIDENCIA[reclamo.canalIncidencia]);
    expediente.texto('datoProducto', reclamo.productoServicio);
    expediente.texto('datoVencimiento', apiCliente.formatearFecha(reclamo.fechaVencimiento));
    expediente.texto('detalleDescripcion', reclamo.descripcion);
    expediente.texto('detalleRegistro', apiCliente.formatearFechaHora(reclamo.fechaRegistro));
    expediente.texto('detalleRegistradoPor', reclamo.registradoPor ? `Registrado por ${reclamo.registradoPor}` : 'Registro web del cliente');

    expediente.dibujarEvidencias(datos.evidencias, 'listaEvidenciasResumen', 'listaEvidencias');
    expediente.dibujarHistorial(datos.historial);
    expediente.dibujarRespuestas(datos.respuestas, 'listaRespuestas');

    // Acciones según el estado y el responsable
    const puedeIniciar = reclamo.estado === 'ASIGNADO';
    const esResponsable = reclamo.estado === 'EN_ATENCION' &&
        reclamo.idUsuarioResponsable === usuarioAtencion.idUsuario;
    document.getElementById('botonIniciarAtencion').disabled = !puedeIniciar;

    const botonRespuesta = document.getElementById('botonRegistrarRespuesta');
    botonRespuesta.classList.toggle('disabled', !esResponsable);
    botonRespuesta.classList.toggle('btn-principal', esResponsable);
    botonRespuesta.classList.toggle('btn-contorno', !esResponsable);
    botonRespuesta.setAttribute('aria-disabled', String(!esResponsable));
    botonRespuesta.href = esResponsable ? `/panel/respuesta.html?id=${idReclamoAtencion}` : '#';
    document.getElementById('ayudaRespuesta').classList.toggle('d-none', esResponsable);

    // CU08: solo el responsable de un reclamo En atención
    document.getElementById('botonSubsanacion').disabled = !esResponsable;
    document.getElementById('ayudaSubsanacion').classList.toggle('d-none', esResponsable);
}

async function enviarSubsanacion(evento) {
    evento.preventDefault();
    const alerta = document.getElementById('alertaSubsanacion');
    const boton = document.getElementById('botonEnviarSubsanacion');
    alerta.classList.add('d-none');
    boton.disabled = true;
    try {
        await apiCliente.llamar(`/api/internos/reclamos/${idReclamoAtencion}/subsanacion`, {
            metodo: 'POST',
            autenticado: true,
            cuerpo: { detalleRequerido: document.getElementById('detalleSubsanacion').value }
        });
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalSubsanacion')).hide();
        await cargarExpediente();
    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
    } finally {
        boton.disabled = false;
    }
}

if (usuarioAtencion) {
    document.getElementById('botonIniciarAtencion').addEventListener('click', async (evento) => {
        evento.currentTarget.disabled = true;
        try {
            await apiCliente.llamar(`/api/internos/reclamos/${idReclamoAtencion}/atencion`, {
                metodo: 'POST',
                autenticado: true
            });
            await cargarExpediente();
        } catch (error) {
            expediente.mostrarError(error.message);
            await cargarExpediente().catch(() => {});
        }
    });

    document.getElementById('botonSubsanacion').addEventListener('click', () => {
        document.getElementById('detalleSubsanacion').value = '';
        document.getElementById('alertaSubsanacion').classList.add('d-none');
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalSubsanacion')).show();
    });
    document.getElementById('formularioSubsanacion').addEventListener('submit', enviarSubsanacion);

    if (!idReclamoAtencion) {
        window.location.href = '/panel/bandeja.html';
    } else {
        cargarExpediente().catch((error) => expediente.mostrarError(error.message));
    }
}
