const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const ErrorNegocio = require('../services/ErrorNegocio');

const TAMANO_MAXIMO_BYTES = 5 * 1024 * 1024;
const MAXIMO_ARCHIVOS = 5;
const CARPETA_EVIDENCIAS = path.join(__dirname, '..', '..', 'almacen_evidencias');

const TIPOS_PERMITIDOS = {
    'application/pdf': ['.pdf'],
    'image/jpeg': ['.jpg', '.jpeg']
};

const almacenamiento = multer.diskStorage({
    destination: CARPETA_EVIDENCIAS,
    filename: (req, archivo, callback) => {
        const extension = archivo.mimetype === 'application/pdf' ? '.pdf' : '.jpg';
        const nombreUnico = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${extension}`;
        callback(null, nombreUnico);
    }
});

function filtrarArchivo(req, archivo, callback) {
    const extension = path.extname(archivo.originalname).toLowerCase();
    const extensiones = TIPOS_PERMITIDOS[archivo.mimetype];
    if (!extensiones || !extensiones.includes(extension)) {
        return callback(new ErrorNegocio('Solo se permiten archivos PDF o JPG'));
    }
    callback(null, true);
}

const subida = multer({
    storage: almacenamiento,
    fileFilter: filtrarArchivo,
    limits: { fileSize: TAMANO_MAXIMO_BYTES, files: MAXIMO_ARCHIVOS }
});

// Campo del formulario: "evidencias"
const subirEvidencias = subida.array('evidencias', MAXIMO_ARCHIVOS);

module.exports = { subirEvidencias, TAMANO_MAXIMO_BYTES };
