const ErrorNegocio = require('../services/ErrorNegocio');

const RESULTADOS_DICTAMEN = ['ATENDIDO', 'APROBADO_PARCIALMENTE', 'RECHAZADO'];
const LONGITUD_MAXIMA_TEXTO = 5000;
const LONGITUD_MAXIMA_OBSERVACIONES = 1000;

function texto(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

class Respuesta {
    // Valida los datos que registra el Analista Resolutor (CU09)
    static validar(datos) {
        const resultadoDictamen = texto(datos.resultadoDictamen).toUpperCase();
        if (!RESULTADOS_DICTAMEN.includes(resultadoDictamen)) {
            throw new ErrorNegocio('Seleccione el resultado del dictamen');
        }
        const fundamentacion = texto(datos.fundamentacion);
        if (!fundamentacion) {
            throw new ErrorNegocio('Ingrese la fundamentación de la respuesta');
        }
        const accionesCorrectivas = texto(datos.accionesCorrectivas);
        if (fundamentacion.length > LONGITUD_MAXIMA_TEXTO || accionesCorrectivas.length > LONGITUD_MAXIMA_TEXTO) {
            throw new ErrorNegocio(`Cada campo admite como máximo ${LONGITUD_MAXIMA_TEXTO} caracteres`);
        }
        return { resultadoDictamen, fundamentacion, accionesCorrectivas: accionesCorrectivas || null };
    }

    // Las observaciones son obligatorias al devolver la respuesta (CU10)
    static validarObservaciones(observaciones) {
        const limpias = texto(observaciones);
        if (!limpias) {
            throw new ErrorNegocio('Las observaciones son obligatorias para devolver la respuesta');
        }
        if (limpias.length > LONGITUD_MAXIMA_OBSERVACIONES) {
            throw new ErrorNegocio(`Las observaciones admiten como máximo ${LONGITUD_MAXIMA_OBSERVACIONES} caracteres`);
        }
        return limpias;
    }
}

Respuesta.RESULTADOS_DICTAMEN = RESULTADOS_DICTAMEN;

module.exports = Respuesta;
