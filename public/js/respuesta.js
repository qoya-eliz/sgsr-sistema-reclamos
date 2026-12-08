// Registro de respuesta del Analista Resolutor (P17)
const usuarioRespuesta = panel.iniciar({
    roles: [panel.ROLES.RESOLUTOR],
    opcionActiva: 'bandeja',
    miga: ['Atención al cliente', 'Resolución', 'Registrar respuesta']
});
const idReclamoRespuesta = Number(apiCliente.parametroUrl('id'));

async function cargarResumen() {
    const { reclamo, respuestas } = await expediente.cargar(idReclamoRespuesta);
    expediente.texto('codigoReclamo', reclamo.codigoSeguimiento);
    document.getElementById('estadoReclamo').innerHTML = apiCliente.insigniaEstado(reclamo.estado);
    expediente.texto('areaReclamo', reclamo.area);
    expediente.texto('responsableReclamo', reclamo.responsable);
    document.getElementById('enlaceExpediente').href = `/panel/atencion.html?id=${idReclamoRespuesta}`;
    expediente.texto('versionSiguiente', `Se registrará la versión ${respuestas.length + 1}.`);

    const ultima = respuestas[respuestas.length - 1];
    if (ultima && ultima.estadoVisado === 'OBSERVADA') {
        expediente.texto('textoObservaciones', ultima.observacionesVisado);
        document.getElementById('avisoObservaciones').classList.remove('d-none');
    }
    if (reclamo.estado !== 'EN_ATENCION') {
        document.getElementById('botonEnviar').disabled = true;
        mostrarError('El reclamo no está en atención; no se puede registrar una respuesta.');
    }
}

function mostrarError(mensaje) {
    const alerta = document.getElementById('alertaRespuesta');
    alerta.textContent = mensaje;
    alerta.classList.toggle('d-none', !mensaje);
}

if (usuarioRespuesta) {
    document.getElementById('formularioRespuesta').addEventListener('submit', async (evento) => {
        evento.preventDefault();
        mostrarError('');
        const cuerpo = {
            resultadoDictamen: document.getElementById('resultadoDictamen').value,
            fundamentacion: document.getElementById('fundamentacion').value.trim(),
            accionesCorrectivas: document.getElementById('accionesCorrectivas').value.trim()
        };
        if (!cuerpo.resultadoDictamen || !cuerpo.fundamentacion) {
            mostrarError('Selecciona el resultado del dictamen e ingresa la fundamentación.');
            return;
        }

        const boton = document.getElementById('botonEnviar');
        boton.disabled = true;
        try {
            await apiCliente.llamar(`/api/internos/reclamos/${idReclamoRespuesta}/respuestas`, {
                metodo: 'POST',
                cuerpo,
                autenticado: true
            });
            window.location.href = `/panel/atencion.html?id=${idReclamoRespuesta}`;
        } catch (error) {
            mostrarError(error.message);
            boton.disabled = false;
        }
    });

    if (!idReclamoRespuesta) {
        window.location.href = '/panel/bandeja.html';
    } else {
        cargarResumen().catch((error) => mostrarError(error.message));
    }
}
