// Error esperado por reglas de negocio; manejarErrores.js lo convierte en { mensaje }
class ErrorNegocio extends Error {
    constructor(mensaje, codigoHttp = 400) {
        super(mensaje);
        this.name = 'ErrorNegocio';
        this.codigoHttp = codigoHttp;
    }
}

module.exports = ErrorNegocio;
