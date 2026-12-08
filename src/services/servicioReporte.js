const reporteDAO = require('../dao/reporteDAO');
const { sumarDiasHabiles } = require('./servicioPlazo');
const ErrorNegocio = require('./ErrorNegocio');

const ESTADOS = ['REGISTRADO', 'EN_REVISION', 'ASIGNADO', 'EN_ATENCION', 'EN_OBSERVACION', 'RESPONDIDO', 'CERRADO'];
const ETIQUETAS_ESTADO = {
    REGISTRADO: 'Registrado',
    EN_REVISION: 'En revisión',
    ASIGNADO: 'Asignado',
    EN_ATENCION: 'En atención',
    EN_OBSERVACION: 'En observación',
    RESPONDIDO: 'Respondido',
    CERRADO: 'Cerrado'
};
const MAXIMO_DIAS_ANTICIPACION = 30;
const MENSAJE_SIN_DATOS = 'No hay reclamos en el periodo seleccionado.';

function esFechaValida(texto) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto || '')) {
        return false;
    }
    const fecha = new Date(`${texto}T00:00:00Z`);
    return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(texto);
}

function formatearFecha(fecha) {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
}

function enteroOpcional(valor) {
    const numero = Number(valor);
    return Number.isInteger(numero) && numero > 0 ? numero : null;
}

// Periodo obligatorio y coherente
function validarFiltros(consulta) {
    const { desde, hasta } = consulta;
    if (!desde || !hasta) {
        throw new ErrorNegocio('Periodo inválido: ingrese la fecha de inicio y de fin');
    }
    if (!esFechaValida(desde) || !esFechaValida(hasta)) {
        throw new ErrorNegocio('Periodo inválido: alguna de las fechas no existe');
    }
    if (desde > hasta) {
        throw new ErrorNegocio('Periodo inválido: la fecha de inicio no puede ser posterior a la fecha de fin');
    }
    return {
        desde,
        hasta,
        idCategoria: enteroOpcional(consulta.idCategoria),
        idArea: enteroOpcional(consulta.idArea)
    };
}

// (a) Conteos por categoría (filas) y estado (columnas)
async function reporteCategoriaEstado(filtros) {
    const conteos = await reporteDAO.contarPorCategoriaYEstado(filtros);
    const porCategoria = new Map();
    for (const fila of conteos) {
        if (!porCategoria.has(fila.categoria)) {
            const nueva = { categoria: fila.categoria, total: 0 };
            ESTADOS.forEach((estado) => { nueva[estado] = 0; });
            porCategoria.set(fila.categoria, nueva);
        }
        const actual = porCategoria.get(fila.categoria);
        actual[fila.estado] = Number(fila.cantidad);
        actual.total += Number(fila.cantidad);
    }
    const filas = Array.from(porCategoria.values());

    // Fila de totales al final
    if (filas.length) {
        const totales = { categoria: 'Total', total: 0 };
        ESTADOS.forEach((estado) => {
            totales[estado] = filas.reduce((suma, fila) => suma + fila[estado], 0);
            totales.total += totales[estado];
        });
        filas.push(totales);
    }
    return {
        titulo: 'Reclamos por categoría y estado',
        columnas: [
            { clave: 'categoria', titulo: 'Categoría' },
            ...ESTADOS.map((estado) => ({ clave: estado, titulo: ETIQUETAS_ESTADO[estado] })),
            { clave: 'total', titulo: 'Total' }
        ],
        filas
    };
}

// (b) Días promedio entre registro y cierre
async function reporteTiempos(filtros) {
    const filas = await reporteDAO.calcularTiemposAtencion(filtros);
    return {
        titulo: 'Tiempos de atención por categoría',
        nota: 'Considera los reclamos cerrados registrados en el periodo. Días calendario.',
        columnas: [
            { clave: 'categoria', titulo: 'Categoría' },
            { clave: 'cerrados', titulo: 'Reclamos cerrados' },
            { clave: 'diasPromedio', titulo: 'Días promedio' },
            { clave: 'diasMinimo', titulo: 'Mínimo' },
            { clave: 'diasMaximo', titulo: 'Máximo' }
        ],
        filas: filas.map((fila) => ({
            ...fila,
            cerrados: Number(fila.cerrados),
            diasPromedio: Number(fila.diasPromedio),
            diasMinimo: Number(fila.diasMinimo),
            diasMaximo: Number(fila.diasMaximo)
        }))
    };
}

// (c) Vencidos y por vencer en N días hábiles
async function reporteVencimiento(filtros, consulta) {
    const textoDias = consulta.diasAnticipacion === undefined || consulta.diasAnticipacion === ''
        ? '3'
        : String(consulta.diasAnticipacion);
    const dias = Number(textoDias);
    if (!Number.isInteger(dias) || dias < 0 || dias > MAXIMO_DIAS_ANTICIPACION) {
        throw new ErrorNegocio(`Los días hábiles de anticipación deben estar entre 0 y ${MAXIMO_DIAS_ANTICIPACION}`);
    }
    const fechaLimite = formatearFecha(sumarDiasHabiles(new Date(), dias));
    const filas = await reporteDAO.listarPorVencer(filtros, fechaLimite);
    return {
        titulo: 'Reclamos vencidos y próximos a vencer',
        nota: `Reclamos no cerrados que vencen hasta el ${fechaLimite} (${dias} días hábiles de anticipación).`,
        columnas: [
            { clave: 'codigoSeguimiento', titulo: 'Código' },
            { clave: 'categoria', titulo: 'Categoría' },
            { clave: 'area', titulo: 'Área' },
            { clave: 'estado', titulo: 'Estado' },
            { clave: 'fechaRegistro', titulo: 'Registro' },
            { clave: 'fechaVencimiento', titulo: 'Vencimiento' },
            { clave: 'situacion', titulo: 'Situación' },
            { clave: 'diasRestantes', titulo: 'Días restantes' }
        ],
        filas: filas.map((fila) => ({
            ...fila,
            estado: ETIQUETAS_ESTADO[fila.estado],
            diasRestantes: Number(fila.diasRestantes),
            situacion: Number(fila.diasRestantes) < 0 ? 'Vencido' : 'Por vencer'
        }))
    };
}

const REPORTES = {
    'categoria-estado': reporteCategoriaEstado,
    tiempos: reporteTiempos,
    vencimiento: reporteVencimiento
};

function celdaCsv(valor) {
    const texto = valor === null || valor === undefined ? '' : String(valor);
    return /[",;\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

const servicioReporte = {
    // CU11: genera el reporte pedido con sus filtros
    async generar(tipo, consulta) {
        const generador = REPORTES[tipo];
        if (!generador) {
            throw new ErrorNegocio('Reporte no encontrado', 404);
        }
        const filtros = validarFiltros(consulta);
        const reporte = await generador(filtros, consulta);
        reporte.periodo = { desde: filtros.desde, hasta: filtros.hasta };
        reporte.mensaje = reporte.filas.length ? null : MENSAJE_SIN_DATOS;
        return reporte;
    },

    // Separador ";" y BOM para que Excel lo abra bien
    convertirCsv(reporte) {
        const lineas = [reporte.columnas.map((c) => celdaCsv(c.titulo)).join(';')];
        reporte.filas.forEach((fila) => {
            lineas.push(reporte.columnas.map((c) => celdaCsv(fila[c.clave])).join(';'));
        });
        return '\uFEFF' + lineas.join('\r\n');
    }
};

module.exports = servicioReporte;
