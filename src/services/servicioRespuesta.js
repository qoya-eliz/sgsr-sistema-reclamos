const { ejecutarTransaccion } = require('../config/conexionBD');
const reclamoDAO = require('../dao/reclamoDAO');
const respuestaDAO = require('../dao/respuestaDAO');
const historialReclamoDAO = require('../dao/historialReclamoDAO');
const Reclamo = require('../models/Reclamo');
const Respuesta = require('../models/Respuesta');
const ErrorNegocio = require('./ErrorNegocio');

const servicioRespuesta = {
    // CU09: crea una nueva versión PENDIENTE y el reclamo pasa a RESPONDIDO
    async registrar(idReclamo, datos, usuario) {
        const respuesta = Respuesta.validar(datos);

        return ejecutarTransaccion(async (conexion) => {
            const fila = await reclamoDAO.buscarPorIdParaActualizar(idReclamo, conexion);
            if (!fila) {
                throw new ErrorNegocio('Reclamo no encontrado', 404);
            }
            if (fila.idUsuarioResponsable !== usuario.idUsuario) {
                throw new ErrorNegocio('Solo el responsable del reclamo puede registrar la respuesta', 403);
            }

            const reclamo = new Reclamo(fila);
            const estadoAnterior = reclamo.estado;
            reclamo.cambiarEstado(Reclamo.ESTADOS.RESPONDIDO);

            const numeroVersion = (await respuestaDAO.obtenerUltimaVersion(idReclamo, conexion)) + 1;
            await respuestaDAO.insertar({
                idReclamo,
                numeroVersion,
                idUsuarioResolutor: usuario.idUsuario,
                ...respuesta
            }, conexion);
            await reclamoDAO.actualizarEstado(idReclamo, reclamo.estado, conexion);
            await historialReclamoDAO.insertar({
                idReclamo,
                tipoResponsable: 'USUARIO',
                idUsuario: usuario.idUsuario,
                accion: 'REGISTRO_RESPUESTA',
                estadoAnterior,
                estadoNuevo: reclamo.estado,
                detalle: `Respuesta versión ${numeroVersion} (${respuesta.resultadoDictamen})`
            }, conexion);

            return { codigoSeguimiento: reclamo.codigoSeguimiento, estado: reclamo.estado, numeroVersion };
        });
    }
};

module.exports = servicioRespuesta;
