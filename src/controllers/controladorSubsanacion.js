const servicioSubsanacion = require('../services/servicioSubsanacion');

// CU08: solicitud de subsanación
const controladorSubsanacion = {
    async solicitar(req, res) {
        res.json(await servicioSubsanacion.solicitar(Number(req.params.id), req.body || {}, req.usuario));
    }
};

module.exports = controladorSubsanacion;
