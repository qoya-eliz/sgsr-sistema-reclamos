// CU06: derivación de reclamos desde la bandeja de triaje
let idReclamoDerivar = null;

async function abrirDerivacion(boton) {
    idReclamoDerivar = boton.dataset.id;
    document.getElementById('codigoDerivar').textContent = boton.dataset.codigo;
    document.getElementById('comentarioDerivar').value = '';
    document.getElementById('alertaDerivar').classList.add('d-none');

    // Solo áreas activas
    const areas = await apiCliente.llamar('/api/internos/areas', { autenticado: true });
    document.getElementById('areaDerivar').innerHTML = '<option value="">Seleccione un área</option>' + areas
        .map((a) => `<option value="${a.idArea}">${apiCliente.escapar(a.nombre)}</option>`).join('');
    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalDerivar')).show();
}

async function enviarDerivacion(evento) {
    evento.preventDefault();
    const alerta = document.getElementById('alertaDerivar');
    const boton = document.getElementById('botonDerivar');
    alerta.classList.add('d-none');
    boton.disabled = true;
    try {
        const resultado = await apiCliente.llamar(`/api/internos/reclamos/${idReclamoDerivar}/derivacion`, {
            metodo: 'POST',
            autenticado: true,
            cuerpo: {
                idArea: document.getElementById('areaDerivar').value,
                comentario: document.getElementById('comentarioDerivar').value
            }
        });
        bootstrap.Modal.getOrCreateInstance(document.getElementById('modalDerivar')).hide();
        const exito = document.getElementById('exitoBandeja');
        exito.textContent = `El reclamo ${resultado.codigoSeguimiento} fue derivado al área ${resultado.area}.`;
        exito.classList.remove('d-none');
        await buscar();
    } catch (error) {
        alerta.textContent = error.message;
        alerta.classList.remove('d-none');
        // Si cambió de estado, se refresca la bandeja
        await buscar();
    } finally {
        boton.disabled = false;
    }
}

if (usuarioBandeja && usuarioBandeja.rol === panel.ROLES.TRIAJE) {
    document.getElementById('cuerpoTabla').addEventListener('click', (evento) => {
        const boton = evento.target.closest('.boton-derivar');
        if (boton) {
            abrirDerivacion(boton).catch((error) => alert(error.message));
        }
    });
    document.getElementById('formularioDerivar').addEventListener('submit', enviarDerivacion);
}
