const { obtenerEjecutor } = require('../config/conexionBD');

const evidenciaDAO = {
    async insertar(datos, conexion) {
        const [resultado] = await obtenerEjecutor(conexion).execute(
            `INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                datos.idReclamo, datos.idSolicitud || null, datos.nombreOriginal,
                datos.rutaArchivo, datos.tipoArchivo, datos.tamanoBytes
            ]
        );
        return resultado.insertId;
    },

    async listarPorReclamo(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT id_evidencia AS idEvidencia, nombre_original AS nombreOriginal,
                    tipo_archivo AS tipoArchivo, tamano_bytes AS tamanoBytes, fecha_carga AS fechaCarga
             FROM evidencia WHERE id_reclamo = ? ORDER BY id_evidencia`,
            [idReclamo]
        );
        return filas;
    },

    async buscarPorId(idEvidencia, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT id_evidencia AS idEvidencia, id_reclamo AS idReclamo,
                    nombre_original AS nombreOriginal, ruta_archivo AS rutaArchivo
             FROM evidencia WHERE id_evidencia = ?`,
            [idEvidencia]
        );
        return filas[0] || null;
    }
};

module.exports = evidenciaDAO;
