const servicioAtencion = require('../services/servicioAtencion');

const controladorAtencion = {
    async tomarReclamo(req, res) {
        res.json(await servicioAtencion.tomarReclamo(Number(req.params.id), req.usuario));
    }
};

module.exports = controladorAtencion;
