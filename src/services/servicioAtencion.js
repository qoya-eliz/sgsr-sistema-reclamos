const { ejecutarTransaccion } = require('../config/conexionBD');
const reclamoDAO = require('../dao/reclamoDAO');
const historialReclamoDAO = require('../dao/historialReclamoDAO');
const Reclamo = require('../models/Reclamo');
const ErrorNegocio = require('./ErrorNegocio');

const servicioAtencion = {
    // CU07: el Analista Resolutor toma un reclamo ASIGNADO de su área
    async tomarReclamo(idReclamo, usuario) {
        return ejecutarTransaccion(async (conexion) => {
            const fila = await reclamoDAO.buscarPorIdParaActualizar(idReclamo, conexion);
            if (!fila) {
                throw new ErrorNegocio('Reclamo no encontrado', 404);
            }
            if (!usuario.idArea || fila.idArea !== usuario.idArea) {
                throw new ErrorNegocio('El reclamo no pertenece a su área', 403);
            }

            if (fila.estado !== Reclamo.ESTADOS.ASIGNADO) {
                throw new ErrorNegocio('Solo se puede iniciar la atención de un reclamo en estado Asignado', 409);
            }

            const reclamo = new Reclamo(fila);
            const estadoAnterior = reclamo.estado;
            reclamo.cambiarEstado(Reclamo.ESTADOS.EN_ATENCION);
            await reclamoDAO.asignarResponsable(idReclamo, reclamo.estado, usuario.idUsuario, conexion);
            await historialReclamoDAO.insertar({
                idReclamo,
                tipoResponsable: 'USUARIO',
                idUsuario: usuario.idUsuario,
                accion: 'INICIO_ATENCION',
                estadoAnterior,
                estadoNuevo: reclamo.estado
            }, conexion);

            return { codigoSeguimiento: reclamo.codigoSeguimiento, estado: reclamo.estado };
        });
    }
};

module.exports = servicioAtencion;
