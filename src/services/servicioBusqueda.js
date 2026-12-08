const path = require('path');
const reclamoDAO = require('../dao/reclamoDAO');
const reclamanteDAO = require('../dao/reclamanteDAO');
const areaResolutoraDAO = require('../dao/areaResolutoraDAO');
const evidenciaDAO = require('../dao/evidenciaDAO');
const historialReclamoDAO = require('../dao/historialReclamoDAO');
const respuestaDAO = require('../dao/respuestaDAO');
const Reclamo = require('../models/Reclamo');
const { ROLES } = require('../models/Rol');
const ErrorNegocio = require('./ErrorNegocio');

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const FORMATO_CODIGO = /^[A-Z0-9-]{1,20}$/;
const RAIZ_PROYECTO = path.join(__dirname, '..', '..');

function validarFiltros(entrada) {
    const filtros = {};
    const codigo = typeof entrada.codigo === 'string' ? entrada.codigo.trim().toUpperCase() : '';
    if (codigo) {
        if (!FORMATO_CODIGO.test(codigo)) {
            throw new ErrorNegocio('El código de seguimiento tiene caracteres no válidos');
        }
        filtros.codigo = codigo;
    }
    if (entrada.estado) {
        if (!Reclamo.ESTADOS[entrada.estado]) {
            throw new ErrorNegocio('El estado indicado no es válido');
        }
        filtros.estado = entrada.estado;
    }
    if (entrada.idCategoria) {
        const idCategoria = Number(entrada.idCategoria);
        if (!Number.isInteger(idCategoria) || idCategoria < 1) {
            throw new ErrorNegocio('La categoría indicada no es válida');
        }
        filtros.idCategoria = idCategoria;
    }
    if (entrada.idArea) {
        const idArea = Number(entrada.idArea);
        if (!Number.isInteger(idArea) || idArea < 1) {
            throw new ErrorNegocio('El área indicada no es válida');
        }
        filtros.idArea = idArea;
    }
    for (const campo of ['fechaDesde', 'fechaHasta']) {
        if (entrada[campo]) {
            if (!FORMATO_FECHA.test(entrada[campo])) {
                throw new ErrorNegocio('Las fechas deben tener el formato AAAA-MM-DD');
            }
            filtros[campo] = entrada[campo];
        }
    }
    if (filtros.fechaDesde && filtros.fechaHasta && filtros.fechaDesde > filtros.fechaHasta) {
        throw new ErrorNegocio('La fecha inicial no puede ser posterior a la fecha final');
    }
    return filtros;
}

// Alcance por rol: Triaje solo EN_REVISION; Resolutor su área; Supervisor y Administrador todo
function aplicarAlcance(filtros, usuario) {
    switch (usuario.rol) {
        case ROLES.TRIAJE:
            return { ...filtros, estado: Reclamo.ESTADOS.EN_REVISION };
        case ROLES.RESOLUTOR:
            if (!usuario.idArea) {
                throw new ErrorNegocio('Su usuario no tiene un área resolutora asignada', 403);
            }
            return { ...filtros, idArea: usuario.idArea };
        case ROLES.SUPERVISOR:
        case ROLES.ADMINISTRADOR:
            return filtros;
        default:
            throw new ErrorNegocio('No tiene permiso para consultar reclamos', 403);
    }
}

function puedeVer(reclamo, usuario) {
    switch (usuario.rol) {
        case ROLES.TRIAJE:
            return reclamo.estado === Reclamo.ESTADOS.EN_REVISION;
        case ROLES.RESOLUTOR:
            return Boolean(usuario.idArea) && reclamo.idArea === usuario.idArea;
        case ROLES.SUPERVISOR:
        case ROLES.ADMINISTRADOR:
            return true;
        default:
            return false;
    }
}

async function obtenerReclamoVisible(idReclamo, usuario) {
    const reclamo = await reclamoDAO.obtenerDetalle(idReclamo);
    // Mismo mensaje si no existe o no está en su alcance
    if (!reclamo || !puedeVer(reclamo, usuario)) {
        throw new ErrorNegocio('Reclamo no encontrado', 404);
    }
    return reclamo;
}

const servicioBusqueda = {
    async listarAreas() {
        return areaResolutoraDAO.listarActivas();
    },

    async buscar(entrada, usuario) {
        const filtros = aplicarAlcance(validarFiltros(entrada), usuario);
        return reclamoDAO.buscarConFiltros(filtros);
    },

    async obtenerExpediente(idReclamo, usuario) {
        const reclamo = await obtenerReclamoVisible(idReclamo, usuario);
        const [reclamante, evidencias, historial, respuestas] = await Promise.all([
            reclamanteDAO.buscarPorReclamo(idReclamo),
            evidenciaDAO.listarPorReclamo(idReclamo),
            historialReclamoDAO.listarPorReclamo(idReclamo),
            respuestaDAO.listarPorReclamo(idReclamo)
        ]);
        return { reclamo, reclamante, evidencias, historial, respuestas };
    },

    // Devuelve la ruta absoluta y el nombre original de una evidencia visible para el usuario
    async obtenerArchivoEvidencia(idEvidencia, usuario) {
        const evidencia = await evidenciaDAO.buscarPorId(idEvidencia);
        if (!evidencia) {
            throw new ErrorNegocio('Evidencia no encontrada', 404);
        }
        await obtenerReclamoVisible(evidencia.idReclamo, usuario);
        return {
            rutaAbsoluta: path.join(RAIZ_PROYECTO, 'almacen_evidencias', path.basename(evidencia.rutaArchivo)),
            nombreOriginal: evidencia.nombreOriginal
        };
    }
};

module.exports = servicioBusqueda;
