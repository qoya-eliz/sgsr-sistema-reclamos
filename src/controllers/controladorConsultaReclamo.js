const servicioConsulta = require('../services/servicioConsulta');

const controladorConsultaReclamo = {
    async consultar(req, res) {
        res.json(await servicioConsulta.consultar(req.body || {}));
    }
};

module.exports = controladorConsultaReclamo;
