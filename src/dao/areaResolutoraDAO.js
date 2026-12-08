const { obtenerEjecutor } = require('../config/conexionBD');

const areaResolutoraDAO = {
    async listarActivas(conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            'SELECT id_area AS idArea, nombre FROM area_resolutora WHERE activo = TRUE ORDER BY nombre'
        );
        return filas;
    },

    async buscarPorNombre(nombre, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            'SELECT id_area AS idArea, nombre, activo FROM area_resolutora WHERE nombre = ?',
            [nombre]
        );
        return filas[0] || null;
    }
};

module.exports = areaResolutoraDAO;
