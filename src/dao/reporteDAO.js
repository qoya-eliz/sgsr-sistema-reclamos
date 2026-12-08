const { obtenerEjecutor } = require('../config/conexionBD');

// Filtros comunes: periodo de registro, categoría y área
function armarCondiciones(filtros) {
    const condiciones = ['DATE(r.fecha_registro) BETWEEN ? AND ?'];
    const parametros = [filtros.desde, filtros.hasta];
    if (filtros.idCategoria) {
        condiciones.push('r.id_categoria = ?');
        parametros.push(filtros.idCategoria);
    }
    if (filtros.idArea) {
        condiciones.push('r.id_area = ?');
        parametros.push(filtros.idArea);
    }
    return { donde: condiciones.join(' AND '), parametros };
}

// Solo datos agregados o el código; nunca datos del reclamante
const reporteDAO = {
    async contarPorCategoriaYEstado(filtros, conexion) {
        const { donde, parametros } = armarCondiciones(filtros);
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT c.nombre AS categoria, r.estado, COUNT(*) AS cantidad
             FROM reclamo r
             INNER JOIN categoria c ON c.id_categoria = r.id_categoria
             WHERE ${donde}
             GROUP BY c.nombre, r.estado
             ORDER BY c.nombre`,
            parametros
        );
        return filas;
    },

    async calcularTiemposAtencion(filtros, conexion) {
        const { donde, parametros } = armarCondiciones(filtros);
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT c.nombre AS categoria, COUNT(*) AS cerrados,
                    ROUND(AVG(TIMESTAMPDIFF(HOUR, r.fecha_registro, r.fecha_cierre)) / 24, 1) AS diasPromedio,
                    ROUND(MIN(TIMESTAMPDIFF(HOUR, r.fecha_registro, r.fecha_cierre)) / 24, 1) AS diasMinimo,
                    ROUND(MAX(TIMESTAMPDIFF(HOUR, r.fecha_registro, r.fecha_cierre)) / 24, 1) AS diasMaximo
             FROM reclamo r
             INNER JOIN categoria c ON c.id_categoria = r.id_categoria
             WHERE ${donde} AND r.estado = 'CERRADO'
             GROUP BY c.nombre
             ORDER BY c.nombre`,
            parametros
        );
        return filas;
    },

    // Reclamos abiertos que vencen hasta la fecha límite
    async listarPorVencer(filtros, fechaLimite, conexion) {
        const { donde, parametros } = armarCondiciones(filtros);
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT r.codigo_seguimiento AS codigoSeguimiento, c.nombre AS categoria,
                    COALESCE(a.nombre, 'Sin asignar') AS area, r.estado,
                    DATE(r.fecha_registro) AS fechaRegistro, r.fecha_vencimiento AS fechaVencimiento,
                    DATEDIFF(r.fecha_vencimiento, CURDATE()) AS diasRestantes
             FROM reclamo r
             INNER JOIN categoria c ON c.id_categoria = r.id_categoria
             LEFT JOIN area_resolutora a ON a.id_area = r.id_area
             WHERE ${donde} AND r.estado <> 'CERRADO' AND r.fecha_vencimiento <= ?
             ORDER BY r.fecha_vencimiento, r.codigo_seguimiento`,
            [...parametros, fechaLimite]
        );
        return filas;
    }
};

module.exports = reporteDAO;
