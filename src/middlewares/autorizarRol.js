const ErrorNegocio = require('../services/ErrorNegocio');

// Permite el paso solo a los roles indicados (códigos de models/Rol.js)
function autorizarRol(...rolesPermitidos) {
    return (req, res, next) => {
        if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
            throw new ErrorNegocio('No tiene permiso para realizar esta acción', 403);
        }
        next();
    };
}

module.exports = autorizarRol;
