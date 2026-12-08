// CU13: actualización de categorías de reclamo
const usuarioCategorias = panel.iniciar({
    roles: [panel.ROLES.ADMINISTRADOR],
    opcionActiva: 'categorias',
    miga: ['Administración', 'Categorías de reclamo']
});

let listaCategorias = [];
let idCategoriaEditada = null;

function mostrarMensaje(id, texto) {
    ['alertaCategorias', 'exitoCategorias'].forEach((otro) => document.getElementById(otro).classList.add('d-none'));
    const elemento = document.getElementById(id);
    elemento.textContent = texto;
    elemento.classList.remove('d-none');
}

function textoDerivacion(categoria) {
    return categoria.requiereTriaje
        ? '<i class="bi bi-diagram-3"></i> Triaje'
        : `<i class="bi bi-arrow-right-circle"></i> ${apiCliente.escapar(categoria.area)}`;
}

function dibujarCategorias() {
    const filtro = document.getElementById('buscarCategoria').value.trim().toLowerCase();
    const visibles = listaCategorias.filter((c) => c.nombre.toLowerCase().includes(filtro));
    document.getElementById('tituloCategorias').textContent = `Categorías (${visibles.length})`;
    document.getElementById('cuerpoCategorias').innerHTML = visibles.length ? visibles.map((c) => {
        const estado = c.activo
            ? '<span class="insignia insignia-activo">Activa</span>'
            : '<span class="insignia insignia-inactivo">Inactiva</span>';
        const botonEstado = c.activo
            ? `<button type="button" class="btn btn-outline-danger btn-sm" data-accion="desactivar" data-id="${c.idCategoria}"><i class="bi bi-slash-circle"></i> Desactivar</button>`
            : `<button type="button" class="btn btn-contorno btn-sm" data-accion="reactivar" data-id="${c.idCategoria}"><i class="bi bi-check-circle"></i> Reactivar</button>`;
        return `<tr>
            <td><div class="fw-semibold">${apiCliente.escapar(c.nombre)}</div><div class="small texto-suave">${apiCliente.escapar(c.descripcion || '')}</div></td>
            <td>${textoDerivacion(c)}</td>
            <td>${c.reclamos}</td>
            <td>${estado}</td>
            <td class="text-nowrap">
                <button type="button" class="btn btn-contorno btn-sm" data-accion="editar" data-id="${c.idCategoria}"><i class="bi bi-pencil"></i> Editar</button>
                ${botonEstado}
            </td>
        </tr>`;
    }).join('') : '<tr><td colspan="5" class="text-center texto-suave py-4">No se encontraron categorías.</td></tr>';
}

async function cargarCategorias() {
    listaCategorias = await apiCliente.llamar('/api/internos/categorias/administracion', { autenticado: true });
    dibujarCategorias();
}

// Con triaje no se elige área
function actualizarCampoArea() {
    const conTriaje = document.getElementById('derivacionTriaje').checked;
    document.getElementById('columnaAreaCategoria').classList.toggle('d-none', conTriaje);
}

function abrirFormulario(categoria) {
    idCategoriaEditada = categoria ? categoria.idCategoria : null;
    document.getElementById('formularioCategoria').reset();
    document.getElementById('alertaCategoria').classList.add('d-none');
    document.getElementById('tituloModalCategoria').textContent = categoria ? 'Editar categoría' : 'Nueva categoría';
    document.getElementById('notaEdicionCategoria').classList.toggle('d-none', !categoria);
    if (categoria) {
        document.getElementById('nombreCategoria').value = categoria.nombre;
        document.getElementById('descripcionCategoria').value = categoria.descripcion || '';
        document.getElementById(categoria.requiereTriaje ? 'derivacionTriaje' : 'derivacionArea').checked = true;
        document.getElementById('areaCategoria').value = categoria.idArea || '';
    }
    actualizarCampoArea();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCategoria')).show();
}

async function guardarCategoria(evento) {
    evento.preventDefault();
    const alerta = document.getElementById('alertaCategoria');
    const boton = document.getElementById('botonGuardarCategoria');
    alerta.classList.add('d-none');
    const requiereTriaje = document.getElementById('derivacionTriaje').checked;
    const cuerpo = {
        nombre: document.getElementById('nombreCategoria').value,
        descripcion: document.getElementById('descripcionCategoria').value,
        requiereTriaje,
        idArea: requiereTriaje ? null : document.getElementById('areaCategoria').value || null
    };
    boton.disabled = true;
    try {
        await apiCliente.llamar(idCategoriaEditada ? `/api/internos/categorias/${idCategoriaEditada}` : '/api/internos/categorias', {
            metodo: idCategoriaEditada ? 'PUT' : 'POST',
            autenticado: true,
            cuerpo
        });
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalCategoria')).hide();
        mostrarMensaje('exitoCategorias', idCategoriaEditada ? 'Categoría actualizada.' : 'Categoría creada.');
        await cargarCategorias();
    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
    } finally {
        boton.disabled = false;
    }
}

async function cambiarEstado(accion, idCategoria) {
    const categoria = listaCategorias.find((c) => c.idCategoria === idCategoria);
    if (accion === 'desactivar' &&
        !confirm(`¿Desactivar "${categoria.nombre}"? Ya no aparecerá en el registro; sus ${categoria.reclamos} reclamo(s) se conservan.`)) {
        return;
    }
    try {
        await apiCliente.llamar(`/api/internos/categorias/${idCategoria}/${accion}`, { metodo: 'POST', autenticado: true });
        mostrarMensaje('exitoCategorias', accion === 'desactivar' ? `Se desactivó "${categoria.nombre}".` : `Se reactivó "${categoria.nombre}".`);
        await cargarCategorias();
    } catch (error) {
        mostrarMensaje('alertaCategorias', error.message);
    }
}

async function iniciarCategorias() {
    const areas = await apiCliente.llamar('/api/internos/areas', { autenticado: true });
    document.getElementById('areaCategoria').innerHTML = '<option value="">Seleccione un área</option>' + areas
        .map((a) => `<option value="${a.idArea}">${apiCliente.escapar(a.nombre)}</option>`).join('');
    await cargarCategorias();
}

if (usuarioCategorias) {
    document.getElementById('botonNuevaCategoria').addEventListener('click', () => abrirFormulario(null));
    document.getElementById('derivacionArea').addEventListener('change', actualizarCampoArea);
    document.getElementById('derivacionTriaje').addEventListener('change', actualizarCampoArea);
    document.getElementById('formularioCategoria').addEventListener('submit', guardarCategoria);
    document.getElementById('buscarCategoria').addEventListener('input', dibujarCategorias);
    document.getElementById('cuerpoCategorias').addEventListener('click', (evento) => {
        const boton = evento.target.closest('button[data-accion]');
        if (!boton) {
            return;
        }
        const idCategoria = Number(boton.dataset.id);
        if (boton.dataset.accion === 'editar') {
            abrirFormulario(listaCategorias.find((c) => c.idCategoria === idCategoria));
        } else {
            cambiarEstado(boton.dataset.accion, idCategoria);
        }
    });
    iniciarCategorias().catch((error) => mostrarMensaje('alertaCategorias', error.message));
}
