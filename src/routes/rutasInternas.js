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
const controladorTriaje = require('../controllers/controladorTriaje');
const controladorSubsanacion = require('../controllers/controladorSubsanacion');
const controladorReporte = require('../controllers/controladorReporte');
const controladorUsuario = require('../controllers/controladorUsuario');
const controladorCategoria = require('../controllers/controladorCategoria');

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

// CU06
router.post('/reclamos/:id/derivacion', autorizarRol(ROLES.TRIAJE), controladorTriaje.derivar);

// CU07, CU09 y CU10
router.post('/reclamos/:id/atencion', autorizarRol(ROLES.RESOLUTOR), controladorAtencion.tomarReclamo);
// CU08
router.post('/reclamos/:id/subsanacion', autorizarRol(ROLES.RESOLUTOR), controladorSubsanacion.solicitar);
router.post('/reclamos/:id/respuestas', autorizarRol(ROLES.RESOLUTOR), controladorRespuesta.registrar);
router.post('/reclamos/:id/visado/aprobar', autorizarRol(ROLES.SUPERVISOR), controladorVisado.aprobar);
router.post('/reclamos/:id/visado/devolver', autorizarRol(ROLES.SUPERVISOR), controladorVisado.devolver);

// CU11
router.get('/reportes/:tipo', autorizarRol(ROLES.SUPERVISOR, ROLES.ADMINISTRADOR), controladorReporte.generar);

// CU12
const soloAdministrador = autorizarRol(ROLES.ADMINISTRADOR);
router.get('/roles', soloAdministrador, controladorUsuario.listarRoles);
router.get('/usuarios', soloAdministrador, controladorUsuario.listar);
router.post('/usuarios', soloAdministrador, controladorUsuario.crear);
router.put('/usuarios/:id', soloAdministrador, controladorUsuario.modificar);
router.post('/usuarios/:id/desactivar', soloAdministrador, controladorUsuario.desactivar);
router.post('/usuarios/:id/reactivar', soloAdministrador, controladorUsuario.reactivar);

// CU13
router.get('/categorias/administracion', soloAdministrador, controladorCategoria.listar);
router.post('/categorias', soloAdministrador, controladorCategoria.crear);
router.put('/categorias/:id', soloAdministrador, controladorCategoria.modificar);
router.post('/categorias/:id/desactivar', soloAdministrador, controladorCategoria.desactivar);
router.post('/categorias/:id/reactivar', soloAdministrador, controladorCategoria.reactivar);

module.exports = router;
