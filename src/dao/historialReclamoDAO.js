const { obtenerEjecutor } = require('../config/conexionBD');

const historialReclamoDAO = {
    async insertar(datos, conexion) {
        await obtenerEjecutor(conexion).execute(
            `INSERT INTO historial_reclamo (id_reclamo, tipo_responsable, id_usuario, accion,
                    estado_anterior, estado_nuevo, detalle)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                datos.idReclamo, datos.tipoResponsable, datos.idUsuario || null, datos.accion,
                datos.estadoAnterior || null, datos.estadoNuevo || null,
                datos.detalle ? String(datos.detalle).substring(0, 500) : null
            ]
        );
    },

    async listarPorReclamo(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT h.fecha_hora AS fechaHora, h.tipo_responsable AS tipoResponsable, h.accion,
                    h.estado_anterior AS estadoAnterior, h.estado_nuevo AS estadoNuevo, h.detalle,
                    CONCAT(u.nombres, ' ', u.apellidos) AS nombreUsuario
             FROM historial_reclamo h
             LEFT JOIN usuario u ON u.id_usuario = h.id_usuario
             WHERE h.id_reclamo = ?
             ORDER BY h.fecha_hora, h.id_historial`,
            [idReclamo]
        );
        return filas;
    }
};

module.exports = historialReclamoDAO;
