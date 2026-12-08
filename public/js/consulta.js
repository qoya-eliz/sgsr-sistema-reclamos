// Consulta pública del reclamo (P04, P05 y P08)
const VISTAS = ['vistaFormulario', 'vistaSeguimiento', 'vistaRespuesta'];

const TEXTO_QUE_SIGUE = {
    REGISTRADO: 'Registramos tu reclamo y pronto será derivado para su evaluación.',
    EN_REVISION: 'Estamos revisando tu reclamo para derivarlo al área que corresponde.',
    ASIGNADO: 'Tu reclamo fue derivado al área responsable y pronto iniciará su atención.',
    EN_ATENCION: 'Continuaremos con la evaluación de tu reclamo. Te informaremos cuando la respuesta esté disponible.',
    EN_OBSERVACION: 'Tu reclamo está en evaluación y requiere información adicional.',
    RESPONDIDO: 'Tu reclamo ya tiene una respuesta que está siendo revisada antes de su publicación.',
    CERRADO: 'Tu reclamo fue cerrado. Puedes revisar la respuesta.'
};

const DETALLE_EVENTO = {
    REGISTRADO: 'Recibimos tu información y generamos tu código de seguimiento.',
    EN_REVISION: 'Tu reclamo está siendo revisado para su derivación.',
    ASIGNADO: 'Tu reclamo fue derivado al área responsable.',
    EN_ATENCION: 'El área responsable está evaluando la información de tu caso.',
    EN_OBSERVACION: 'Se requiere información adicional para continuar.',
    RESPONDIDO: 'La respuesta está siendo revisada antes de su publicación.',
    CERRADO: 'La respuesta fue aprobada y tu reclamo quedó cerrado.'
};

let consultaActual = null;
let datosConsulta = null;

function mostrarVista(id) {
    VISTAS.forEach((vista) => document.getElementById(vista).classList.toggle('d-none', vista !== id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function dibujarLineaTiempo(contenedor, eventos, conPendiente) {
    const ultimo = eventos.length - 1;
    let html = eventos.map((evento, indice) => {
        const actual = conPendiente && indice === ultimo ? ' class="actual"' : '';
        return `<li${actual}>
            <div class="titulo-evento">${apiCliente.escapar(evento.titulo)}</div>
            <div class="fecha-evento">${apiCliente.formatearFechaHora(evento.fecha)}</div>
            <div class="small texto-suave">${apiCliente.escapar(DETALLE_EVENTO[evento.estado] || '')}</div>
        </li>`;
    }).join('');
    if (conPendiente) {
        html += '<li class="pendiente" style="padding-bottom:0"><span class="small texto-suave">La respuesta todavía no está disponible.</span></li>';
    }
    contenedor.innerHTML = html;
}

function mostrarSeguimiento(datos) {
    const eventos = datos.lineaTiempo;
    const ultimoEvento = eventos[eventos.length - 1];
    document.getElementById('seguimientoCodigo').textContent = datos.codigoSeguimiento;
    document.getElementById('seguimientoDetalle').textContent = `${datos.productoServicio} · ${datos.categoria}`;
    document.getElementById('seguimientoEstado').innerHTML = apiCliente.insigniaEstado(datos.estado);
    document.getElementById('seguimientoRegistro').textContent = apiCliente.formatearFechaHora(datos.fechaRegistro);
    document.getElementById('seguimientoActualizacion').textContent =
        apiCliente.formatearFechaHora(ultimoEvento ? ultimoEvento.fecha : datos.fechaRegistro);
    document.getElementById('seguimientoVencimiento').textContent = apiCliente.formatearFecha(datos.fechaVencimiento);
    document.getElementById('seguimientoQueSigue').textContent = TEXTO_QUE_SIGUE[datos.estado];
    dibujarLineaTiempo(document.getElementById('lineaTiempoCompleta'), eventos, datos.estado !== 'CERRADO');
    document.getElementById('botonVerRespuesta').classList.toggle('d-none', !datos.respuesta);
    mostrarSubsanacion(datos.subsanacion);
    mostrarVista('vistaSeguimiento');
}

// CU03: muestra lo solicitado y el formulario
function mostrarSubsanacion(subsanacion) {
    document.getElementById('bloqueSubsanacion').classList.toggle('d-none', !subsanacion);
    document.getElementById('alertaSubsanacion').classList.add('d-none');
    document.getElementById('formularioSubsanacion').reset();
    if (subsanacion) {
        document.getElementById('exitoSubsanacion').classList.add('d-none');
        document.getElementById('detalleSubsanacion').textContent = subsanacion.detalleRequerido;
        document.getElementById('fechaSubsanacion').textContent = apiCliente.formatearFechaHora(subsanacion.fechaSolicitud);
    }
}

const TAMANO_MAXIMO_SUBSANACION = 5 * 1024 * 1024;

async function enviarSubsanacion(evento) {
    evento.preventDefault();
    const alerta = document.getElementById('alertaSubsanacion');
    const boton = document.getElementById('botonSubsanar');
    const archivos = Array.from(document.getElementById('archivosSubsanacion').files);
    alerta.classList.add('d-none');

    // Validación previa en el navegador
    let error = '';
    if (!archivos.length) {
        error = 'Adjunta al menos un archivo PDF o JPG.';
    } else if (archivos.some((a) => !/\.(pdf|jpe?g)$/i.test(a.name))) {
        error = 'Solo se permiten archivos PDF o JPG.';
    } else if (archivos.some((a) => a.size > TAMANO_MAXIMO_SUBSANACION)) {
        error = 'Cada archivo debe pesar como máximo 5 MB.';
    }
    if (error) {
        alerta.textContent = error;
        alerta.classList.remove('d-none');
        return;
    }

    const formulario = new FormData();
    formulario.append('codigo', datosConsulta.codigo);
    formulario.append('documento', datosConsulta.documento);
    archivos.forEach((archivo) => formulario.append('evidencias', archivo));

    boton.disabled = true;
    try {
        await apiCliente.llamar('/api/publico/reclamos/subsanacion', { metodo: 'POST', cuerpo: formulario });
        await consultar(datosConsulta.codigo, datosConsulta.documento);
        const exito = document.getElementById('exitoSubsanacion');
        exito.textContent = 'Recibimos tu información. Tu reclamo continuará en atención.';
        exito.classList.remove('d-none');
    } catch (errorEnvio) {
        alerta.textContent = errorEnvio.message;
        alerta.classList.remove('d-none');
    } finally {
        boton.disabled = false;
    }
}

document.getElementById('formularioSubsanacion').addEventListener('submit', enviarSubsanacion);

function mostrarRespuesta(datos) {
    const respuesta = datos.respuesta;
    document.getElementById('respuestaCodigo').textContent = datos.codigoSeguimiento;
    document.getElementById('respuestaDetalle').textContent = `${datos.productoServicio} · ${datos.categoria}`;
    document.getElementById('respuestaRegistro').textContent = apiCliente.formatearFechaHora(datos.fechaRegistro);
    document.getElementById('respuestaPublicacion').textContent = apiCliente.formatearFechaHora(respuesta.fechaPublicacion);
    document.getElementById('respuestaDictamen').textContent =
        apiCliente.ETIQUETAS_DICTAMEN[respuesta.resultadoDictamen] || respuesta.resultadoDictamen;
    document.getElementById('respuestaFundamentacion').textContent = respuesta.fundamentacion;
    document.getElementById('respuestaAcciones').textContent = respuesta.accionesCorrectivas || '';
    document.getElementById('bloqueAcciones').classList.toggle('d-none', !respuesta.accionesCorrectivas);
    dibujarLineaTiempo(document.getElementById('lineaTiempoReciente'), datos.lineaTiempo.slice(-3), false);
    mostrarVista('vistaRespuesta');
}

function mostrarResultado(datos) {
    consultaActual = datos;
    if (datos.estado === 'CERRADO' && datos.respuesta) {
        mostrarRespuesta(datos);
    } else {
        mostrarSeguimiento(datos);
    }
}

async function consultar(codigo, documento) {
    const alerta = document.getElementById('alertaConsulta');
    const boton = document.getElementById('botonConsultar');
    alerta.classList.add('d-none');
    boton.disabled = true;
    try {
        const datos = await apiCliente.llamar('/api/publico/reclamos/consulta', {
            metodo: 'POST',
            cuerpo: { codigo, documento }
        });
        datosConsulta = { codigo, documento };
        mostrarResultado(datos);
    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
        mostrarVista('vistaFormulario');
    } finally {
        boton.disabled = false;
    }
}

document.getElementById('formularioConsulta').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const codigo = document.getElementById('codigo').value.trim();
    const documento = document.getElementById('documento').value.trim();
    const alerta = document.getElementById('alertaConsulta');
    if (!codigo || !documento) {
        alerta.textContent = 'Ingresa el código de seguimiento y el número de documento.';
        alerta.classList.remove('d-none');
        return;
    }
    consultar(codigo, documento);
});

document.getElementById('botonActualizar').addEventListener('click', () => {
    if (datosConsulta) {
        consultar(datosConsulta.codigo, datosConsulta.documento);
    }
});

// RF09: descarga el PDF validando código y documento
async function descargarRespuesta() {
    const alerta = document.getElementById('alertaDescarga');
    const boton = document.getElementById('botonDescargarRespuesta');
    alerta.classList.add('d-none');
    boton.disabled = true;
    try {
        const respuesta = await fetch('/api/publico/reclamos/respuesta-pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosConsulta)
        });
        if (!respuesta.ok) {
            const error = await respuesta.json().catch(() => ({}));
            throw new Error(error.mensaje || 'No se pudo descargar la respuesta');
        }
        const enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(await respuesta.blob());
        enlace.download = `respuesta-${consultaActual.codigoSeguimiento}.pdf`;
        enlace.click();
        URL.revokeObjectURL(enlace.href);
    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
    } finally {
        boton.disabled = false;
    }
}

document.getElementById('botonDescargarRespuesta').addEventListener('click', descargarRespuesta);
document.getElementById('botonVerHistorial').addEventListener('click', () => mostrarSeguimiento(consultaActual));
document.getElementById('botonVerRespuesta').addEventListener('click', () => mostrarRespuesta(consultaActual));

document.querySelectorAll('.botonOtroReclamo').forEach((boton) => {
    boton.addEventListener('click', () => {
        datosConsulta = null;
        document.getElementById('formularioConsulta').reset();
        mostrarVista('vistaFormulario');
    });
});

// Si se llega desde la confirmación del registro, el código ya viene escrito
const codigoInicial = apiCliente.parametroUrl('codigo');
if (codigoInicial) {
    document.getElementById('codigo').value = codigoInicial;
    document.getElementById('documento').focus();
}
