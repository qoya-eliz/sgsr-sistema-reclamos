require('dotenv').config();
const app = require('./app');
const { pool } = require('./config/conexionBD');

const puerto = Number(process.env.PUERTO) || 3000;

async function iniciar() {
    try {
        await pool.query('SELECT 1');
    } catch (error) {
        console.error('No se pudo conectar a MySQL:', error.message);
        process.exit(1);
    }
    app.listen(puerto, () => {
        console.log(`Servidor SGSR en http://localhost:${puerto}`);
    });
}

iniciar();
