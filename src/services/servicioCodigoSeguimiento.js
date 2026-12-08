const crypto = require('crypto');

const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const LONGITUD_SUFIJO = 6;

// Formato RCL-AAAAMMDD-XXXXXX; el reintento ante colisión lo hace servicioReclamo
function generar(fecha = new Date()) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    let sufijo = '';
    for (let i = 0; i < LONGITUD_SUFIJO; i++) {
        sufijo += ALFABETO[crypto.randomInt(ALFABETO.length)];
    }
    return `RCL-${anio}${mes}${dia}-${sufijo}`;
}

module.exports = { generar };
