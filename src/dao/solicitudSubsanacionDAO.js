const { obtenerEjecutor } = require('../config/conexionBD');

// CU08 (solicitar subsanación) queda fuera del MVP; solo se consulta si hay una solicitud pendiente
const solicitudSubsanacionDAO = {
    async buscarPendientePorReclamo(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT id_solicitud AS idSolicitud, detalle_requerido AS detalleRequerido,
                    fecha_solicitud AS fechaSolicitud
             FROM solicitud_subsanacion WHERE id_reclamo = ? AND fecha_atencion IS NULL`,
            [idReclamo]
        );
        return filas[0] || null;
    }
};

module.exports = solicitudSubsanacionDAO;
