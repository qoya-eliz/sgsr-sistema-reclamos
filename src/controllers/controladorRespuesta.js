const servicioRespuesta = require('../services/servicioRespuesta');

const controladorRespuesta = {
    async registrar(req, res) {
        const resultado = await servicioRespuesta.registrar(Number(req.params.id), req.body || {}, req.usuario);
        res.status(201).json(resultado);
    }
};

module.exports = controladorRespuesta;
