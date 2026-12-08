const { obtenerEjecutor } = require('../config/conexionBD');

const reclamanteDAO = {
    async insertar(datos, conexion) {
        await obtenerEjecutor(conexion).execute(
            `INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento,
                    nombres_razon_social, apellidos, telefono, correo)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                datos.idReclamo, datos.tipoDocumento, datos.numeroDocumento,
                datos.nombresRazonSocial, datos.apellidos, datos.telefono, datos.correo
            ]
        );
    },

    async buscarPorReclamo(idReclamo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT tipo_documento AS tipoDocumento, numero_documento AS numeroDocumento,
                    nombres_razon_social AS nombresRazonSocial, apellidos, telefono, correo
             FROM reclamante WHERE id_reclamo = ?`,
            [idReclamo]
        );
        return filas[0] || null;
    }
};

module.exports = reclamanteDAO;
