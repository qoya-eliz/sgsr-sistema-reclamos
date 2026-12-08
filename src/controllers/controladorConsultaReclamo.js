const servicioConsulta = require('../services/servicioConsulta');
const servicioSubsanacion = require('../services/servicioSubsanacion');

const controladorConsultaReclamo = {
    async consultar(req, res) {
        res.json(await servicioConsulta.consultar(req.body || {}));
    },

    // CU03: subsanación desde el portal
    async subsanar(req, res) {
        res.json(await servicioSubsanacion.subsanar(req.body || {}, req.files || []));
    }
};

module.exports = controladorConsultaReclamo;
