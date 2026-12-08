const servicioConsulta = require('../services/servicioConsulta');
const servicioSubsanacion = require('../services/servicioSubsanacion');

const controladorConsultaReclamo = {
    async consultar(req, res) {
        res.json(await servicioConsulta.consultar(req.body || {}));
    },

    // RF09: descarga del PDF de la respuesta visada
    async descargarRespuesta(req, res) {
        const { archivo, nombre } = await servicioConsulta.generarRespuestaPdf(req.body || {});
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
        res.send(archivo);
    },

    // CU03: subsanación desde el portal
    async subsanar(req, res) {
        res.json(await servicioSubsanacion.subsanar(req.body || {}, req.files || []));
    }
};

module.exports = controladorConsultaReclamo;
