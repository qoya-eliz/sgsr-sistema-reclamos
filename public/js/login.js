// Inicio de sesión del personal (P09)
const usuarioActivo = apiCliente.obtenerUsuario();
if (apiCliente.obtenerToken() && usuarioActivo) {
    window.location.href = panel.paginaInicial(usuarioActivo.rol);
}

document.getElementById('botonVerClave').addEventListener('click', () => {
    const campo = document.getElementById('contrasena');
    const mostrar = campo.type === 'password';
    campo.type = mostrar ? 'text' : 'password';
    document.querySelector('#botonVerClave i').className = mostrar ? 'bi bi-eye-slash' : 'bi bi-eye';
});

document.getElementById('formularioInicioSesion').addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const alerta = document.getElementById('alertaSesion');
    const boton = document.getElementById('botonIngresar');
    alerta.classList.add('d-none');

    const correo = document.getElementById('correo').value.trim();
    const contrasena = document.getElementById('contrasena').value;
    if (!correo || !contrasena) {
        alerta.textContent = 'Ingresa tu correo institucional y tu contraseña.';
        alerta.classList.remove('d-none');
        return;
    }

    boton.disabled = true;
    try {
        const resultado = await apiCliente.llamar('/api/autenticacion/inicio-sesion', {
            metodo: 'POST',
            cuerpo: { correo, contrasena }
        });
        apiCliente.guardarSesion(resultado.token, resultado.usuario);
        window.location.href = panel.paginaInicial(resultado.usuario.rol);
    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
        boton.disabled = false;
    }
});
