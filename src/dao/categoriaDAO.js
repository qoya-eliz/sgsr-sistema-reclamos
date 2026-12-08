const { obtenerEjecutor } = require('../config/conexionBD');

const COLUMNAS = `id_categoria AS idCategoria, id_area AS idArea, nombre, descripcion,
    requiere_triaje AS requiereTriaje, activo`;

const categoriaDAO = {
    async listarActivas(conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT ${COLUMNAS} FROM categoria WHERE activo = TRUE ORDER BY requiere_triaje, nombre`
        );
        return filas;
    },

    async buscarPorId(idCategoria, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT ${COLUMNAS} FROM categoria WHERE id_categoria = ?`,
            [idCategoria]
        );
        return filas[0] || null;
    }
};

module.exports = categoriaDAO;
