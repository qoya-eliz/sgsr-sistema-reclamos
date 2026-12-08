// Visado del Supervisor: revisión y aprobación (P19) y devolución con observaciones (P20)
const usuarioVisado = panel.iniciar({
    roles: [panel.ROLES.SUPERVISOR, panel.ROLES.ADMINISTRADOR],
    opcionActiva: 'pendientes',
    miga: ['Supervisión', 'Revisar respuesta']
});
const idReclamoVisado = Number(apiCliente.parametroUrl('id'));
const ETIQUETAS_VISADO = { PENDIENTE: 'Pendiente de visado', APROBADA: 'Aprobada', OBSERVADA: 'Observada' };

let respuestaActual = null;

function mostrarError(mensaje) {
    const alerta = document.getElementById('alertaVisado');
    alerta.textContent = mensaje;
    alerta.classList.toggle('d-none', !mensaje);
}

function insigniaVisado(estadoVisado) {
    return `<span class="insignia insignia-${estadoVisado.toLowerCase()}">${ETIQUETAS_VISADO[estadoVisado]}</span>`;
}

async function cargar() {
    const datos = await expediente.cargar(idReclamoVisado);
    const { reclamo, respuestas } = datos;
    respuestaActual = respuestas[respuestas.length - 1] || null;

    const puedeVisar = usuarioVisado.rol === panel.ROLES.SUPERVISOR && reclamo.estado === 'RESPONDIDO' &&
        respuestaActual && respuestaActual.estadoVisado === 'PENDIENTE';

    // El Supervisor entra por "Respuestas pendientes" si puede visar; si no, por "Consultar reclamos"
    const opcionActiva = puedeVisar ? 'pendientes' : 'consulta';
    panel.dibujarMenu(usuarioVisado, opcionActiva);
    if (!puedeVisar) {
        panel.dibujarBarra(usuarioVisado, [
            usuarioVisado.rol === panel.ROLES.ADMINISTRADOR ? 'Administración' : 'Supervisión', 'Expediente'
        ]);
        document.getElementById('tituloRevision').textContent = 'Expediente del reclamo';
        document.getElementById('subtituloRevision').textContent = 'Consulta el expediente sin modificarlo.';
    }

    const versionTexto = respuestaActual
        ? `v${respuestaActual.numeroVersion} ${insigniaVisado(respuestaActual.estadoVisado)}`
        : 'Sin respuesta';
    for (const prefijo of ['resumen', 'devolucion']) {
        expediente.texto(`${prefijo}Codigo`, reclamo.codigoSeguimiento);
        expediente.texto(`${prefijo}Categoria`, reclamo.categoria);
        expediente.texto(`${prefijo}Area`, reclamo.area || 'Sin asignar');
        document.getElementById(`${prefijo}Estado`).innerHTML = apiCliente.insigniaEstado(reclamo.estado);
        document.getElementById(`${prefijo}Version`).innerHTML = versionTexto;
    }
    expediente.texto('resumenResponsable', reclamo.responsable || 'Sin asignar');

    if (respuestaActual) {
        expediente.texto('respuestaResultado', apiCliente.ETIQUETAS_DICTAMEN[respuestaActual.resultadoDictamen]);
        expediente.texto('respuestaFundamentacion', respuestaActual.fundamentacion);
        expediente.texto('respuestaAcciones', respuestaActual.accionesCorrectivas || 'Sin acciones correctivas registradas.');
    } else {
        expediente.texto('respuestaResultado', 'Sin respuesta');
        expediente.texto('respuestaFundamentacion', 'El analista aún no registró una respuesta.');
        expediente.texto('respuestaAcciones', '-');
    }
    expediente.texto('reclamoDescripcion', reclamo.descripcion);

    expediente.dibujarEvidencias(datos.evidencias, null, 'listaEvidencias');
    expediente.dibujarHistorial(datos.historial);
    expediente.dibujarRespuestas(respuestas, 'listaRespuestas');

    document.getElementById('botonDevolver').disabled = !puedeVisar;
    document.getElementById('confirmarRevision').disabled = !puedeVisar;
    document.getElementById('botonAprobar').disabled = true;
    const nota = document.getElementById('notaSoloLectura');
    nota.classList.toggle('d-none', puedeVisar);
    nota.textContent = puedeVisar ? '' : 'Este expediente no tiene una respuesta pendiente de visado o su rol es de solo consulta.';
}

if (usuarioVisado) {
    document.getElementById('confirmarRevision').addEventListener('change', (evento) => {
        document.getElementById('botonAprobar').disabled = !evento.target.checked;
    });

    document.getElementById('botonAprobar').addEventListener('click', async (evento) => {
        mostrarError('');
        evento.currentTarget.disabled = true;
        try {
            await apiCliente.llamar(`/api/internos/reclamos/${idReclamoVisado}/visado/aprobar`, {
                metodo: 'POST',
                autenticado: true
            });
            window.location.href = '/panel/bandeja.html?vista=pendientes';
        } catch (error) {
            mostrarError(error.message);
            evento.currentTarget.disabled = false;
        }
    });

    document.getElementById('botonDevolver').addEventListener('click', () => {
        document.getElementById('vistaRevision').classList.add('d-none');
        document.getElementById('vistaDevolucion').classList.remove('d-none');
    });

    document.getElementById('botonCancelar').addEventListener('click', () => {
        document.getElementById('vistaDevolucion').classList.add('d-none');
        document.getElementById('vistaRevision').classList.remove('d-none');
    });

    document.getElementById('observaciones').addEventListener('input', (evento) => {
        document.getElementById('contadorObservaciones').textContent = evento.target.value.length;
    });

    document.getElementById('formularioDevolucion').addEventListener('submit', async (evento) => {
        evento.preventDefault();
        mostrarError('');
        const observaciones = document.getElementById('observaciones').value.trim();
        if (!observaciones) {
            mostrarError('Las observaciones son obligatorias para devolver la respuesta.');
            return;
        }
        const boton = document.getElementById('botonConfirmarDevolucion');
        boton.disabled = true;
        try {
            await apiCliente.llamar(`/api/internos/reclamos/${idReclamoVisado}/visado/devolver`, {
                metodo: 'POST',
                cuerpo: { observaciones },
                autenticado: true
            });
            window.location.href = '/panel/bandeja.html?vista=pendientes';
        } catch (error) {
            mostrarError(error.message);
            boton.disabled = false;
        }
    });

    if (!idReclamoVisado) {
        window.location.href = '/panel/bandeja.html';
    } else {
        cargar().catch((error) => mostrarError(error.message));
    }
}
