require('dotenv').config();
const jwt = require('jsonwebtoken');
const ErrorNegocio = require('../services/ErrorNegocio');

// Exige un JWT válido en Authorization: Bearer <token> y deja los datos en req.usuario
function verificarToken(req, res, next) {
    const cabecera = req.headers.authorization || '';
    const [tipo, token] = cabecera.split(' ');
    if (tipo !== 'Bearer' || !token) {
        throw new ErrorNegocio('Debe iniciar sesión', 401);
    }
    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRETO);
    } catch (error) {
        throw new ErrorNegocio('Su sesión no es válida o ha expirado', 401);
    }
    next();
}

module.exports = verificarToken;
