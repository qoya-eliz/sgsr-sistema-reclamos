const { obtenerEjecutor } = require('../config/conexionBD');

const COLUMNAS = `id_reclamo AS idReclamo, codigo_seguimiento AS codigoSeguimiento,
    id_categoria AS idCategoria, id_area AS idArea, id_usuario_registro AS idUsuarioRegistro,
    id_usuario_responsable AS idUsuarioResponsable, canal_ingreso AS canalIngreso,
    canal_incidencia AS canalIncidencia, producto_servicio AS productoServicio, descripcion, estado,
    fecha_registro AS fechaRegistro, fecha_vencimiento AS fechaVencimiento, fecha_cierre AS fechaCierre`;

const LIMITE_BANDEJA = 200;

const reclamoDAO = {
    async insertar(datos, conexion) {
        const [resultado] = await obtenerEjecutor(conexion).execute(
            `INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_usuario_registro, canal_ingreso,
                    canal_incidencia, producto_servicio, descripcion, estado, fecha_vencimiento)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'REGISTRADO', ?)`,
            [
                datos.codigoSeguimiento, datos.idCategoria, datos.idUsuarioRegistro, datos.canalIngreso,
                datos.canalIncidencia, datos.productoServicio, datos.descripcion, datos.fechaVencimiento
            ]
        );
        return resultado.insertId;
    },

    async buscarPorId(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT ${COLUMNAS} FROM reclamo WHERE id_reclamo = ?`,
            [idReclamo]
        );
        return filas[0] || null;
    },

    // Bloquea la fila durante la transacción para evitar atenciones simultáneas
    async buscarPorIdParaActualizar(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT ${COLUMNAS} FROM reclamo WHERE id_reclamo = ? FOR UPDATE`,
            [idReclamo]
        );
        return filas[0] || null;
    },

    async derivar(idReclamo, estado, idArea, conexion) {
        await obtenerEjecutor(conexion).execute(
            'UPDATE reclamo SET estado = ?, id_area = ? WHERE id_reclamo = ?',
            [estado, idArea, idReclamo]
        );
    },

    async actualizarEstado(idReclamo, estado, conexion) {
        await obtenerEjecutor(conexion).execute(
            'UPDATE reclamo SET estado = ? WHERE id_reclamo = ?',
            [estado, idReclamo]
        );
    },

    async asignarResponsable(idReclamo, estado, idUsuario, conexion) {
        await obtenerEjecutor(conexion).execute(
            'UPDATE reclamo SET estado = ?, id_usuario_responsable = ? WHERE id_reclamo = ?',
            [estado, idUsuario, idReclamo]
        );
    },

    async cerrar(idReclamo, conexion) {
        await obtenerEjecutor(conexion).execute(
            "UPDATE reclamo SET estado = 'CERRADO', fecha_cierre = NOW() WHERE id_reclamo = ?",
            [idReclamo]
        );
    },

    // Para la consulta pública: incluye el documento del reclamante para validarlo
    async buscarPorCodigoConReclamante(codigoSeguimiento, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT r.id_reclamo AS idReclamo, r.codigo_seguimiento AS codigoSeguimiento,
                    r.estado, r.producto_servicio AS productoServicio,
                    r.fecha_registro AS fechaRegistro, r.fecha_vencimiento AS fechaVencimiento,
                    r.fecha_cierre AS fechaCierre, c.nombre AS categoria,
                    rc.numero_documento AS numeroDocumento
             FROM reclamo r
             INNER JOIN categoria c ON c.id_categoria = r.id_categoria
             INNER JOIN reclamante rc ON rc.id_reclamo = r.id_reclamo
             WHERE r.codigo_seguimiento = ?`,
            [codigoSeguimiento]
        );
        return filas[0] || null;
    },

    // Bandeja: los filtros ya vienen validados y con el alcance del rol aplicado
    async buscarConFiltros(filtros, conexion) {
        const condiciones = [];
        const parametros = [];
        if (filtros.codigo) {
            condiciones.push('r.codigo_seguimiento LIKE ?');
            parametros.push(`%${filtros.codigo}%`);
        }
        if (filtros.estado) {
            condiciones.push('r.estado = ?');
            parametros.push(filtros.estado);
        }
        if (filtros.idCategoria) {
            condiciones.push('r.id_categoria = ?');
            parametros.push(filtros.idCategoria);
        }
        if (filtros.fechaDesde) {
            condiciones.push('DATE(r.fecha_registro) >= ?');
            parametros.push(filtros.fechaDesde);
        }
        if (filtros.fechaHasta) {
            condiciones.push('DATE(r.fecha_registro) <= ?');
            parametros.push(filtros.fechaHasta);
        }
        if (filtros.idArea) {
            condiciones.push('r.id_area = ?');
            parametros.push(filtros.idArea);
        }
        const donde = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT r.id_reclamo AS idReclamo, r.codigo_seguimiento AS codigoSeguimiento, r.estado,
                    r.fecha_registro AS fechaRegistro, r.fecha_vencimiento AS fechaVencimiento,
                    c.nombre AS categoria, a.nombre AS area,
                    CONCAT_WS(' ', rc.nombres_razon_social, rc.apellidos) AS reclamante,
                    rc.tipo_documento AS tipoDocumento, rc.numero_documento AS numeroDocumento,
                    CONCAT(u.nombres, ' ', u.apellidos) AS responsable,
                    (SELECT MAX(p.numero_version) FROM respuesta p WHERE p.id_reclamo = r.id_reclamo) AS ultimaVersion
             FROM reclamo r
             INNER JOIN categoria c ON c.id_categoria = r.id_categoria
             INNER JOIN reclamante rc ON rc.id_reclamo = r.id_reclamo
             LEFT JOIN area_resolutora a ON a.id_area = r.id_area
             LEFT JOIN usuario u ON u.id_usuario = r.id_usuario_responsable
             ${donde}
             ORDER BY r.fecha_vencimiento ASC, r.fecha_registro ASC
             LIMIT ${LIMITE_BANDEJA}`,
            parametros
        );
        return filas;
    },

    async obtenerDetalle(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT r.id_reclamo AS idReclamo, r.codigo_seguimiento AS codigoSeguimiento, r.estado,
                    r.id_area AS idArea, r.id_usuario_responsable AS idUsuarioResponsable,
                    r.canal_ingreso AS canalIngreso, r.canal_incidencia AS canalIncidencia,
                    r.producto_servicio AS productoServicio, r.descripcion,
                    r.fecha_registro AS fechaRegistro, r.fecha_vencimiento AS fechaVencimiento,
                    r.fecha_cierre AS fechaCierre, c.nombre AS categoria, a.nombre AS area,
                    CONCAT(u.nombres, ' ', u.apellidos) AS responsable,
                    CONCAT(ur.nombres, ' ', ur.apellidos) AS registradoPor
             FROM reclamo r
             INNER JOIN categoria c ON c.id_categoria = r.id_categoria
             LEFT JOIN area_resolutora a ON a.id_area = r.id_area
             LEFT JOIN usuario u ON u.id_usuario = r.id_usuario_responsable
             LEFT JOIN usuario ur ON ur.id_usuario = r.id_usuario_registro
             WHERE r.id_reclamo = ?`,
            [idReclamo]
        );
        return filas[0] || null;
    }
};

module.exports = reclamoDAO;
