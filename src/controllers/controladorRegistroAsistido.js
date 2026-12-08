const servicioReclamo = require('../services/servicioReclamo');

// CU01 asistido: el Asesor de Atención registra con sesión, canal PRESENCIAL
const controladorRegistroAsistido = {
    async registrar(req, res) {
        const resultado = await servicioReclamo.registrar(req.body || {}, req.files || [], req.usuario);
        res.status(201).json(resultado);
    }
};

module.exports = controladorRegistroAsistido;
