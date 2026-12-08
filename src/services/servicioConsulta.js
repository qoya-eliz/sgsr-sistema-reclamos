const reclamoDAO = require('../dao/reclamoDAO');
const historialReclamoDAO = require('../dao/historialReclamoDAO');
const respuestaDAO = require('../dao/respuestaDAO');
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
    async consultar({ codigo, documento }) {
        const codigoLimpio = typeof codigo === 'string' ? codigo.trim().toUpperCase() : '';
        const documentoLimpio = typeof documento === 'string' ? documento.trim().toUpperCase() : '';
        if (!codigoLimpio || !documentoLimpio) {
            throw new ErrorNegocio('Ingrese el código de seguimiento y el número de documento');
        }

        const reclamo = await reclamoDAO.buscarPorCodigoConReclamante(codigoLimpio);
        if (!reclamo || reclamo.numeroDocumento.toUpperCase() !== documentoLimpio) {
            throw new ErrorNegocio(MENSAJE_NO_ENCONTRADO, 404);
        }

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
            respuesta: null
        };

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
    }
};

module.exports = servicioConsulta;
