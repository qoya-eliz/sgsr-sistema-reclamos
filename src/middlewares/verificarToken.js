require('dotenv').config();
const jwt = require('jsonwebtoken');
const usuarioDAO = require('../dao/usuarioDAO');
const ErrorNegocio = require('../services/ErrorNegocio');

// Exige un JWT válido en Authorization: Bearer <token> y deja los datos en req.usuario
async function verificarToken(req, res, next) {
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

    // Una cuenta desactivada pierde la sesión de inmediato
    const usuario = await usuarioDAO.buscarPorId(req.usuario.idUsuario);
    if (!usuario || !usuario.activo) {
        throw new ErrorNegocio('Su cuenta está inactiva. Comuníquese con el Administrador', 401);
    }
    next();
}

module.exports = verificarToken;
