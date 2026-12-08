// Supuesto del proyecto: el plazo de atención es de 15 días hábiles (lunes a viernes)
const DIAS_HABILES_PLAZO = 15;

function formatearFecha(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function sumarDiasHabiles(fechaInicio, dias) {
    const fecha = new Date(fechaInicio);
    let restantes = dias;
    while (restantes > 0) {
        fecha.setDate(fecha.getDate() + 1);
        const diaSemana = fecha.getDay();
        if (diaSemana !== 0 && diaSemana !== 6) {
            restantes--;
        }
    }
    return fecha;
}

// Devuelve 'AAAA-MM-DD' para la columna fecha_vencimiento
function calcularFechaVencimiento(fechaRegistro = new Date()) {
    return formatearFecha(sumarDiasHabiles(fechaRegistro, DIAS_HABILES_PLAZO));
}

module.exports = { DIAS_HABILES_PLAZO, sumarDiasHabiles, calcularFechaVencimiento };
