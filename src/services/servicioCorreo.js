require('dotenv').config();
const nodemailer = require('nodemailer');

const CORREO_NO_CONFIGURADO = 'Correo no configurado';

function smtpConfigurado() {
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_PUERTO && process.env.CORREO_REMITENTE);
}

function crearTransporte() {
    const puerto = Number(process.env.SMTP_PUERTO);
    const transporte = {
        host: process.env.SMTP_HOST,
        port: puerto,
        secure: puerto === 465
    };
    if (process.env.SMTP_USUARIO) {
        transporte.auth = { user: process.env.SMTP_USUARIO, pass: process.env.SMTP_CLAVE };
    }
    return nodemailer.createTransport(transporte);
}

// Modo prueba: todo va a CORREO_DESTINO_PRUEBA
function prepararDestino(para, asunto) {
    const destinoPrueba = (process.env.CORREO_DESTINO_PRUEBA || '').trim();
    if (!destinoPrueba) {
        return { destino: para, asuntoFinal: asunto, detalle: 'Correo enviado' };
    }
    return {
        destino: destinoPrueba,
        asuntoFinal: `[PRUEBA - destinatario original: ${para}] ${asunto}`,
        detalle: 'Correo enviado en modo prueba'
    };
}

// Nunca lanza error: el correo no debe impedir ninguna operación del sistema
async function enviar({ para, asunto, texto }) {
    if (!smtpConfigurado()) {
        return { enviado: false, detalle: CORREO_NO_CONFIGURADO };
    }
    const { destino, asuntoFinal, detalle } = prepararDestino(para, asunto);
    try {
        await crearTransporte().sendMail({
            from: process.env.CORREO_REMITENTE,
            to: destino,
            subject: asuntoFinal,
            text: texto
        });
        return { enviado: true, detalle };
    } catch (error) {
        console.error('Error al enviar correo:', error.message);
        return { enviado: false, detalle: 'No se pudo enviar el correo' };
    }
}

// Clasifica el resultado para el historial: enviado, fallido u omitido
function clasificarResultado(resultado) {
    if (resultado.enviado) {
        return 'enviado';
    }
    return resultado.detalle === CORREO_NO_CONFIGURADO ? 'omitido' : 'fallido';
}

module.exports = { CORREO_NO_CONFIGURADO, enviar, clasificarResultado };
