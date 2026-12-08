// CU12: administración de usuarios y roles
const usuarioAdministrador = panel.iniciar({
    roles: [panel.ROLES.ADMINISTRADOR],
    opcionActiva: 'usuarios',
    miga: ['Administración', 'Usuarios y roles']
});

const NOMBRE_ROL_RESOLUTOR = 'Analista Resolutor';
let listaUsuarios = [];
let listaRoles = [];
let idUsuarioEditado = null;

function mostrarMensaje(id, texto) {
    ['alertaUsuarios', 'exitoUsuarios'].forEach((otro) => document.getElementById(otro).classList.add('d-none'));
    const elemento = document.getElementById(id);
    elemento.textContent = texto;
    elemento.classList.remove('d-none');
}

function dibujarUsuarios() {
    const filtro = document.getElementById('buscarUsuario').value.trim().toLowerCase();
    const visibles = listaUsuarios.filter((u) =>
        `${u.nombres} ${u.apellidos} ${u.correo}`.toLowerCase().includes(filtro));
    document.getElementById('tituloUsuarios').textContent = `Usuarios (${visibles.length})`;
    document.getElementById('cuerpoUsuarios').innerHTML = visibles.length ? visibles.map((u) => {
        const esPropio = u.idUsuario === usuarioAdministrador.idUsuario;
        const estado = u.activo
            ? '<span class="insignia insignia-activo">Activo</span>'
            : '<span class="insignia insignia-inactivo">Inactivo</span>';
        const botonEstado = u.activo
            ? `<button type="button" class="btn btn-outline-danger btn-sm" data-accion="desactivar" data-id="${u.idUsuario}"
                ${esPropio ? 'disabled title="No puede desactivar su propia cuenta"' : ''}><i class="bi bi-person-x"></i> Desactivar</button>`
            : `<button type="button" class="btn btn-contorno btn-sm" data-accion="reactivar" data-id="${u.idUsuario}"><i class="bi bi-person-check"></i> Reactivar</button>`;
        return `<tr>
            <td class="fw-semibold">${apiCliente.escapar(`${u.nombres} ${u.apellidos}`)}${esPropio ? ' <span class="small texto-suave">(tú)</span>' : ''}</td>
            <td>${apiCliente.escapar(u.correo)}</td>
            <td>${apiCliente.escapar(u.nombreRol)}</td>
            <td>${apiCliente.escapar(u.area || '-')}</td>
            <td>${estado}</td>
            <td class="text-nowrap">
                <button type="button" class="btn btn-contorno btn-sm" data-accion="editar" data-id="${u.idUsuario}"><i class="bi bi-pencil"></i> Editar</button>
                ${botonEstado}
            </td>
        </tr>`;
    }).join('') : '<tr><td colspan="6" class="text-center texto-suave py-4">No se encontraron usuarios.</td></tr>';
}

async function cargarUsuarios() {
    listaUsuarios = await apiCliente.llamar('/api/internos/usuarios', { autenticado: true });
    dibujarUsuarios();
}

// El área solo aplica al Analista Resolutor
function actualizarCampoArea() {
    const rol = listaRoles.find((r) => String(r.idRol) === document.getElementById('rolUsuario').value);
    const esResolutor = rol && rol.nombre === NOMBRE_ROL_RESOLUTOR;
    document.getElementById('columnaAreaUsuario').classList.toggle('d-none', !esResolutor);
    if (!esResolutor) {
        document.getElementById('areaUsuario').value = '';
    }
}

function abrirFormulario(usuario) {
    idUsuarioEditado = usuario ? usuario.idUsuario : null;
    document.getElementById('formularioUsuario').reset();
    document.getElementById('alertaUsuario').classList.add('d-none');
    document.getElementById('tituloModalUsuario').textContent = usuario ? 'Editar usuario' : 'Nuevo usuario';
    document.getElementById('columnaClaveUsuario').classList.toggle('d-none', Boolean(usuario));
    if (usuario) {
        document.getElementById('nombresUsuario').value = usuario.nombres;
        document.getElementById('apellidosUsuario').value = usuario.apellidos;
        document.getElementById('correoUsuario').value = usuario.correo;
        document.getElementById('rolUsuario').value = usuario.idRol;
        document.getElementById('areaUsuario').value = usuario.idArea || '';
    }
    actualizarCampoArea();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalUsuario')).show();
}

async function guardarUsuario(evento) {
    evento.preventDefault();
    const alerta = document.getElementById('alertaUsuario');
    const boton = document.getElementById('botonGuardarUsuario');
    alerta.classList.add('d-none');
    const cuerpo = {
        nombres: document.getElementById('nombresUsuario').value,
        apellidos: document.getElementById('apellidosUsuario').value,
        correo: document.getElementById('correoUsuario').value,
        idRol: document.getElementById('rolUsuario').value,
        idArea: document.getElementById('areaUsuario').value || null
    };
    if (!idUsuarioEditado) {
        cuerpo.contrasena = document.getElementById('claveUsuario').value;
    }
    boton.disabled = true;
    try {
        await apiCliente.llamar(idUsuarioEditado ? `/api/internos/usuarios/${idUsuarioEditado}` : '/api/internos/usuarios', {
            metodo: idUsuarioEditado ? 'PUT' : 'POST',
            autenticado: true,
            cuerpo
        });
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalUsuario')).hide();
        mostrarMensaje('exitoUsuarios', idUsuarioEditado ? 'Usuario actualizado.' : 'Usuario creado.');
        await cargarUsuarios();
    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
    } finally {
        boton.disabled = false;
    }
}

async function cambiarEstado(accion, idUsuario) {
    const usuario = listaUsuarios.find((u) => u.idUsuario === idUsuario);
    const nombre = `${usuario.nombres} ${usuario.apellidos}`;
    if (accion === 'desactivar' && !confirm(`¿Desactivar la cuenta de ${nombre}? Ya no podrá iniciar sesión.`)) {
        return;
    }
    try {
        await apiCliente.llamar(`/api/internos/usuarios/${idUsuario}/${accion}`, { metodo: 'POST', autenticado: true });
        mostrarMensaje('exitoUsuarios', accion === 'desactivar' ? `Se desactivó a ${nombre}.` : `Se reactivó a ${nombre}.`);
        await cargarUsuarios();
    } catch (error) {
        mostrarMensaje('alertaUsuarios', error.message);
    }
}

async function iniciarUsuarios() {
    const [roles, areas] = await Promise.all([
        apiCliente.llamar('/api/internos/roles', { autenticado: true }),
        apiCliente.llamar('/api/internos/areas', { autenticado: true })
    ]);
    listaRoles = roles;
    document.getElementById('rolUsuario').innerHTML = '<option value="">Seleccione un rol</option>' + roles
        .map((r) => `<option value="${r.idRol}">${apiCliente.escapar(r.nombre)}</option>`).join('');
    document.getElementById('areaUsuario').innerHTML = '<option value="">Seleccione un área</option>' + areas
        .map((a) => `<option value="${a.idArea}">${apiCliente.escapar(a.nombre)}</option>`).join('');
    await cargarUsuarios();
}

if (usuarioAdministrador) {
    document.getElementById('botonNuevoUsuario').addEventListener('click', () => abrirFormulario(null));
    document.getElementById('rolUsuario').addEventListener('change', actualizarCampoArea);
    document.getElementById('formularioUsuario').addEventListener('submit', guardarUsuario);
    document.getElementById('buscarUsuario').addEventListener('input', dibujarUsuarios);
    document.getElementById('cuerpoUsuarios').addEventListener('click', (evento) => {
        const boton = evento.target.closest('button[data-accion]');
        if (!boton) {
            return;
        }
        const idUsuario = Number(boton.dataset.id);
        if (boton.dataset.accion === 'editar') {
            abrirFormulario(listaUsuarios.find((u) => u.idUsuario === idUsuario));
        } else {
            cambiarEstado(boton.dataset.accion, idUsuario);
        }
    });
    iniciarUsuarios().catch((error) => mostrarMensaje('alertaUsuarios', error.message));
}
