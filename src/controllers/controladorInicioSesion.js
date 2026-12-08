const servicioAutenticacion = require('../services/servicioAutenticacion');

const controladorInicioSesion = {
    async iniciarSesion(req, res) {
        res.json(await servicioAutenticacion.iniciarSesion(req.body || {}));
    }
};

module.exports = controladorInicioSesion;
