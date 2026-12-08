// Bandeja de reclamos con alcance por rol (P12, P14, P18 y P26)
const usuarioBandeja = panel.iniciar({
    roles: [panel.ROLES.TRIAJE, panel.ROLES.RESOLUTOR, panel.ROLES.SUPERVISOR, panel.ROLES.ADMINISTRADOR],
    opcionActiva: 'bandeja',
    miga: []
});

const ENCABEZADOS = {
    codigo: 'Código',
    categoria: 'Categoría',
    area: 'Área',
    estado: 'Estado',
    version: 'Versión',
    registro: 'Registro',
    vencimiento: 'Vencimiento ↑',
    accion: 'Acción'
};

// Configuración de cada vista según el rol (y la vista del Supervisor)
function obtenerConfiguracion(usuario, vista, nombreArea) {
    if (usuario.rol === panel.ROLES.TRIAJE) {
        return {
            opcionActiva: 'bandeja',
            miga: ['Atención al cliente', 'Triaje de reclamos', 'Reclamos por derivar'],
            titulo: 'Reclamos por derivar',
            subtitulo: 'Revisa los reclamos de Otros pendientes de asignación.',
            estado: 'fijo',
            estadoFijo: 'EN_REVISION',
            area: 'oculto',
            columnas: ['codigo', 'categoria', 'estado', 'area', 'registro', 'vencimiento', 'accion'],
            nota: 'Ordenados por fecha de vencimiento. Se muestran únicamente casos que requieren triaje.',
            // CU06: abre el modal de derivación
            accion: { texto: 'Derivar', derivar: true }
        };
    }
    if (usuario.rol === panel.ROLES.RESOLUTOR) {
        return {
            opcionActiva: 'bandeja',
            miga: ['Atención al cliente', 'Resolución', `Reclamos del área${nombreArea ? ' de ' + nombreArea : ''}`],
            titulo: `Reclamos del área${nombreArea ? ' de ' + nombreArea : ''}`,
            subtitulo: 'Consulta y atiende los casos asignados a tu área.',
            estado: 'libre',
            area: 'lectura',
            columnas: ['codigo', 'categoria', 'estado', 'registro', 'vencimiento', 'accion'],
            nota: 'Acceso limitado a reclamos del área. Orden por vencimiento.',
            accion: { texto: 'Abrir expediente', enlace: (id) => `/panel/atencion.html?id=${id}` }
        };
    }
    if (vista === 'pendientes') {
        return {
            opcionActiva: 'pendientes',
            miga: ['Atención al cliente', 'Supervisión', 'Respuestas pendientes de visado'],
            titulo: 'Respuestas pendientes de visado',
            subtitulo: 'Revisa las respuestas antes de publicarlas y cerrar el reclamo.',
            estado: 'oculto',
            estadoFijo: 'RESPONDIDO',
            area: 'libre',
            columnas: ['codigo', 'categoria', 'area', 'estado', 'version', 'vencimiento', 'accion'],
            nota: 'Las respuestas pendientes todavía no son visibles para el reclamante.',
            accion: { texto: 'Revisar respuesta', enlace: (id) => `/panel/visado.html?id=${id}` }
        };
    }
    return {
        opcionActiva: 'consulta',
        miga: [usuario.rol === panel.ROLES.ADMINISTRADOR ? 'Administración' : 'Supervisión', 'Consultar reclamos'],
        titulo: 'Consultar reclamos',
        subtitulo: 'Busca un caso y revisa su expediente sin modificarlo.',
        estado: 'libre',
        area: 'libre',
        columnas: ['codigo', 'categoria', 'area', 'estado', 'registro', 'vencimiento', 'accion'],
        nota: '',
        notaPie: true,
        accion: { texto: 'Ver expediente', enlace: (id) => `/panel/visado.html?id=${id}` }
    };
}

let configuracion = null;

function celda(columna, reclamo) {
    switch (columna) {
        case 'codigo':
            return `<td class="fw-semibold">${apiCliente.escapar(reclamo.codigoSeguimiento)}</td>`;
        case 'categoria':
            return `<td>${apiCliente.escapar(reclamo.categoria)}</td>`;
        case 'area':
            return `<td>${apiCliente.escapar(reclamo.area || 'Sin asignar')}</td>`;
        case 'estado':
            return `<td>${apiCliente.insigniaEstado(reclamo.estado)}</td>`;
        case 'version':
            return `<td>${reclamo.ultimaVersion ? `v${reclamo.ultimaVersion}` : '-'}</td>`;
        case 'registro':
            return `<td>${apiCliente.formatearFecha(reclamo.fechaRegistro)}</td>`;
        case 'vencimiento':
            return `<td>${apiCliente.formatearFecha(reclamo.fechaVencimiento)}</td>`;
        default: {
            const accion = configuracion.accion;
            if (accion.derivar) {
                return `<td><button type="button" class="btn btn-contorno btn-sm boton-derivar" data-id="${reclamo.idReclamo}"
                    data-codigo="${apiCliente.escapar(reclamo.codigoSeguimiento)}">${accion.texto} <i class="bi bi-arrow-right"></i></button></td>`;
            }
            return `<td><a class="btn btn-contorno btn-sm" href="${accion.enlace(reclamo.idReclamo)}">${accion.texto} <i class="bi bi-arrow-right"></i></a></td>`;
        }
    }
}

function dibujarResultados(reclamos) {
    document.getElementById('tituloResultados').textContent = `Resultados (${reclamos.length})`;
    document.getElementById('cuerpoTabla').innerHTML = reclamos.length
        ? reclamos.map((reclamo) => `<tr>${configuracion.columnas.map((c) => celda(c, reclamo)).join('')}</tr>`).join('')
        : `<tr><td colspan="${configuracion.columnas.length}" class="text-center texto-suave py-4">No se encontraron reclamos con los filtros indicados.</td></tr>`;
}

async function buscar() {
    const alerta = document.getElementById('alertaBandeja');
    alerta.classList.add('d-none');
    const parametros = new URLSearchParams();
    const filtros = {
        codigo: 'filtroCodigo',
        idCategoria: 'filtroCategoria',
        fechaDesde: 'filtroDesde',
        fechaHasta: 'filtroHasta'
    };
    for (const [nombre, id] of Object.entries(filtros)) {
        const valor = document.getElementById(id).value.trim();
        if (valor) {
            parametros.set(nombre, valor);
        }
    }
    if (configuracion.estado === 'libre' && document.getElementById('filtroEstado').value) {
        parametros.set('estado', document.getElementById('filtroEstado').value);
    }
    if (configuracion.estadoFijo && configuracion.estado === 'oculto') {
        parametros.set('estado', configuracion.estadoFijo);
    }
    if (configuracion.area === 'libre' && document.getElementById('filtroArea').value) {
        parametros.set('idArea', document.getElementById('filtroArea').value);
    }

    try {
        dibujarResultados(await apiCliente.llamar(`/api/internos/reclamos?${parametros}`, { autenticado: true }));
    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
    }
}

async function iniciarBandeja() {
    const vista = apiCliente.parametroUrl('vista');
    const [categorias, areas] = await Promise.all([
        apiCliente.llamar('/api/internos/categorias', { autenticado: true }),
        apiCliente.llamar('/api/internos/areas', { autenticado: true })
    ]);
    const areaPropia = areas.find((area) => area.idArea === usuarioBandeja.idArea);
    configuracion = obtenerConfiguracion(usuarioBandeja, vista, areaPropia ? areaPropia.nombre : '');

    // Se redibujan las migas y el menú con el nombre del área ya conocido
    panel.dibujarBarra(usuarioBandeja, configuracion.miga);
    panel.dibujarMenu(usuarioBandeja, configuracion.opcionActiva);

    document.getElementById('tituloBandeja').textContent = configuracion.titulo;
    document.getElementById('subtituloBandeja').textContent = configuracion.subtitulo;
    document.getElementById('notaResultados').textContent = configuracion.nota;
    document.getElementById('notaPie').classList.toggle('d-none', !configuracion.notaPie);
    document.getElementById('encabezadoTabla').innerHTML =
        configuracion.columnas.map((c) => `<th>${ENCABEZADOS[c]}</th>`).join('');

    document.getElementById('filtroCategoria').innerHTML = '<option value="">Todas</option>' + categorias
        .map((c) => `<option value="${c.idCategoria}">${apiCliente.escapar(c.nombre)}</option>`).join('');
    document.getElementById('filtroArea').innerHTML = '<option value="">Todas</option>' + areas
        .map((a) => `<option value="${a.idArea}">${apiCliente.escapar(a.nombre)}</option>`).join('');

    const selectorEstado = document.getElementById('filtroEstado');
    if (configuracion.estado === 'fijo') {
        selectorEstado.innerHTML = `<option>${apiCliente.ETIQUETAS_ESTADO[configuracion.estadoFijo]}</option>`;
        selectorEstado.disabled = true;
    }
    document.getElementById('columnaEstado').classList.toggle('d-none', configuracion.estado === 'oculto');

    const selectorArea = document.getElementById('filtroArea');
    if (configuracion.area === 'lectura') {
        selectorArea.innerHTML = `<option>${apiCliente.escapar(areaPropia ? areaPropia.nombre : '')}</option>`;
        selectorArea.disabled = true;
    }
    document.getElementById('columnaArea').classList.toggle('d-none', configuracion.area === 'oculto');

    await buscar();
}

if (usuarioBandeja) {
    document.getElementById('formularioFiltros').addEventListener('submit', (evento) => {
        evento.preventDefault();
        buscar();
    });
    iniciarBandeja().catch((error) => {
        const alerta = document.getElementById('alertaBandeja');
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
    });
}
