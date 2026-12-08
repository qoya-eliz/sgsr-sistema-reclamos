const fs = require('fs/promises');
const { ejecutarTransaccion } =require('../config/conexionBD');
const reclamoDAO = require('../dao/reclamoDAO');
const reclamanteDAO = require('../dao/reclamanteDAO');
const evidenciaDAO = require('../dao/evidenciaDAO');
const historialReclamoDAO = require('../dao/historialReclamoDAO');
const categoriaDAO = require('../dao/categoriaDAO');
const Reclamo = require('../models/Reclamo');
const Reclamante = require('../models/Reclamante');
const ErrorNegocio = require('./ErrorNegocio');
const servicioCodigoSeguimiento = require('./servicioCodigoSeguimiento');
const servicioPlazo = require('./servicioPlazo');
const servicioCorreo = require('./servicioCorreo');

const CANALES_INCIDENCIA = ['OFICINA', 'PAGINA_WEB', 'APLICACION', 'WHATSAPP', 'OTRO'];
const MAXIMO_INTENTOS_CODIGO = 5;
const LONGITUD_MAXIMA_DESCRIPCION = 4000;

function texto(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

function validarDetalle(datos) {
    const productoServicio = texto(datos.productoServicio);
    if (!productoServicio || productoServicio.length > 120) {
        throw new ErrorNegocio('Seleccione el producto o servicio');
    }
    const canalIncidencia = texto(datos.canalIncidencia).toUpperCase();
    if (!CANALES_INCIDENCIA.includes(canalIncidencia)) {
        throw new ErrorNegocio('Seleccione el canal donde ocurrió el problema');
    }
    const descripcion = texto(datos.descripcion);
    if (!descripcion || descripcion.length > LONGITUD_MAXIMA_DESCRIPCION) {
        throw new ErrorNegocio(
            `Describa el reclamo y la solución solicitada (máximo ${LONGITUD_MAXIMA_DESCRIPCION} caracteres)`
        );
    }
    return { productoServicio, canalIncidencia, descripcion };
}

async function eliminarArchivos(archivos) {
    await Promise.all(archivos.map((archivo) => fs.unlink(archivo.path).catch(() => {})));
}

// Inserta el reclamo reintentando el código si choca con la clave única
async function insertarConCodigoUnico(datos, conexion) {
    for (let intento = 1; intento <= MAXIMO_INTENTOS_CODIGO; intento++) {
        const codigoSeguimiento = servicioCodigoSeguimiento.generar();
        try {
            const idReclamo = await reclamoDAO.insertar({ ...datos, codigoSeguimiento }, conexion);
            return { idReclamo, codigoSeguimiento };
        } catch (error) {
            const choque = error.code === 'ER_DUP_ENTRY' && intento < MAXIMO_INTENTOS_CODIGO;
            if (!choque) {
                throw error;
            }
        }
    }
}

// Todo el registro ocurre en una sola transacción
async function registrarEnTransaccion(conexion, { reclamante, detalle, categoria, archivos, usuario }) {
    const canalIngreso = usuario ? 'PRESENCIAL' : 'WEB';
    const { idReclamo, codigoSeguimiento } = await insertarConCodigoUnico({
        idCategoria: categoria.idCategoria,
        idUsuarioRegistro: usuario ? usuario.idUsuario : null,
        canalIngreso,
        canalIncidencia: detalle.canalIncidencia,
        productoServicio: detalle.productoServicio,
        descripcion: detalle.descripcion,
        fechaVencimiento: servicioPlazo.calcularFechaVencimiento()
    }, conexion);

    const reclamo = new Reclamo({ idReclamo, estado: Reclamo.ESTADOS.REGISTRADO });

    await reclamanteDAO.insertar({ idReclamo, ...reclamante }, conexion);

    for (const archivo of archivos) {
        await evidenciaDAO.insertar({
            idReclamo,
            nombreOriginal: archivo.originalname.substring(0, 255),
            rutaArchivo: `almacen_evidencias/${archivo.filename}`,
            tipoArchivo: archivo.mimetype === 'application/pdf' ? 'PDF' : 'JPG',
            tamanoBytes: archivo.size
        }, conexion);
    }

    await historialReclamoDAO.insertar({
        idReclamo,
        tipoResponsable: usuario ? 'USUARIO' : 'CLIENTE',
        idUsuario: usuario ? usuario.idUsuario : null,
        accion: 'REGISTRO',
        estadoNuevo: reclamo.estado,
        detalle: `Canal de ingreso: ${canalIngreso}`
    }, conexion);

    // Derivación: triaje si la categoría lo requiere; si no, al área de la categoría
    const estadoAnterior = reclamo.estado;
    if (categoria.requiereTriaje) {
        reclamo.cambiarEstado(Reclamo.ESTADOS.EN_REVISION);
        await reclamoDAO.derivar(idReclamo, reclamo.estado, null, conexion);
    } else {
        reclamo.cambiarEstado(Reclamo.ESTADOS.ASIGNADO);
        await reclamoDAO.derivar(idReclamo, reclamo.estado, categoria.idArea, conexion);
    }
    await historialReclamoDAO.insertar({
        idReclamo,
        tipoResponsable: 'SISTEMA',
        accion: categoria.requiereTriaje ? 'ENVIO_A_TRIAJE' : 'DERIVACION_AUTOMATICA',
        estadoAnterior,
        estadoNuevo: reclamo.estado
    }, conexion);

    return { idReclamo, codigoSeguimiento, estado: reclamo.estado };
}

// Después del commit: el resultado del correo se anota en el historial y nunca falla el registro
async function enviarCodigoPorCorreo(idReclamo, codigoSeguimiento, correo) {
    let estado = 'omitido';
    let detalle = 'El reclamante no indicó correo';
    if (correo) {
        const resultado = await servicioCorreo.enviar({
            para: correo,
            asunto: 'Código de seguimiento de su reclamo',
            texto: `Hemos registrado su reclamo. Su código de seguimiento es ${codigoSeguimiento}. ` +
                'Con este código y su número de documento puede consultar el estado en el portal.'
        });
        estado = servicioCorreo.clasificarResultado(resultado);
        detalle = resultado.detalle;
    }
    try {
        await historialReclamoDAO.insertar({
            idReclamo,
            tipoResponsable: 'SISTEMA',
            accion: 'ENVIO_CODIGO',
            detalle: `Correo ${estado}: ${detalle}`
        });
    } catch (error) {
        console.error('No se pudo anotar el envío del código:', error.message);
    }
    return estado;
}

const servicioReclamo = {
    // Categorías activas para el formulario; no se expone el área de derivación
    async listarCategorias() {
        const categorias = await categoriaDAO.listarActivas();
        return categorias.map(({ idCategoria, nombre, descripcion }) => ({ idCategoria, nombre, descripcion }));
    },

    // usuario = null en el portal público (canal WEB); con sesión del asesor es PRESENCIAL
    async registrar(datos, archivos = [], usuario = null) {
        let registro;
        try {
            const reclamante = Reclamante.validar(datos);
            const detalle = validarDetalle(datos);
            const idCategoria = Number(datos.idCategoria);
            const categoria = Number.isInteger(idCategoria) ? await categoriaDAO.buscarPorId(idCategoria) : null;
            if (!categoria || !categoria.activo) {
                throw new ErrorNegocio('Seleccione una categoría válida');
            }
            registro = await ejecutarTransaccion((conexion) =>
                registrarEnTransaccion(conexion, { reclamante, detalle, categoria, archivos, usuario })
            );
            registro.correo = reclamante.correo;
        } catch (error) {
            // Rollback ya hecho: se borran los archivos guardados en disco
            await eliminarArchivos(archivos);
            throw error;
        }

        const estadoCorreo = await enviarCodigoPorCorreo(registro.idReclamo, registro.codigoSeguimiento, registro.correo);
        // Fecha guardada en la BD, para la constancia
        const guardado = await reclamoDAO.buscarPorId(registro.idReclamo);
        return {
            codigoSeguimiento: registro.codigoSeguimiento,
            estado: registro.estado,
            fechaRegistro: guardado.fechaRegistro,
            correo: estadoCorreo
        };
    }
};

module.exports = servicioReclamo;
