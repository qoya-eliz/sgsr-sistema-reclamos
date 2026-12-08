const bcrypt = require('bcrypt');
const usuarioDAO = require('../dao/usuarioDAO');
const rolDAO = require('../dao/rolDAO');
const areaResolutoraDAO = require('../dao/areaResolutoraDAO');
const { ROLES, codigoDeRol } = require('../models/Rol');
const ErrorNegocio = require('./ErrorNegocio');

const RONDAS_BCRYPT = 10;
const LONGITUD_MINIMA_CLAVE = 8;
const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MENSAJE_CORREO_DUPLICADO = 'Ya existe un usuario con ese correo institucional';

function texto(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

// Valida datos comunes de crear y modificar
async function validarDatos(datos) {
    const nombres = texto(datos.nombres);
    const apellidos = texto(datos.apellidos);
    const correo = texto(datos.correo).toLowerCase();
    if (!nombres || nombres.length > 80) {
        throw new ErrorNegocio('Ingrese los nombres (máximo 80 caracteres)');
    }
    if (!apellidos || apellidos.length > 80) {
        throw new ErrorNegocio('Ingrese los apellidos (máximo 80 caracteres)');
    }
    if (!FORMATO_CORREO.test(correo) || correo.length > 120) {
        throw new ErrorNegocio('Ingrese un correo institucional válido');
    }

    const rol = await rolDAO.buscarPorId(Number(datos.idRol));
    if (!rol) {
        throw new ErrorNegocio('Seleccione un rol válido');
    }

    // Solo el Analista Resolutor tiene área
    let idArea = null;
    if (codigoDeRol(rol.nombre) === ROLES.RESOLUTOR) {
        const area = datos.idArea ? await areaResolutoraDAO.buscarActivaPorId(Number(datos.idArea)) : null;
        if (!area) {
            throw new ErrorNegocio('El Analista Resolutor debe tener un área resolutora asignada');
        }
        idArea = area.idArea;
    }
    return { nombres, apellidos, correo, idRol: rol.idRol, idArea, codigoRol: codigoDeRol(rol.nombre) };
}

async function validarCorreoUnico(correo, idUsuarioActual = null) {
    const existente = await usuarioDAO.buscarPorCorreo(correo);
    if (existente && existente.idUsuario !== idUsuarioActual) {
        throw new ErrorNegocio(MENSAJE_CORREO_DUPLICADO, 409);
    }
}

// La clave única de la BD también protege el correo
function traducirDuplicado(error) {
    if (error.code === 'ER_DUP_ENTRY') {
        return new ErrorNegocio(MENSAJE_CORREO_DUPLICADO, 409);
    }
    return error;
}

async function buscarExistente(idUsuario) {
    const usuario = await usuarioDAO.buscarPorId(idUsuario);
    if (!usuario) {
        throw new ErrorNegocio('Usuario no encontrado', 404);
    }
    return usuario;
}

const servicioUsuario = {
    async listar() {
        const usuarios = await usuarioDAO.listar();
        return usuarios.map((u) => ({ ...u, activo: Boolean(u.activo) }));
    },

    async listarRoles() {
        return rolDAO.listar();
    },

    // CU12: crear usuario con contraseña inicial
    async crear(datos) {
        const validos = await validarDatos(datos);
        const contrasena = typeof datos.contrasena === 'string' ? datos.contrasena : '';
        if (contrasena.length < LONGITUD_MINIMA_CLAVE) {
            throw new ErrorNegocio(`La contraseña inicial debe tener al menos ${LONGITUD_MINIMA_CLAVE} caracteres`);
        }
        await validarCorreoUnico(validos.correo);
        const contrasenaHash = await bcrypt.hash(contrasena, RONDAS_BCRYPT);
        try {
            const idUsuario = await usuarioDAO.insertar({ ...validos, contrasenaHash });
            return { idUsuario, correo: validos.correo };
        } catch (error) {
            throw traducirDuplicado(error);
        }
    },

    // CU12: modificar datos, rol o área
    async modificar(idUsuario, datos, administrador) {
        await buscarExistente(idUsuario);
        const validos = await validarDatos(datos);
        if (idUsuario === administrador.idUsuario && validos.codigoRol !== ROLES.ADMINISTRADOR) {
            throw new ErrorNegocio('No puede quitarse a sí mismo el rol de Administrador', 409);
        }
        await validarCorreoUnico(validos.correo, idUsuario);
        try {
            await usuarioDAO.actualizar(idUsuario, validos);
        } catch (error) {
            throw traducirDuplicado(error);
        }
        return { idUsuario, correo: validos.correo };
    },

    // CU12: eliminación lógica
    async desactivar(idUsuario, administrador) {
        if (idUsuario === administrador.idUsuario) {
            throw new ErrorNegocio('No puede desactivar su propia cuenta', 409);
        }
        const usuario = await buscarExistente(idUsuario);
        if (!usuario.activo) {
            throw new ErrorNegocio('El usuario ya está inactivo', 409);
        }
        await usuarioDAO.cambiarActivo(idUsuario, false);
        return { idUsuario, activo: false };
    },

    async reactivar(idUsuario) {
        const usuario = await buscarExistente(idUsuario);
        if (usuario.activo) {
            throw new ErrorNegocio('El usuario ya está activo', 409);
        }
        await usuarioDAO.cambiarActivo(idUsuario, true);
        return { idUsuario, activo: true };
    }
};

module.exports = servicioUsuario;
