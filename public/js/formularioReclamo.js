// Lógica compartida del formulario de reclamo (portal público y registro asistido)
const formularioReclamo = {
    FORMATO_DOCUMENTO: {
        DNI: /^\d{8}$/,
        CE: /^[A-Z0-9]{9,12}$/,
        PASAPORTE: /^[A-Z0-9]{6,12}$/,
        RUC: /^\d{11}$/
    },
    FORMATO_CORREO: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    FORMATO_TELEFONO: /^[0-9+\-\s()]{6,20}$/,
    TAMANO_MAXIMO: 5 * 1024 * 1024,
    MAXIMO_ARCHIVOS: 5,
    CAMPOS: [
        'tipoDocumento', 'numeroDocumento', 'nombresRazonSocial', 'apellidos', 'correo', 'telefono',
        'productoServicio', 'idCategoria', 'canalIncidencia', 'descripcion'
    ],

    archivos: [],
    config: null,

    // config: { rutaCategorias, rutaEnvio, autenticado, alExito(resultado, datos) }
    iniciar(config) {
        this.config = config;
        this.archivos = [];
        this.cargarCategorias();

        document.getElementById('formularioReclamo').addEventListener('submit', (evento) => {
            evento.preventDefault();
            this.enviar();
        });
        document.getElementById('botonLimpiar')?.addEventListener('click', () => this.limpiar());

        const zona = document.getElementById('zonaArchivos');
        const entrada = document.getElementById('entradaArchivos');
        zona.addEventListener('click', () => entrada.click());
        // Enter y Espacio abren el selector
        zona.addEventListener('keydown', (evento) => {
            if (evento.key === 'Enter' || evento.key === ' ') {
                evento.preventDefault();
                entrada.click();
            }
        });
        entrada.addEventListener('change', () => {
            this.agregarArchivos(entrada.files);
            entrada.value = '';
        });
        zona.addEventListener('dragover', (evento) => {
            evento.preventDefault();
            zona.classList.add('arrastrando');
        });
        zona.addEventListener('dragleave', () => zona.classList.remove('arrastrando'));
        zona.addEventListener('drop', (evento) => {
            evento.preventDefault();
            zona.classList.remove('arrastrando');
            this.agregarArchivos(evento.dataTransfer.files);
        });
    },

    async cargarCategorias() {
        const selector = document.getElementById('idCategoria');
        try {
            const categorias = await apiCliente.llamar(this.config.rutaCategorias, { autenticado: this.config.autenticado });
            selector.innerHTML = '<option value="">Selecciona</option>' + categorias
                .map((c) => `<option value="${c.idCategoria}">${apiCliente.escapar(c.nombre)}</option>`)
                .join('');
        } catch (error) {
            this.mostrarAlerta(error.message);
        }
    },

    valor(campo) {
        return document.getElementById(campo).value.trim();
    },

    // La misma validación se repite en el servidor
    validar() {
        const errores = {};
        const tipo = this.valor('tipoDocumento');
        const numero = this.valor('numeroDocumento').toUpperCase();
        if (!this.FORMATO_DOCUMENTO[tipo]) {
            errores.tipoDocumento = 'Selecciona un tipo de documento';
        }
        if (!numero) {
            errores.numeroDocumento = 'Ingresa el número de documento';
        } else if (this.FORMATO_DOCUMENTO[tipo] && !this.FORMATO_DOCUMENTO[tipo].test(numero)) {
            errores.numeroDocumento = `El número no tiene el formato de un ${tipo}`;
        }
        if (!this.valor('nombresRazonSocial')) {
            errores.nombresRazonSocial = 'Ingresa los nombres o la razón social';
        }
        const correo = this.valor('correo');
        if (correo && !this.FORMATO_CORREO.test(correo)) {
            errores.correo = 'Ingresa un correo válido';
        }
        const telefono = this.valor('telefono');
        if (telefono && !this.FORMATO_TELEFONO.test(telefono)) {
            errores.telefono = 'Ingresa un número de teléfono válido';
        }
        if (!this.valor('productoServicio')) {
            errores.productoServicio = 'Selecciona el producto o servicio';
        }
        if (!this.valor('idCategoria')) {
            errores.idCategoria = 'Selecciona una categoría';
        }
        if (!this.valor('canalIncidencia')) {
            errores.canalIncidencia = 'Selecciona el canal donde ocurrió el problema';
        }
        if (!this.valor('descripcion')) {
            errores.descripcion = 'Describe el reclamo y la solución solicitada';
        }
        return errores;
    },

    mostrarErrores(errores) {
        for (const campo of this.CAMPOS) {
            const control = document.getElementById(campo);
            const mensaje = document.getElementById(`error-${campo}`);
            control.classList.toggle('is-invalid', Boolean(errores[campo]));
            mensaje.textContent = errores[campo] || '';
        }
    },

    mostrarAlerta(mensaje) {
        const alerta = document.getElementById('alertaFormulario');
        alerta.textContent = mensaje;
        alerta.classList.toggle('d-none', !mensaje);
    },

    agregarArchivos(lista) {
        const errorEvidencias = document.getElementById('error-evidencias');
        errorEvidencias.textContent = '';
        for (const archivo of lista) {
            const nombre = archivo.name.toLowerCase();
            const esPdf = archivo.type === 'application/pdf' && nombre.endsWith('.pdf');
            const esJpg = archivo.type === 'image/jpeg' && (nombre.endsWith('.jpg') || nombre.endsWith('.jpeg'));
            if (!esPdf && !esJpg) {
                errorEvidencias.textContent = `"${archivo.name}": solo se permiten archivos PDF o JPG`;
                continue;
            }
            if (archivo.size > this.TAMANO_MAXIMO) {
                errorEvidencias.textContent = `"${archivo.name}" supera el máximo de 5 MB`;
                continue;
            }
            if (this.archivos.length >= this.MAXIMO_ARCHIVOS) {
                errorEvidencias.textContent = `Puedes adjuntar como máximo ${this.MAXIMO_ARCHIVOS} archivos`;
                break;
            }
            this.archivos.push(archivo);
        }
        this.dibujarArchivos();
    },

    dibujarArchivos() {
        const contenedor = document.getElementById('listaArchivos');
        contenedor.innerHTML = this.archivos.map((archivo, indice) => `
            <div class="archivo">
                <span><i class="bi bi-paperclip"></i> ${apiCliente.escapar(archivo.name)}
                    <span class="texto-suave">(${apiCliente.formatearTamano(archivo.size)})</span></span>
                <button type="button" class="btn btn-sm btn-link text-danger p-0" data-indice="${indice}"
                    aria-label="Quitar archivo"><i class="bi bi-x-lg"></i></button>
            </div>`).join('');
        contenedor.querySelectorAll('button').forEach((boton) => {
            boton.addEventListener('click', () => {
                this.archivos.splice(Number(boton.dataset.indice), 1);
                this.dibujarArchivos();
            });
        });
    },

    limpiar() {
        document.getElementById('formularioReclamo').reset();
        this.archivos = [];
        this.dibujarArchivos();
        this.mostrarErrores({});
        this.mostrarAlerta('');
        document.getElementById('error-evidencias').textContent = '';
    },

    async enviar() {
        this.mostrarAlerta('');
        const errores = this.validar();
        this.mostrarErrores(errores);
        if (Object.keys(errores).length > 0) {
            document.querySelector('.is-invalid')?.focus();
            return;
        }

        const datos = new FormData();
        for (const campo of this.CAMPOS) {
            datos.append(campo, this.valor(campo));
        }
        this.archivos.forEach((archivo) => datos.append('evidencias', archivo));

        const boton = document.getElementById('botonEnviar');
        boton.disabled = true;
        try {
            const resultado = await apiCliente.llamar(this.config.rutaEnvio, {
                metodo: 'POST',
                cuerpo: datos,
                autenticado: this.config.autenticado
            });
            const selector = document.getElementById('idCategoria');
            this.config.alExito(resultado, {
                correo: this.valor('correo'),
                productoServicio: this.valor('productoServicio'),
                categoria: selector.options[selector.selectedIndex].text
            });
        } catch (error) {
            this.mostrarAlerta(error.message);
        } finally {
            boton.disabled = false;
        }
    }
};
