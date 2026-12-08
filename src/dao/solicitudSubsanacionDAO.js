const { obtenerEjecutor } = require('../config/conexionBD');

const solicitudSubsanacionDAO = {
    // Bloquea la solicitud pendiente (como máximo una por reclamo)
    async buscarPendientePorReclamo(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT id_solicitud AS idSolicitud, detalle_requerido AS detalleRequerido,
                    fecha_solicitud AS fechaSolicitud
             FROM solicitud_subsanacion WHERE id_reclamo = ? AND fecha_atencion IS NULL FOR UPDATE`,
            [idReclamo]
        );
        return filas[0] || null;
    },

    // CU08: nueva solicitud pendiente
    async insertar(datos, conexion) {
        const [resultado] = await obtenerEjecutor(conexion).execute(
            `INSERT INTO solicitud_subsanacion (id_reclamo, id_usuario_solicita, detalle_requerido)
             VALUES (?, ?, ?)`,
            [datos.idReclamo, datos.idUsuarioSolicita, datos.detalleRequerido]
        );
        return resultado.insertId;
    },

    // CU03: el cliente atendió la solicitud
    async marcarAtendida(idSolicitud, conexion) {
        await obtenerEjecutor(conexion).execute(
            'UPDATE solicitud_subsanacion SET fecha_atencion = NOW() WHERE id_solicitud = ?',
            [idSolicitud]
        );
    }
};

module.exports = solicitudSubsanacionDAO;
