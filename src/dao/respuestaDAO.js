const { obtenerEjecutor } = require('../config/conexionBD');

const COLUMNAS = `id_respuesta AS idRespuesta, id_reclamo AS idReclamo, numero_version AS numeroVersion,
    id_usuario_resolutor AS idUsuarioResolutor, resultado_dictamen AS resultadoDictamen,
    fundamentacion, acciones_correctivas AS accionesCorrectivas, fecha_registro AS fechaRegistro,
    estado_visado AS estadoVisado, fecha_visado AS fechaVisado,
    observaciones_visado AS observacionesVisado, fecha_publicacion AS fechaPublicacion`;

const respuestaDAO = {
    async obtenerUltimaVersion(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            'SELECT COALESCE(MAX(numero_version), 0) AS ultima FROM respuesta WHERE id_reclamo = ?',
            [idReclamo]
        );
        return Number(filas[0].ultima);
    },

    async insertar(datos, conexion) {
        const [resultado] = await obtenerEjecutor(conexion).execute(
            `INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor,
                    resultado_dictamen, fundamentacion, acciones_correctivas)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                datos.idReclamo, datos.numeroVersion, datos.idUsuarioResolutor,
                datos.resultadoDictamen, datos.fundamentacion, datos.accionesCorrectivas
            ]
        );
        return resultado.insertId;
    },

    async buscarPendientePorReclamo(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT ${COLUMNAS} FROM respuesta
             WHERE id_reclamo = ? AND estado_visado = 'PENDIENTE' FOR UPDATE`,
            [idReclamo]
        );
        return filas[0] || null;
    },

    async buscarAprobadaPorReclamo(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT ${COLUMNAS} FROM respuesta WHERE id_reclamo = ? AND estado_visado = 'APROBADA'`,
            [idReclamo]
        );
        return filas[0] || null;
    },

    async listarPorReclamo(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT ${COLUMNAS} FROM respuesta WHERE id_reclamo = ? ORDER BY numero_version`,
            [idReclamo]
        );
        return filas;
    },

    async aprobar(idRespuesta, idSupervisor, conexion) {
        await obtenerEjecutor(conexion).execute(
            `UPDATE respuesta
             SET estado_visado = 'APROBADA', id_usuario_supervisor = ?,
                 fecha_visado = NOW(), fecha_publicacion = NOW()
             WHERE id_respuesta = ?`,
            [idSupervisor, idRespuesta]
        );
    },

    async observar(idRespuesta, idSupervisor, observaciones, conexion) {
        await obtenerEjecutor(conexion).execute(
            `UPDATE respuesta
             SET estado_visado = 'OBSERVADA', id_usuario_supervisor = ?,
                 fecha_visado = NOW(), observaciones_visado = ?
             WHERE id_respuesta = ?`,
            [idSupervisor, observaciones, idRespuesta]
        );
    }
};

module.exports = respuestaDAO;
