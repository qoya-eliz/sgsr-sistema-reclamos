const { obtenerEjecutor } = require('../config/conexionBD');

const rolDAO = {
    async listar(conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            'SELECT id_rol AS idRol, nombre FROM rol ORDER BY id_rol'
        );
        return filas;
    },

    async buscarPorId(idRol, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            'SELECT id_rol AS idRol, nombre FROM rol WHERE id_rol = ?',
            [idRol]
        );
        return filas[0] || null;
    },

    async buscarPorNombre(nombre, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            'SELECT id_rol AS idRol, nombre FROM rol WHERE nombre = ?',
            [nombre]
        );
        return filas[0] || null;
    }
};

module.exports = rolDAO;
