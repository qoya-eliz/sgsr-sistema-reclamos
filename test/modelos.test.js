// Pruebas unitarias de los modelos y reglas de negocio (CP15) - Grupo 2
// Ejecutar con: npm test   (equivale a node --test)
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const Reclamo = require('../src/models/Reclamo');
const Respuesta = require('../src/models/Respuesta');
const ErrorNegocio = require('../src/services/ErrorNegocio');
const { sumarDiasHabiles, calcularFechaVencimiento } = require('../src/services/servicioPlazo');

describe('Modelo Reclamo: transiciones de estado', () => {
    it('CP15: rechaza pasar de ASIGNADO a CERRADO con un error de negocio 409', () => {
        const reclamo = new Reclamo({ estado: 'ASIGNADO' });
        assert.throws(
            () => reclamo.cambiarEstado('CERRADO'),
            (error) => {
                assert.ok(error instanceof ErrorNegocio);
                assert.equal(error.codigoHttp, 409);
                assert.equal(error.message, 'El reclamo en estado ASIGNADO no puede pasar a CERRADO');
                return true;
            }
        );
        assert.equal(reclamo.estado, 'ASIGNADO', 'el estado no debe cambiar si la transición es inválida');
    });

    it('permite el flujo completo de un reclamo con subsanación y devolución', () => {
        const reclamo = new Reclamo({ estado: 'REGISTRADO' });
        const recorrido = ['ASIGNADO', 'EN_ATENCION', 'EN_OBSERVACION', 'EN_ATENCION',
            'RESPONDIDO', 'EN_ATENCION', 'RESPONDIDO', 'CERRADO'];
        for (const estado of recorrido) {
            reclamo.cambiarEstado(estado);
            assert.equal(reclamo.estado, estado);
        }
    });

    it('permite el paso por triaje: REGISTRADO, EN_REVISION y ASIGNADO', () => {
        const reclamo = new Reclamo({ estado: 'REGISTRADO' });
        reclamo.cambiarEstado('EN_REVISION');
        reclamo.cambiarEstado('ASIGNADO');
        assert.equal(reclamo.estado, 'ASIGNADO');
    });

    it('no permite ninguna transición desde CERRADO (estado final)', () => {
        for (const estado of Object.values(Reclamo.ESTADOS)) {
            const reclamo = new Reclamo({ estado: 'CERRADO' });
            assert.equal(reclamo.puedeTransitarA(estado), false);
        }
    });

    it('rechaza transiciones que se saltan etapas', () => {
        assert.equal(new Reclamo({ estado: 'REGISTRADO' }).puedeTransitarA('EN_ATENCION'), false);
        assert.equal(new Reclamo({ estado: 'EN_REVISION' }).puedeTransitarA('EN_ATENCION'), false);
        assert.equal(new Reclamo({ estado: 'EN_OBSERVACION' }).puedeTransitarA('RESPONDIDO'), false);
    });
});

describe('Modelo Respuesta: validación (CU09 y CU10)', () => {
    it('acepta un dictamen válido y normaliza el texto', () => {
        const datos = Respuesta.validar({
            resultadoDictamen: 'atendido',
            fundamentacion: '  Se devolvió el monto.  ',
            accionesCorrectivas: ''
        });
        assert.deepEqual(datos, {
            resultadoDictamen: 'ATENDIDO',
            fundamentacion: 'Se devolvió el monto.',
            accionesCorrectivas: null
        });
    });

    it('rechaza un resultado de dictamen inexistente', () => {
        assert.throws(() => Respuesta.validar({ resultadoDictamen: 'PENDIENTE', fundamentacion: 'x' }), ErrorNegocio);
    });

    it('rechaza una respuesta sin fundamentación', () => {
        assert.throws(() => Respuesta.validar({ resultadoDictamen: 'RECHAZADO', fundamentacion: '   ' }), ErrorNegocio);
    });

    it('exige observaciones al devolver una respuesta', () => {
        assert.throws(() => Respuesta.validarObservaciones(''), ErrorNegocio);
        assert.equal(Respuesta.validarObservaciones('  Precisar el monto  '), 'Precisar el monto');
    });
});

describe('Servicio de plazo: 15 días hábiles', () => {
    it('salta sábados y domingos al sumar días hábiles', () => {
        // Viernes 04/12/2026 + 1 día hábil = lunes 07/12/2026
        const resultado = sumarDiasHabiles(new Date(2026, 11, 4), 1);
        assert.equal(resultado.getDate(), 7);
        assert.equal(resultado.getDay(), 1);
    });

    it('calcula la fecha de vencimiento a 15 días hábiles del registro', () => {
        // Lunes 07/12/2026 + 15 días hábiles = lunes 28/12/2026
        assert.equal(calcularFechaVencimiento(new Date(2026, 11, 7)), '2026-12-28');
    });
});
