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
    },

    // CU13: todas, con el área y el uso
    async listarTodas(conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT c.id_categoria AS idCategoria, c.id_area AS idArea, c.nombre, c.descripcion,
                    c.requiere_triaje AS requiereTriaje, c.activo, a.nombre AS area,
                    (SELECT COUNT(*) FROM reclamo r WHERE r.id_categoria = c.id_categoria) AS reclamos
             FROM categoria c
             LEFT JOIN area_resolutora a ON a.id_area = c.id_area
             ORDER BY c.activo DESC, c.nombre`
        );
        return filas;
    },

    async buscarPorNombre(nombre, conexion) {
        const [filas] = await obtenerEjecutor(conexion).execute(
            `SELECT ${COLUMNAS} FROM categoria WHERE nombre = ?`,
            [nombre]
        );
        return filas[0] || null;
    },

    async insertar(datos, conexion) {
        const [resultado] = await obtenerEjecutor(conexion).execute(
            'INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje) VALUES (?, ?, ?, ?)',
            [datos.idArea, datos.nombre, datos.descripcion, datos.requiereTriaje]
        );
        return resultado.insertId;
    },

    async actualizar(idCategoria, datos, conexion) {
        await obtenerEjecutor(conexion).execute(
            'UPDATE categoria SET id_area = ?, nombre = ?, descripcion = ?, requiere_triaje = ? WHERE id_categoria = ?',
            [datos.idArea, datos.nombre, datos.descripcion, datos.requiereTriaje, idCategoria]
        );
    },

    // Eliminación lógica: los reclamos se conservan
    async cambiarActivo(idCategoria, activo, conexion) {
        await obtenerEjecutor(conexion).execute(
            'UPDATE categoria SET activo = ? WHERE id_categoria = ?',
            [activo, idCategoria]
        );
    }
};

module.exports = categoriaDAO;
