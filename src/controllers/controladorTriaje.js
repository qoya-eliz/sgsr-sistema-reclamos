const servicioTriaje = require('../services/servicioTriaje');

// CU06: derivación de reclamos desde triaje
const controladorTriaje = {
    async derivar(req, res) {
        res.json(await servicioTriaje.derivar(Number(req.params.id), req.body, req.usuario));
    }
};

module.exports = controladorTriaje;
