const express = require('express');
const verificarToken = require('../middlewares/verificarToken');
const autorizarRol = require('../middlewares/autorizarRol');
const { subirEvidencias } = require('../middlewares/subidaEvidencias');
const { ROLES } = require('../models/Rol');
const controladorCatalogos = require('../controllers/controladorCatalogos');
const controladorRegistroAsistido = require('../controllers/controladorRegistroAsistido');
const controladorBandeja = require('../controllers/controladorBandeja');
const controladorAtencion = require('../controllers/controladorAtencion');
const controladorRespuesta = require('../controllers/controladorRespuesta');
const controladorVisado = require('../controllers/controladorVisado');

const router = express.Router();

const ROLES_CONSULTA = [ROLES.TRIAJE, ROLES.RESOLUTOR, ROLES.SUPERVISOR, ROLES.ADMINISTRADOR];

// Todas las rutas internas exigen sesión
router.use(verificarToken);

router.get('/categorias', controladorCatalogos.listarCategorias);

router.get('/areas', autorizarRol(...ROLES_CONSULTA), controladorBandeja.listarAreas);

// CU01 asistido
router.post('/reclamos', autorizarRol(ROLES.ASESOR), subirEvidencias, controladorRegistroAsistido.registrar);

// CU05
router.get('/reclamos', autorizarRol(...ROLES_CONSULTA), controladorBandeja.listar);
router.get('/reclamos/:id', autorizarRol(...ROLES_CONSULTA), controladorBandeja.obtenerExpediente);
router.get('/evidencias/:id/archivo', autorizarRol(...ROLES_CONSULTA), controladorBandeja.descargarEvidencia);

// CU07, CU09 y CU10
router.post('/reclamos/:id/atencion', autorizarRol(ROLES.RESOLUTOR), controladorAtencion.tomarReclamo);
router.post('/reclamos/:id/respuestas', autorizarRol(ROLES.RESOLUTOR), controladorRespuesta.registrar);
router.post('/reclamos/:id/visado/aprobar', autorizarRol(ROLES.SUPERVISOR), controladorVisado.aprobar);
router.post('/reclamos/:id/visado/devolver', autorizarRol(ROLES.SUPERVISOR), controladorVisado.devolver);

module.exports = router;
