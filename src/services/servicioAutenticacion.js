require('dotenv').config();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const usuarioDAO = require('../dao/usuarioDAO');
const { codigoDeRol } = require('../models/Rol');
const ErrorNegocio = require('./ErrorNegocio');

const MENSAJE_CREDENCIALES = 'Correo o contraseña incorrectos';
// Hash de relleno para que el tiempo de respuesta no delate si el correo existe
const HASH_RELLENO = bcrypt.hashSync('relleno-sin-usuario', 10);

const servicioAutenticacion = {
    async iniciarSesion({ correo, contrasena }) {
        const correoLimpio = typeof correo === 'string' ? correo.trim().toLowerCase() : '';
        if (!correoLimpio || typeof contrasena !== 'string' || !contrasena) {
            throw new ErrorNegocio(MENSAJE_CREDENCIALES, 401);
        }

        const usuario = await usuarioDAO.buscarPorCorreo(correoLimpio);
        const contrasenaValida = await bcrypt.compare(contrasena, usuario ? usuario.contrasenaHash : HASH_RELLENO);
        if (!usuario || !usuario.activo || !contrasenaValida) {
            throw new ErrorNegocio(MENSAJE_CREDENCIALES, 401);
        }

        const rol = codigoDeRol(usuario.nombreRol);
        const token = jwt.sign(
            { idUsuario: usuario.idUsuario, rol, idArea: usuario.idArea },
            process.env.JWT_SECRETO,
            { expiresIn: process.env.JWT_EXPIRACION || '8h' }
        );
        return {
            token,
            usuario: {
                idUsuario: usuario.idUsuario,
                nombres: usuario.nombres,
                apellidos: usuario.apellidos,
                rol,
                idArea: usuario.idArea,
                nombreRol: usuario.nombreRol
            }
        };
    }
};

module.exports = servicioAutenticacion;
