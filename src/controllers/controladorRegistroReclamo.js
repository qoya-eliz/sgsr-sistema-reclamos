const servicioReclamo = require('../services/servicioReclamo');

// CU01 desde el portal público: sin sesión, canal WEB
const controladorRegistroReclamo = {
    async registrar(req, res) {
        const resultado = await servicioReclamo.registrar(req.body || {}, req.files || [], null);
        res.status(201).json(resultado);
    }
};

module.exports = controladorRegistroReclamo;
