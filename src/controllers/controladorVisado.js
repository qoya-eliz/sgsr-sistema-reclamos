const servicioVisado = require('../services/servicioVisado');

const controladorVisado = {
    async aprobar(req, res) {
        res.json(await servicioVisado.aprobar(Number(req.params.id), req.usuario));
    },

    async devolver(req, res) {
        const { observaciones } = req.body || {};
        res.json(await servicioVisado.devolver(Number(req.params.id), observaciones, req.usuario));
    }
};

module.exports = controladorVisado;
