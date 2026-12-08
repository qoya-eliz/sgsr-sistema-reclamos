const { obtenerEjecutor } = require('../config/conexionBD');

const usuarioDAO = {
    async buscarPorCorreo(correo, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT u.id_usuario AS idUsuario, u.id_area AS idArea, u.nombres, u.apellidos,
                    u.correo_institucional AS correo, u.contrasena_hash AS contrasenaHash,
                    u.activo, r.nombre AS nombreRol
             FROM usuario u
             INNER JOIN rol r ON r.id_rol = u.id_rol
             WHERE u.correo_institucional = ?`,
            [correo]
        );
        return filas[0] || null;
    },

    async insertar(datos, conexion) {
        const [resultado] = await obtenerEjecutor(conexion).execute(
            `INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [datos.idRol, datos.idArea, datos.nombres, datos.apellidos, datos.correo, datos.contrasenaHash]
        );
        return resultado.insertId;
    }
};

module.exports = usuarioDAO;
