const { ejecutarTransaccion } =require('../config/conexionBD');
const reclamoDAO = require('../dao/reclamoDAO');
const reclamanteDAO = require('../dao/reclamanteDAO');
const respuestaDAO = require('../dao/respuestaDAO');
const historialReclamoDAO = require('../dao/historialReclamoDAO');
const Reclamo = require('../models/Reclamo');
const Respuesta = require('../models/Respuesta');
const ErrorNegocio = require('./ErrorNegocio');
const servicioCorreo = require('./servicioCorreo');

// Bloquea el reclamo y su respuesta pendiente; el reclamo debe estar RESPONDIDO
async function obtenerPendiente(idReclamo, conexion) {
    const fila = await reclamoDAO.buscarPorIdParaActualizar(idReclamo, conexion);
    if (!fila) {
        throw new ErrorNegocio('Reclamo no encontrado', 404);
    }
    const respuesta = await respuestaDAO.buscarPendientePorReclamo(idReclamo, conexion);
    if (!respuesta) {
        throw new ErrorNegocio('El reclamo no tiene una respuesta pendiente de visado', 409);
    }
    return { reclamo: new Reclamo(fila), respuesta };
}

// Aviso de cierre sin el contenido de la respuesta; se anota en el historial como AVISO_CORREO
async function avisarCierre(idReclamo, codigoSeguimiento) {
    const reclamante = await reclamanteDAO.buscarPorReclamo(idReclamo);
    let estado = 'omitido';
    let detalle = 'El reclamante no indicó correo';
    if (reclamante && reclamante.correo) {
        const resultado = await servicioCorreo.enviar({
            para: reclamante.correo,
            asunto: 'Su reclamo ya tiene una respuesta',
            texto: `Su reclamo ${codigoSeguimiento} ha sido cerrado. ` +
                'Ingrese al portal con su código y su número de documento para ver la respuesta.'
        });
        estado = servicioCorreo.clasificarResultado(resultado);
        detalle = resultado.detalle;
    }
    try {
        await historialReclamoDAO.insertar({
            idReclamo,
            tipoResponsable: 'SISTEMA',
            accion: 'AVISO_CORREO',
            detalle: `Aviso de cierre ${estado}: ${detalle}`
        });
    } catch (error) {
        console.error('No se pudo anotar el aviso de cierre:', error.message);
    }
    return estado;
}

const servicioVisado = {
    // CU10 (aprobar): versión APROBADA, reclamo CERRADO con fecha de cierre
    async aprobar(idReclamo, usuario) {
        const resultado = await ejecutarTransaccion(async (conexion) => {
            const { reclamo, respuesta } = await obtenerPendiente(idReclamo, conexion);
            const estadoAnterior = reclamo.estado;
            reclamo.cambiarEstado(Reclamo.ESTADOS.CERRADO);

            await respuestaDAO.aprobar(respuesta.idRespuesta, usuario.idUsuario, conexion);
            await reclamoDAO.cerrar(idReclamo, conexion);
            await historialReclamoDAO.insertar({
                idReclamo,
                tipoResponsable: 'USUARIO',
                idUsuario: usuario.idUsuario,
                accion: 'VISADO_CIERRE',
                estadoAnterior,
                estadoNuevo: reclamo.estado,
                detalle: `Respuesta versión ${respuesta.numeroVersion} aprobada`
            }, conexion);
            return { codigoSeguimiento: reclamo.codigoSeguimiento, estado: reclamo.estado };
        });

        resultado.correo = await avisarCierre(idReclamo, resultado.codigoSeguimiento);
        return resultado;
    },

    // CU10 (devolver): versión OBSERVADA con observaciones obligatorias; el reclamo vuelve a EN_ATENCION
    async devolver(idReclamo, observaciones, usuario) {
        const observacionesLimpias = Respuesta.validarObservaciones(observaciones);

        return ejecutarTransaccion(async (conexion) => {
            const { reclamo, respuesta } = await obtenerPendiente(idReclamo, conexion);
            const estadoAnterior = reclamo.estado;
            reclamo.cambiarEstado(Reclamo.ESTADOS.EN_ATENCION);

            await respuestaDAO.observar(respuesta.idRespuesta, usuario.idUsuario, observacionesLimpias, conexion);
            await reclamoDAO.actualizarEstado(idReclamo, reclamo.estado, conexion);
            await historialReclamoDAO.insertar({
                idReclamo,
                tipoResponsable: 'USUARIO',
                idUsuario: usuario.idUsuario,
                accion: 'DEVOLUCION_RESPUESTA',
                estadoAnterior,
                estadoNuevo: reclamo.estado,
                detalle: `Respuesta versión ${respuesta.numeroVersion} devuelta con observaciones`
            }, conexion);
            return { codigoSeguimiento: reclamo.codigoSeguimiento, estado: reclamo.estado };
        });
    }
};

module.exports = servicioVisado;
