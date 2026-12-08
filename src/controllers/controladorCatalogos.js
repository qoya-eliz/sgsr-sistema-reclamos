const servicioReclamo = require('../services/servicioReclamo');

const controladorCatalogos = {
    async listarCategorias(req, res) {
        res.json(await servicioReclamo.listarCategorias());
    }
};

module.exports = controladorCatalogos;
