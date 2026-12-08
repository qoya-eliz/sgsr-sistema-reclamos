const servicioBusqueda = require('../services/servicioBusqueda');

// CU05: bandeja con filtros y expediente de un reclamo
const controladorBandeja = {
    async listarAreas(req, res) {
        res.json(await servicioBusqueda.listarAreas());
    },

    async listar(req, res) {
        res.json(await servicioBusqueda.buscar(req.query, req.usuario));
    },

    async obtenerExpediente(req, res) {
        res.json(await servicioBusqueda.obtenerExpediente(Number(req.params.id), req.usuario));
    },

    async descargarEvidencia(req, res) {
        const { rutaAbsoluta, nombreOriginal } = await servicioBusqueda.obtenerArchivoEvidencia(
            Number(req.params.id),
            req.usuario
        );
        res.download(rutaAbsoluta, nombreOriginal, (error) => {
            if (error && !res.headersSent) {
                res.status(404).json({ mensaje: 'El archivo no está disponible' });
            }
        });
    }
};

module.exports = controladorBandeja;
