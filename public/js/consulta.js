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
    mostrarVista('vistaSeguimiento');
}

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
