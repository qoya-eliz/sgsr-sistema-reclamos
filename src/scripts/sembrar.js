// Inserta usuarios FICTICIOS de prueba con contraseña hasheada con bcrypt.
// Requiere haber cargado antes sql/esquema.sql y sql/datos_prueba.sql (áreas y categorías).
require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool } = require('../config/conexionBD');
const rolDAO = require('../dao/rolDAO');
const areaResolutoraDAO = require('../dao/areaResolutoraDAO');
const usuarioDAO = require('../dao/usuarioDAO');

const CLAVE_PRUEBA = 'Clave123*';

// Datos ficticios: no corresponden a personas ni a trabajadores reales
const USUARIOS_PRUEBA = [
    { rol: 'Asesor de Atención', area: null, nombres: 'Ana', apellidos: 'Asesora Prueba', correo: 'asesor@ejemplo.com' },
    { rol: 'Analista de Triaje', area: null, nombres: 'Tomás', apellidos: 'Triaje Prueba', correo: 'triaje@ejemplo.com' },
    { rol: 'Analista Resolutor', area: 'Tarjetas', nombres: 'Rosa', apellidos: 'Resolutora Prueba', correo: 'resolutor@ejemplo.com' },
    { rol: 'Supervisor de Cumplimiento', area: null, nombres: 'Sergio', apellidos: 'Supervisor Prueba', correo: 'supervisor@ejemplo.com' },
    { rol: 'Administrador del Sistema', area: null, nombres: 'Adela', apellidos: 'Admin Prueba', correo: 'admin@ejemplo.com' }
];

async function sembrar() {
    const contrasenaHash = await bcrypt.hash(CLAVE_PRUEBA, 10);
    for (const datos of USUARIOS_PRUEBA) {
        if (await usuarioDAO.buscarPorCorreo(datos.correo)) {
            console.log(`Ya existe: ${datos.correo}`);
            continue;
        }
        const rol = await rolDAO.buscarPorNombre(datos.rol);
        const area = datos.area ? await areaResolutoraDAO.buscarPorNombre(datos.area) : null;
        if (!rol || (datos.area && !area)) {
            throw new Error(`Falta el rol o el área de ${datos.correo}. ¿Cargó sql/datos_prueba.sql?`);
        }
        await usuarioDAO.insertar({
            idRol: rol.idRol,
            idArea: area ? area.idArea : null,
            nombres: datos.nombres,
            apellidos: datos.apellidos,
            correo: datos.correo,
            contrasenaHash
        });
        console.log(`Creado: ${datos.correo}`);
    }
}

sembrar()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
