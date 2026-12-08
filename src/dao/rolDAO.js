const { obtenerEjecutor } = require('../config/conexionBD');

const rolDAO = {
    async buscarPorNombre(nombre, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            'SELECT id_rol AS idRol, nombre FROM rol WHERE nombre = ?',
            [nombre]
        );
        return filas[0] || null;
    }
};

module.exports = rolDAO;
