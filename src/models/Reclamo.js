const ErrorNegocio = require('../services/ErrorNegocio');

const ESTADOS = {
    REGISTRADO: 'REGISTRADO',
    EN_REVISION: 'EN_REVISION',
    ASIGNADO: 'ASIGNADO',
    EN_ATENCION: 'EN_ATENCION',
    EN_OBSERVACION: 'EN_OBSERVACION',
    RESPONDIDO: 'RESPONDIDO',
    CERRADO: 'CERRADO'
};

// Transiciones válidas del ciclo de vida del reclamo; CERRADO es final
const TRANSICIONES = {
    REGISTRADO: ['EN_REVISION', 'ASIGNADO'],
    EN_REVISION: ['ASIGNADO'],
    ASIGNADO: ['EN_ATENCION'],
    EN_ATENCION: ['EN_OBSERVACION', 'RESPONDIDO'],
    EN_OBSERVACION: ['EN_ATENCION'],
    RESPONDIDO: ['EN_ATENCION', 'CERRADO'],
    CERRADO: []
};

class Reclamo {
    constructor(datos) {
        Object.assign(this, datos);
    }

    puedeTransitarA(estadoNuevo) {
        return (TRANSICIONES[this.estado] || []).includes(estadoNuevo);
    }

    // Cambia el estado en memoria; el servicio persiste el cambio con el DAO
    cambiarEstado(estadoNuevo) {
        if (!this.puedeTransitarA(estadoNuevo)) {
            throw new ErrorNegocio(
                `El reclamo en estado ${this.estado} no puede pasar a ${estadoNuevo}`,
                409
            );
        }
        this.estado = estadoNuevo;
    }
}

Reclamo.ESTADOS = ESTADOS;
Reclamo.TRANSICIONES = TRANSICIONES;

module.exports = Reclamo;
