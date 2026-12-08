// Registro de reclamo en el portal público (P02 y P03)
const MENSAJES_CORREO = {
    enviado: 'Te enviamos el código de seguimiento a tu correo electrónico.',
    fallido: 'No pudimos enviar el correo, pero tu reclamo se registró correctamente y puedes consultarlo con este código.',
    omitido: 'No se envió un correo electrónico. Tu reclamo se registró correctamente y puedes consultarlo con este código.'
};

function mostrarConfirmacion(resultado, datos) {
    document.getElementById('vistaFormulario').classList.add('d-none');
    document.getElementById('vistaConfirmacion').classList.remove('d-none');

    const codigo = resultado.codigoSeguimiento;
    document.getElementById('codigoGenerado').textContent = codigo;
    document.getElementById('fechaRegistroTexto').textContent =
        `Registrado el ${apiCliente.formatearFecha(new Date().toISOString().slice(0, 10))} a las ` +
        new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });
    document.getElementById('enlaceConsulta').href = `consulta.html?codigo=${encodeURIComponent(codigo)}`;

    const mensajeCorreo = datos.correo
        ? MENSAJES_CORREO[resultado.correo]
        : 'No registraste un correo electrónico. Tu reclamo se registró correctamente y puedes consultarlo con este código.';
    document.getElementById('mensajeCorreo').textContent = mensajeCorreo;

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('botonCopiar').addEventListener('click', async (evento) => {
    const boton = evento.currentTarget;
    try {
        await navigator.clipboard.writeText(document.getElementById('codigoGenerado').textContent);
        boton.innerHTML = '<i class="bi bi-check2"></i> Código copiado';
    } catch (error) {
        boton.textContent = 'Copia el código manualmente';
    }
});

formularioReclamo.iniciar({
    rutaCategorias: '/api/publico/categorias',
    rutaEnvio: '/api/publico/reclamos',
    autenticado: false,
    alExito: mostrarConfirmacion
});
