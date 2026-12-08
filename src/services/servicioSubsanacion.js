const fs = require('fs/promises');
const { ejecutarTransaccion } = require('../config/conexionBD');
const reclamoDAO = require('../dao/reclamoDAO');
const solicitudSubsanacionDAO = require('../dao/solicitudSubsanacionDAO');
const historialReclamoDAO = require('../dao/historialReclamoDAO');
const evidenciaDAO = require('../dao/evidenciaDAO');
const servicioConsulta = require('./servicioConsulta');
const Reclamo = require('../models/Reclamo');
const ErrorNegocio = require('./ErrorNegocio');

const LONGITUD_MAXIMA_DETALLE = 1000;

async function eliminarArchivos(archivos) {
    await Promise.all(archivos.map((archivo) => fs.unlink(archivo.path).catch(() => {})));
}

const servicioSubsanacion = {
    // CU08: el responsable pide información adicional al cliente
    async solicitar(idReclamo, datos, usuario) {
        const detalleRequerido = String(datos.detalleRequerido || '').trim();
        if (!detalleRequerido) {
            throw new ErrorNegocio('Indique el detalle de lo que el cliente debe subsanar');
        }
        if (detalleRequerido.length > LONGITUD_MAXIMA_DETALLE) {
            throw new ErrorNegocio(`El detalle no puede superar los ${LONGITUD_MAXIMA_DETALLE} caracteres`);
        }

        return ejecutarTransaccion(async (conexion) => {
            const fila = await reclamoDAO.buscarPorIdParaActualizar(idReclamo, conexion);
            if (!fila) {
                throw new ErrorNegocio('Reclamo no encontrado', 404);
            }
            if (fila.idUsuarioResponsable !== usuario.idUsuario) {
                throw new ErrorNegocio('Solo el responsable del reclamo puede solicitar una subsanación', 403);
            }
            if (await solicitudSubsanacionDAO.buscarPendientePorReclamo(idReclamo, conexion)) {
                throw new ErrorNegocio('El reclamo ya tiene una solicitud de subsanación pendiente', 409);
            }
            if (fila.estado !== Reclamo.ESTADOS.EN_ATENCION) {
                throw new ErrorNegocio('Solo se puede solicitar subsanación de un reclamo En atención', 409);
            }

            const reclamo = new Reclamo(fila);
            const estadoAnterior = reclamo.estado;
            reclamo.cambiarEstado(Reclamo.ESTADOS.EN_OBSERVACION);
            await solicitudSubsanacionDAO.insertar({
                idReclamo,
                idUsuarioSolicita: usuario.idUsuario,
                detalleRequerido
            }, conexion);
            await reclamoDAO.actualizarEstado(idReclamo, reclamo.estado, conexion);
            await historialReclamoDAO.insertar({
                idReclamo,
                tipoResponsable: 'USUARIO',
                idUsuario: usuario.idUsuario,
                accion: 'SOLICITUD_SUBSANACION',
                estadoAnterior,
                estadoNuevo: reclamo.estado,
                detalle: detalleRequerido
            }, conexion);

            return { codigoSeguimiento: reclamo.codigoSeguimiento, estado: reclamo.estado };
        });
    },

    // CU03: el cliente adjunta lo solicitado desde el portal
    async subsanar(datos, archivos = []) {
        try {
            const acceso = await servicioConsulta.validarAcceso(datos);
            if (!archivos.length) {
                throw new ErrorNegocio('Adjunte al menos un archivo PDF o JPG');
            }

            return await ejecutarTransaccion(async (conexion) => {
                const fila = await reclamoDAO.buscarPorIdParaActualizar(acceso.idReclamo, conexion);
                const solicitud = await solicitudSubsanacionDAO.buscarPendientePorReclamo(acceso.idReclamo, conexion);
                if (fila.estado !== Reclamo.ESTADOS.EN_OBSERVACION || !solicitud) {
                    throw new ErrorNegocio('El reclamo no tiene una observación pendiente de subsanar', 409);
                }

                for (const archivo of archivos) {
                    await evidenciaDAO.insertar({
                        idReclamo: fila.idReclamo,
                        idSolicitud: solicitud.idSolicitud,
                        nombreOriginal: archivo.originalname.substring(0, 255),
                        rutaArchivo: `almacen_evidencias/${archivo.filename}`,
                        tipoArchivo: archivo.mimetype === 'application/pdf' ? 'PDF' : 'JPG',
                        tamanoBytes: archivo.size
                    }, conexion);
                }
                await solicitudSubsanacionDAO.marcarAtendida(solicitud.idSolicitud, conexion);

                const reclamo = new Reclamo(fila);
                const estadoAnterior = reclamo.estado;
                reclamo.cambiarEstado(Reclamo.ESTADOS.EN_ATENCION);
                await reclamoDAO.actualizarEstado(fila.idReclamo, reclamo.estado, conexion);
                await historialReclamoDAO.insertar({
                    idReclamo: fila.idReclamo,
                    tipoResponsable: 'CLIENTE',
                    accion: 'SUBSANACION',
                    estadoAnterior,
                    estadoNuevo: reclamo.estado,
                    detalle: `El cliente adjuntó ${archivos.length} archivo(s)`
                }, conexion);

                return { codigoSeguimiento: reclamo.codigoSeguimiento, estado: reclamo.estado };
            });
        } catch (error) {
            // Rollback ya hecho: se borran los archivos guardados
            await eliminarArchivos(archivos);
            throw error;
        }
    }
};

module.exports = servicioSubsanacion;
