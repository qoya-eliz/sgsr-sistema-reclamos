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
    },

    // CU12: lista para el Administrador
    async listar(conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT u.id_usuario AS idUsuario, u.id_rol AS idRol, u.id_area AS idArea, u.nombres, u.apellidos,
                    u.correo_institucional AS correo, u.activo, u.fecha_creacion AS fechaCreacion,
                    u.fecha_baja AS fechaBaja, r.nombre AS nombreRol, a.nombre AS area
             FROM usuario u
             INNER JOIN rol r ON r.id_rol = u.id_rol
             LEFT JOIN area_resolutora a ON a.id_area = u.id_area
             ORDER BY u.activo DESC, u.apellidos, u.nombres`
        );
        return filas;
    },

    async buscarPorId(idUsuario, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT u.id_usuario AS idUsuario, u.id_rol AS idRol, u.id_area AS idArea, u.nombres, u.apellidos,
                    u.correo_institucional AS correo, u.activo, r.nombre AS nombreRol
             FROM usuario u
             INNER JOIN rol r ON r.id_rol = u.id_rol
             WHERE u.id_usuario = ?`,
            [idUsuario]
        );
        return filas[0] || null;
    },

    async actualizar(idUsuario, datos, conexion) {
        await obtenerEjecutor(conexion).execute(
            `UPDATE usuario SET id_rol = ?, id_area = ?, nombres = ?, apellidos = ?, correo_institucional = ?
             WHERE id_usuario = ?`,
            [datos.idRol, datos.idArea, datos.nombres, datos.apellidos, datos.correo, idUsuario]
        );
    },

    // Eliminación lógica: activo y fecha de baja
    async cambiarActivo(idUsuario, activo, conexion) {
        await obtenerEjecutor(conexion).execute(
            `UPDATE usuario SET activo = ?, fecha_baja = ${activo ? 'NULL' : 'NOW()'} WHERE id_usuario = ?`,
            [activo, idUsuario]
        );
    }
};

module.exports = usuarioDAO;
