require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.BD_HOST || 'localhost',
    port: Number(process.env.BD_PUERTO) || 3306,
    user: process.env.BD_USUARIO,
    password: process.env.BD_CLAVE,
    database: process.env.BD_NOMBRE || 'sgsr_reclamos',
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    // Fechas como texto 'AAAA-MM-DD HH:MM:SS' para evitar desfases de zona horaria
    dateStrings: true
});

// Si el DAO recibe una conexión (transacción) la usa; si no, usa el pool
function obtenerEjecutor(conexion) {
    return conexion || pool;
}

// Ejecuta la función dentro de una transacción: commit si termina bien, rollback si falla
async function ejecutarTransaccion(funcion) {
    const conexion = await pool.getConnection();
    try {
        await conexion.beginTransaction();
        const resultado = await funcion(conexion);
        await conexion.commit();
        return resultado;
    } catch (error) {
        await conexion.rollback();
        throw error;
    } finally {
        conexion.release();
    }
}

module.exports = { pool, obtenerEjecutor, ejecutarTransaccion };
