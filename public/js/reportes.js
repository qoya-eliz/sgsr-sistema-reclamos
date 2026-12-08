// CU11: reportes del Supervisor y del Administrador
const usuarioReportes = panel.iniciar({
    roles: [panel.ROLES.SUPERVISOR, panel.ROLES.ADMINISTRADOR],
    opcionActiva: 'reportes',
    miga: ['Reportes']
});

const DIAS_PERIODO_INICIAL = 42;

function fechaIso(fecha) {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// Arma los parámetros desde el formulario
function leerParametros() {
    const parametros = new URLSearchParams({
        desde: document.getElementById('filtroDesde').value,
        hasta: document.getElementById('filtroHasta').value
    });
    const opcionales = { idCategoria: 'filtroCategoria', idArea: 'filtroArea' };
    for (const [nombre, id] of Object.entries(opcionales)) {
        if (document.getElementById(id).value) {
            parametros.set(nombre, document.getElementById(id).value);
        }
    }
    if (document.getElementById('tipoReporte').value === 'vencimiento') {
        parametros.set('diasAnticipacion', document.getElementById('diasAnticipacion').value);
    }
    return parametros;
}

function validarPeriodo() {
    const desde = document.getElementById('filtroDesde').value;
    const hasta = document.getElementById('filtroHasta').value;
    if (!desde || !hasta) {
        return 'Periodo inválido: ingrese la fecha de inicio y de fin.';
    }
    if (desde > hasta) {
        return 'Periodo inválido: la fecha de inicio no puede ser posterior a la fecha de fin.';
    }
    return '';
}

function dibujarReporte(reporte) {
    document.getElementById('tituloReporte').textContent = reporte.titulo;
    document.getElementById('notaReporte').textContent = reporte.nota || '';
    document.getElementById('encabezadoReporte').innerHTML =
        reporte.columnas.map((c) => `<th>${apiCliente.escapar(c.titulo)}</th>`).join('');

    const aviso = document.getElementById('avisoReporte');
    aviso.textContent = reporte.mensaje || '';
    aviso.classList.toggle('d-none', !reporte.mensaje);
    document.getElementById('botonCsv').disabled = !reporte.filas.length;

    document.getElementById('cuerpoReporte').innerHTML = reporte.filas.map((fila) => {
        const esTotal = fila.categoria === 'Total' && reporte.columnas.some((c) => c.clave === 'total');
        const celdas = reporte.columnas.map((c) => `<td>${apiCliente.escapar(String(fila[c.clave] ?? ''))}</td>`).join('');
        return `<tr${esTotal ? ' class="fw-semibold"' : ''}>${celdas}</tr>`;
    }).join('');
}

function limpiarReporte() {
    document.getElementById('encabezadoReporte').innerHTML = '';
    document.getElementById('cuerpoReporte').innerHTML = '';
    document.getElementById('avisoReporte').classList.add('d-none');
    document.getElementById('botonCsv').disabled = true;
}

async function generarReporte() {
    const alerta = document.getElementById('alertaReporte');
    alerta.classList.add('d-none');
    const errorPeriodo = validarPeriodo();
    if (errorPeriodo) {
        limpiarReporte();
        alerta.textContent = errorPeriodo;
        alerta.classList.remove('d-none');
        return;
    }
    const tipo = document.getElementById('tipoReporte').value;
    try {
        dibujarReporte(await apiCliente.llamar(`/api/internos/reportes/${tipo}?${leerParametros()}`, { autenticado: true }));
    } catch (error) {
        limpiarReporte();
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
    }
}

// Descarga el CSV enviando el token
async function exportarCsv() {
    const tipo = document.getElementById('tipoReporte').value;
    const parametros = leerParametros();
    parametros.set('formato', 'csv');
    const respuesta = await fetch(`/api/internos/reportes/${tipo}?${parametros}`, {
        headers: { Authorization: `Bearer ${apiCliente.obtenerToken()}` }
    });
    if (!respuesta.ok) {
        const alerta = document.getElementById('alertaReporte');
        alerta.textContent = 'No se pudo exportar el reporte.';
        alerta.classList.remove('d-none');
        return;
    }
    const enlace = document.createElement('a');
    enlace.href = URL.createObjectURL(await respuesta.blob());
    enlace.download = `reporte-${tipo}-${parametros.get('desde')}-a-${parametros.get('hasta')}.csv`;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
}

async function iniciarReportes() {
    const hoy = new Date();
    const inicio = new Date();
    inicio.setDate(hoy.getDate() - DIAS_PERIODO_INICIAL);
    document.getElementById('filtroDesde').value = fechaIso(inicio);
    document.getElementById('filtroHasta').value = fechaIso(hoy);

    const [categorias, areas] = await Promise.all([
        apiCliente.llamar('/api/internos/categorias', { autenticado: true }),
        apiCliente.llamar('/api/internos/areas', { autenticado: true })
    ]);
    document.getElementById('filtroCategoria').innerHTML = '<option value="">Todas</option>' + categorias
        .map((c) => `<option value="${c.idCategoria}">${apiCliente.escapar(c.nombre)}</option>`).join('');
    document.getElementById('filtroArea').innerHTML = '<option value="">Todas</option>' + areas
        .map((a) => `<option value="${a.idArea}">${apiCliente.escapar(a.nombre)}</option>`).join('');
    await generarReporte();
}

if (usuarioReportes) {
    const miga = usuarioReportes.rol === panel.ROLES.ADMINISTRADOR ? 'Administración' : 'Supervisión';
    panel.dibujarBarra(usuarioReportes, [miga, 'Reportes']);
    document.getElementById('tipoReporte').addEventListener('change', () => {
        const esVencimiento = document.getElementById('tipoReporte').value === 'vencimiento';
        document.getElementById('columnaDias').classList.toggle('d-none', !esVencimiento);
        generarReporte();
    });
    document.getElementById('formularioReporte').addEventListener('submit', (evento) => {
        evento.preventDefault();
        generarReporte();
    });
    document.getElementById('botonCsv').addEventListener('click', () => exportarCsv());
    iniciarReportes().catch((error) => {
        const alerta = document.getElementById('alertaReporte');
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
    });
}
