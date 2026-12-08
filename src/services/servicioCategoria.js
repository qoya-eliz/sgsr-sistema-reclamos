const categoriaDAO = require('../dao/categoriaDAO');
const areaResolutoraDAO = require('../dao/areaResolutoraDAO');
const ErrorNegocio = require('./ErrorNegocio');

const MENSAJE_NOMBRE_DUPLICADO = 'Ya existe una categoría con ese nombre';

function texto(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

// Respeta ck_categoria_derivacion: triaje sin área, o área sin triaje
async function validarDatos(datos) {
    const nombre = texto(datos.nombre);
    const descripcion = texto(datos.descripcion);
    if (!nombre || nombre.length > 80) {
        throw new ErrorNegocio('Ingrese el nombre de la categoría (máximo 80 caracteres)');
    }
    if (descripcion.length > 255) {
        throw new ErrorNegocio('La descripción no puede superar los 255 caracteres');
    }

    const requiereTriaje = datos.requiereTriaje === true || datos.requiereTriaje === 'true';
    let idArea = null;
    if (!requiereTriaje) {
        const area = datos.idArea ? await areaResolutoraDAO.buscarActivaPorId(Number(datos.idArea)) : null;
        if (!area) {
            throw new ErrorNegocio('Seleccione el área resolutora o marque que la categoría requiere triaje');
        }
        idArea = area.idArea;
    }
    return { nombre, descripcion: descripcion || null, requiereTriaje, idArea };
}

async function validarNombreUnico(nombre, idCategoriaActual = null) {
    const existente = await categoriaDAO.buscarPorNombre(nombre);
    if (existente && existente.idCategoria !== idCategoriaActual) {
        throw new ErrorNegocio(MENSAJE_NOMBRE_DUPLICADO, 409);
    }
}

function traducirDuplicado(error) {
    return error.code === 'ER_DUP_ENTRY' ? new ErrorNegocio(MENSAJE_NOMBRE_DUPLICADO, 409) : error;
}

async function buscarExistente(idCategoria) {
    const categoria = await categoriaDAO.buscarPorId(idCategoria);
    if (!categoria) {
        throw new ErrorNegocio('Categoría no encontrada', 404);
    }
    return categoria;
}

const servicioCategoria = {
    async listar() {
        const categorias = await categoriaDAO.listarTodas();
        return categorias.map((c) => ({
            ...c,
            requiereTriaje: Boolean(c.requiereTriaje),
            activo: Boolean(c.activo),
            reclamos: Number(c.reclamos)
        }));
    },

    // CU13: crear categoría con su regla de derivación
    async crear(datos) {
        const validos = await validarDatos(datos);
        await validarNombreUnico(validos.nombre);
        try {
            return { idCategoria: await categoriaDAO.insertar(validos), nombre: validos.nombre };
        } catch (error) {
            throw traducirDuplicado(error);
        }
    },

    // Solo afecta a los reclamos nuevos
    async modificar(idCategoria, datos) {
        await buscarExistente(idCategoria);
        const validos = await validarDatos(datos);
        await validarNombreUnico(validos.nombre, idCategoria);
        try {
            await categoriaDAO.actualizar(idCategoria, validos);
        } catch (error) {
            throw traducirDuplicado(error);
        }
        return { idCategoria, nombre: validos.nombre };
    },

    async desactivar(idCategoria) {
        const categoria = await buscarExistente(idCategoria);
        if (!categoria.activo) {
            throw new ErrorNegocio('La categoría ya está inactiva', 409);
        }
        await categoriaDAO.cambiarActivo(idCategoria, false);
        return { idCategoria, activo: false };
    },

    async reactivar(idCategoria) {
        const categoria = await buscarExistente(idCategoria);
        if (categoria.activo) {
            throw new ErrorNegocio('La categoría ya está activa', 409);
        }
        await categoriaDAO.cambiarActivo(idCategoria, true);
        return { idCategoria, activo: true };
    }
};

module.exports = servicioCategoria;
