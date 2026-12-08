const servicioUsuario = require('../services/servicioUsuario');

// CU12: administración de usuarios y roles
const controladorUsuario = {
    async listar(req, res) {
        res.json(await servicioUsuario.listar());
    },

    async listarRoles(req, res) {
        res.json(await servicioUsuario.listarRoles());
    },

    async crear(req, res) {
        res.status(201).json(await servicioUsuario.crear(req.body || {}));
    },

    async modificar(req, res) {
        res.json(await servicioUsuario.modificar(Number(req.params.id), req.body || {}, req.usuario));
    },

    async desactivar(req, res) {
        res.json(await servicioUsuario.desactivar(Number(req.params.id), req.usuario));
    },

    async reactivar(req, res) {
        res.json(await servicioUsuario.reactivar(Number(req.params.id)));
    }
};

module.exports = controladorUsuario;
