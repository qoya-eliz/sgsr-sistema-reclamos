// DATOS FICTICIOS DE PRUEBA: carga sql/datos_prueba_completos.sql y crea las evidencias
// Requiere una base recién creada con sql/esquema.sql
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { escribirArchivo } = require('./archivosPrueba');
const { DESFASE_MYSQL } = require('../config/conexionBD');

const RUTA_SQL = path.join(__dirname, '..', '..', 'sql', 'datos_prueba_completos.sql');
const PREFIJO_RUTA = 'almacen_evidencias/';

async function poblar() {
    // Conexión propia que permite varias sentencias
    const conexion = await mysql.createConnection({
        host: process.env.BD_HOST || 'localhost',
        port: Number(process.env.BD_PUERTO) || 3306,
        user: process.env.BD_USUARIO,
        password: process.env.BD_CLAVE,
        database: process.env.BD_NOMBRE || 'sgsr_reclamos',
        charset: 'utf8mb4',
        multipleStatements: true
    });

    try {
        // Fechas relativas en hora de Perú
        await conexion.query(`SET time_zone = '${DESFASE_MYSQL}'`);

        // Evita duplicar datos en una base ya poblada
        const [[{ total }]] = await conexion.query('SELECT COUNT(*) AS total FROM usuario');
        if (total > 0) {
            throw new Error('La base ya tiene usuarios. Vuelva a crearla con sql/esquema.sql antes de poblarla.');
        }

        await conexion.beginTransaction();
        await conexion.query(fs.readFileSync(RUTA_SQL, 'utf8'));
        await conexion.commit();

        // Crea los archivos que registró el script
        const [evidencias] = await conexion.query('SELECT ruta_archivo AS ruta, tipo_archivo AS tipo FROM evidencia');
        evidencias.forEach((evidencia) => escribirArchivo(evidencia.ruta.replace(PREFIJO_RUTA, ''), evidencia.tipo));

        const [estados] = await conexion.query('SELECT estado, COUNT(*) AS cantidad FROM reclamo GROUP BY estado');
        console.log('Datos de prueba cargados.');
        console.log(`Evidencias creadas en almacen_evidencias/: ${evidencias.length}`);
        console.table(estados);
    } catch (error) {
        await conexion.rollback().catch(() => {});
        throw error;
    } finally {
        await conexion.end();
    }
}

poblar().catch((error) => {
    console.error(`No se pudo poblar la base: ${error.message}`);
    process.exit(1);
});
