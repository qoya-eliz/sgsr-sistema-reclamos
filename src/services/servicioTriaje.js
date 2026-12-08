const { ejecutarTransaccion } = require('../config/conexionBD');
const reclamoDAO = require('../dao/reclamoDAO');
const areaResolutoraDAO = require('../dao/areaResolutoraDAO');
const historialReclamoDAO = require('../dao/historialReclamoDAO');
const Reclamo = require('../models/Reclamo');
const ErrorNegocio = require('./ErrorNegocio');

const servicioTriaje = {
    // CU06: el Analista de Triaje deriva un reclamo EN_REVISION a un área
    async derivar(idReclamo, datos, usuario) {
        const idArea = Number(datos.idArea);
        const comentario = String(datos.comentario || '').trim();
        if (!Number.isInteger(idArea) || idArea <= 0) {
            throw new ErrorNegocio('Seleccione el área resolutora');
        }
        if (comentario.length > 500) {
            throw new ErrorNegocio('El comentario no puede superar los 500 caracteres');
        }

        return ejecutarTransaccion(async (conexion) => {
            const fila = await reclamoDAO.buscarPorIdParaActualizar(idReclamo, conexion);
            if (!fila) {
                throw new ErrorNegocio('Reclamo no encontrado', 404);
            }
            if (fila.estado !== Reclamo.ESTADOS.EN_REVISION) {
                throw new ErrorNegocio('El reclamo ya no está en revisión; no se realizó ningún cambio', 409);
            }
            const area = await areaResolutoraDAO.buscarActivaPorId(idArea, conexion);
            if (!area) {
                throw new ErrorNegocio('El área resolutora no existe o está inactiva');
            }

            const reclamo = new Reclamo(fila);
            const estadoAnterior = reclamo.estado;
            reclamo.cambiarEstado(Reclamo.ESTADOS.ASIGNADO);
            await reclamoDAO.derivar(idReclamo, reclamo.estado, idArea, conexion);
            await historialReclamoDAO.insertar({
                idReclamo,
                tipoResponsable: 'USUARIO',
                idUsuario: usuario.idUsuario,
                accion: 'DERIVACION_TRIAJE',
                estadoAnterior,
                estadoNuevo: reclamo.estado,
                detalle: `Derivado al área ${area.nombre}${comentario ? '. ' + comentario : ''}`
            }, conexion);

            return { codigoSeguimiento: reclamo.codigoSeguimiento, estado: reclamo.estado, area: area.nombre };
        });
    }
};

module.exports = servicioTriaje;
