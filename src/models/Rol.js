// Códigos cortos de rol que viajan en el token y se usan en autorizarRol
const ROLES = {
    ASESOR: 'ASESOR',
    TRIAJE: 'TRIAJE',
    RESOLUTOR: 'RESOLUTOR',
    SUPERVISOR: 'SUPERVISOR',
    ADMINISTRADOR: 'ADMINISTRADOR'
};

const CODIGO_POR_NOMBRE = {
    'Asesor de Atención': ROLES.ASESOR,
    'Analista de Triaje': ROLES.TRIAJE,
    'Analista Resolutor': ROLES.RESOLUTOR,
    'Supervisor de Cumplimiento': ROLES.SUPERVISOR,
    'Administrador del Sistema': ROLES.ADMINISTRADOR
};

function codigoDeRol(nombreRol) {
    return CODIGO_POR_NOMBRE[nombreRol] || null;
}

module.exports = { ROLES, codigoDeRol };
