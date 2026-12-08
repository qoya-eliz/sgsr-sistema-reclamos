const reclamoDAO = require('../dao/reclamoDAO');
const historialReclamoDAO = require('../dao/historialReclamoDAO');
const respuestaDAO = require('../dao/respuestaDAO');
const solicitudSubsanacionDAO = require('../dao/solicitudSubsanacionDAO');
const servicioDocumentoRespuesta = require('./servicioDocumentoRespuesta');
const ErrorNegocio = require('./ErrorNegocio');

// Mensaje único: no revela si falló el código o el documento
const MENSAJE_NO_ENCONTRADO = 'No encontramos un reclamo con los datos ingresados. Verifica el código y el documento.';

// Títulos de la línea de tiempo visibles para el cliente
const TITULO_ESTADO = {
    REGISTRADO: 'Reclamo registrado',
    EN_REVISION: 'En revisión',
    ASIGNADO: 'Derivado al área responsable',
    EN_ATENCION: 'En atención',
    EN_OBSERVACION: 'Información adicional requerida',
    RESPONDIDO: 'Respuesta en validación',
    CERRADO: 'Reclamo cerrado'
};

const servicioConsulta = {
    // Valida código y documento; también lo usa CU03
    async validarAcceso({ codigo, documento }) {
        const codigoLimpio = typeof codigo === 'string' ? codigo.trim().toUpperCase() : '';
        const documentoLimpio = typeof documento === 'string' ? documento.trim().toUpperCase() : '';
        if (!codigoLimpio || !documentoLimpio) {
            throw new ErrorNegocio('Ingrese el código de seguimiento y el número de documento');
        }

        const reclamo = await reclamoDAO.buscarPorCodigoConReclamante(codigoLimpio);
        if (!reclamo || reclamo.numeroDocumento.toUpperCase() !== documentoLimpio) {
            throw new ErrorNegocio(MENSAJE_NO_ENCONTRADO, 404);
        }
        return reclamo;
    },

    async consultar(datos) {
        const reclamo = await this.validarAcceso(datos);

        // Solo los eventos que cambian de estado, sin personal ni detalles internos
        const historial = await historialReclamoDAO.listarPorReclamo(reclamo.idReclamo);
        const lineaTiempo = historial
            .filter((evento) => evento.estadoNuevo)
            .map((evento) => ({
                fecha: evento.fechaHora,
                estado: evento.estadoNuevo,
                titulo: TITULO_ESTADO[evento.estadoNuevo]
            }));

        const resultado = {
            codigoSeguimiento: reclamo.codigoSeguimiento,
            estado: reclamo.estado,
            categoria: reclamo.categoria,
            productoServicio: reclamo.productoServicio,
            fechaRegistro: reclamo.fechaRegistro,
            fechaVencimiento: reclamo.fechaVencimiento,
            fechaCierre: reclamo.fechaCierre,
            lineaTiempo,
            respuesta: null,
            subsanacion: null
        };

        // CU03: el cliente ve lo que se le solicitó
        if (reclamo.estado === 'EN_OBSERVACION') {
            const solicitud = await solicitudSubsanacionDAO.buscarPendientePorReclamo(reclamo.idReclamo);
            if (solicitud) {
                resultado.subsanacion = {
                    detalleRequerido: solicitud.detalleRequerido,
                    fechaSolicitud: solicitud.fechaSolicitud
                };
            }
        }

        if (reclamo.estado === 'CERRADO') {
            const respuesta = await respuestaDAO.buscarAprobadaPorReclamo(reclamo.idReclamo);
            if (respuesta) {
                resultado.respuesta = {
                    resultadoDictamen: respuesta.resultadoDictamen,
                    fundamentacion: respuesta.fundamentacion,
                    accionesCorrectivas: respuesta.accionesCorrectivas,
                    fechaPublicacion: respuesta.fechaPublicacion
                };
            }
        }
        return resultado;
    },

    // RF09: PDF de la respuesta, con la misma validación de acceso
    async generarRespuestaPdf(datos) {
        const reclamo = await this.validarAcceso(datos);
        const respuesta = reclamo.estado === 'CERRADO'
            ? await respuestaDAO.buscarAprobadaPorReclamo(reclamo.idReclamo)
            : null;
        if (!respuesta) {
            throw new ErrorNegocio('La respuesta de este reclamo todavía no está disponible', 409);
        }
        const archivo = await servicioDocumentoRespuesta.generar({
            codigoSeguimiento: reclamo.codigoSeguimiento,
            fechaRegistro: reclamo.fechaRegistro,
            fechaPublicacion: respuesta.fechaPublicacion,
            resultadoDictamen: respuesta.resultadoDictamen,
            fundamentacion: respuesta.fundamentacion,
            accionesCorrectivas: respuesta.accionesCorrectivas
        });
        return { archivo, nombre: `respuesta-${reclamo.codigoSeguimiento}.pdf` };
    }
};

module.exports = servicioConsulta;
