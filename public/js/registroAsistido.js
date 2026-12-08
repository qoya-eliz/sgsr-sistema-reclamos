// Registro asistido del Asesor de Atención (P10 y P11)
const usuarioAsesor = panel.iniciar({
    roles: [panel.ROLES.ASESOR],
    opcionActiva: 'registro',
    miga: ['Atención al cliente', 'Registro asistido']
});

if (usuarioAsesor) {
    const nombreAsesor = `${usuarioAsesor.nombres} ${usuarioAsesor.apellidos}`;
    document.getElementById('responsableRegistro').textContent = nombreAsesor;

    function mostrarConfirmacion(resultado, datos) {
        document.getElementById('vistaFormulario').classList.add('d-none');
        document.getElementById('vistaConfirmacion').classList.remove('d-none');
        document.getElementById('codigoGenerado').textContent = resultado.codigoSeguimiento;
        document.getElementById('fechaRegistroTexto').textContent =
            `Registrado el ${apiCliente.formatearFechaHora(resultado.fechaRegistro).replace(' · ', ' a las ')}`;
        // Estado final tras la derivación
        document.getElementById('estadoConstancia').innerHTML = apiCliente.insigniaEstado(resultado.estado);
        document.getElementById('resumenRegistradoPor').textContent = nombreAsesor;
        document.getElementById('resumenProducto').textContent = datos.productoServicio;
        document.getElementById('resumenCategoria').textContent = datos.categoria;
        document.getElementById('mensajeCorreo').textContent = datos.correo
            ? `Resultado del correo al reclamante: ${resultado.correo}. El registro se completó correctamente.`
            : 'No se consignó correo electrónico. El registro se completó correctamente.';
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

    document.getElementById('botonOtroRegistro').addEventListener('click', () => {
        formularioReclamo.limpiar();
        document.getElementById('vistaConfirmacion').classList.add('d-none');
        document.getElementById('vistaFormulario').classList.remove('d-none');
    });

    formularioReclamo.iniciar({
        rutaCategorias: '/api/internos/categorias',
        rutaEnvio: '/api/internos/reclamos',
        autenticado: true,
        alExito: mostrarConfirmacion
    });
}
