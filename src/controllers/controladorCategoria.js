const servicioCategoria = require('../services/servicioCategoria');

// CU13: actualización de categorías de reclamo
const controladorCategoria = {
    async listar(req, res) {
        res.json(await servicioCategoria.listar());
    },

    async crear(req, res) {
        res.status(201).json(await servicioCategoria.crear(req.body || {}));
    },

    async modificar(req, res) {
        res.json(await servicioCategoria.modificar(Number(req.params.id), req.body || {}));
    },

    async desactivar(req, res) {
        res.json(await servicioCategoria.desactivar(Number(req.params.id)));
    },

    async reactivar(req, res) {
        res.json(await servicioCategoria.reactivar(Number(req.params.id)));
    }
};

module.exports = controladorCategoria;
