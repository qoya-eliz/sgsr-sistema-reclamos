const express = require('express');
const { subirEvidencias } = require('../middlewares/subidaEvidencias');
const controladorCatalogos = require('../controllers/controladorCatalogos');
const controladorRegistroReclamo = require('../controllers/controladorRegistroReclamo');
const controladorConsultaReclamo = require('../controllers/controladorConsultaReclamo');
const controladorInicioSesion = require('../controllers/controladorInicioSesion');

const router = express.Router();

router.get('/publico/categorias', controladorCatalogos.listarCategorias);
router.post('/publico/reclamos', subirEvidencias, controladorRegistroReclamo.registrar);
router.post('/publico/reclamos/consulta', controladorConsultaReclamo.consultar);
router.post('/publico/reclamos/respuesta-pdf', controladorConsultaReclamo.descargarRespuesta);
router.post('/publico/reclamos/subsanacion', subirEvidencias, controladorConsultaReclamo.subsanar);
router.post('/autenticacion/inicio-sesion', controladorInicioSesion.iniciarSesion);

module.exports = router;
