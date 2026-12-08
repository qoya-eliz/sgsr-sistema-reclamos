const multer = require('multer');
const ErrorNegocio = require('../services/ErrorNegocio');

const MENSAJES_SUBIDA = {
    LIMIT_FILE_SIZE: 'Cada archivo debe pesar como máximo 5 MB',
    LIMIT_FILE_COUNT: 'Puede adjuntar como máximo 5 archivos',
    LIMIT_UNEXPECTED_FILE: 'Los archivos deben enviarse en el campo de evidencias'
};

function rutaNoEncontrada(req, res) {
    res.status(404).json({ mensaje: 'Recurso no encontrado' });
}

// Responde siempre { mensaje } sin exponer detalles internos
function manejarErrores(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }
    if (error instanceof ErrorNegocio) {
        return res.status(error.codigoHttp).json({ mensaje: error.message });
    }
    if (error instanceof multer.MulterError) {
        return res.status(400).json({ mensaje: MENSAJES_SUBIDA[error.code] || 'No se pudo procesar el archivo' });
    }
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ mensaje: 'La solicitud no tiene un formato válido' });
    }
    console.error(error);
    res.status(500).json({ mensaje: 'Ocurrió un error interno. Intente nuevamente más tarde.' });
}

module.exports = { manejarErrores, rutaNoEncontrada };
