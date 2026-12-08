const ErrorNegocio = require('../services/ErrorNegocio');

const TIPOS_DOCUMENTO = ['DNI', 'CE', 'PASAPORTE', 'RUC'];

// Formato del número según el tipo de documento (solo validación de formato, sin servicios externos)
const FORMATO_DOCUMENTO = {
    DNI: /^\d{8}$/,
    CE: /^[A-Z0-9]{9,12}$/,
    PASAPORTE: /^[A-Z0-9]{6,12}$/,
    RUC: /^\d{11}$/
};

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMATO_TELEFONO = /^[0-9+\-\s()]{6,20}$/;

function texto(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

class Reclamante {
    // Valida y normaliza los datos del reclamante; la misma validación se hace en el navegador
    static validar(datos) {
        const tipoDocumento = texto(datos.tipoDocumento).toUpperCase();
        if (!TIPOS_DOCUMENTO.includes(tipoDocumento)) {
            throw new ErrorNegocio('Seleccione un tipo de documento válido');
        }
        const numeroDocumento = texto(datos.numeroDocumento).toUpperCase();
        if (!FORMATO_DOCUMENTO[tipoDocumento].test(numeroDocumento)) {
            throw new ErrorNegocio(`El número de documento no tiene el formato de un ${tipoDocumento}`);
        }
        const nombresRazonSocial = texto(datos.nombresRazonSocial);
        if (!nombresRazonSocial || nombresRazonSocial.length > 150) {
            throw new ErrorNegocio('Ingrese los nombres o la razón social (máximo 150 caracteres)');
        }
        const apellidos = texto(datos.apellidos);
        if (apellidos.length > 100) {
            throw new ErrorNegocio('Los apellidos no pueden superar 100 caracteres');
        }
        const correo = texto(datos.correo);
        if (correo && (correo.length > 120 || !FORMATO_CORREO.test(correo))) {
            throw new ErrorNegocio('Ingrese un correo electrónico válido');
        }
        const telefono = texto(datos.telefono);
        if (telefono && !FORMATO_TELEFONO.test(telefono)) {
            throw new ErrorNegocio('Ingrese un número de teléfono válido');
        }
        return {
            tipoDocumento,
            numeroDocumento,
            nombresRazonSocial,
            apellidos: apellidos || null,
            telefono: telefono || null,
            correo: correo || null
        };
    }
}

Reclamante.TIPOS_DOCUMENTO = TIPOS_DOCUMENTO;

module.exports = Reclamante;
