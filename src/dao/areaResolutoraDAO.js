const { obtenerEjecutor } = require('../config/conexionBD');

const areaResolutoraDAO = {
    async listarActivas(conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            'SELECT id_area AS idArea, nombre FROM area_resolutora WHERE activo = TRUE ORDER BY nombre'
        );
        return filas;
    },

    async buscarActivaPorId(idArea, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            'SELECT id_area AS idArea, nombre FROM area_resolutora WHERE id_area = ? AND activo = TRUE',
            [idArea]
        );
        return filas[0] || null;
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
