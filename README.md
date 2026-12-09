# Sistema Web de Gestión y Seguimiento de Reclamos (MVP)

Producto mínimo viable del proyecto universitario **Sistema Web de Gestión y Seguimiento de Reclamos para el Banco Falabella Perú** (curso Análisis y Diseño de Sistemas de Información, grupo 2). Demuestra los patrones **Capas + MVC + DAO** y la conexión a **MySQL** con JavaScript (Node.js), según el informe APF3 (apartado 3.8.1).

> Proyecto académico. Todos los datos de prueba son **ficticios** y no usa logotipos ni datos reales del banco.

## Requisitos

- Node.js LTS (se probó con v24)
- MySQL 8.0 o superior (por el collation `utf8mb4_0900_ai_ci` y las restricciones `CHECK`)
- Cliente `mysql` o MySQL Workbench (el script del esquema usa `DELIMITER`, por eso no se carga desde Node)

## Instalación

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Crear la base de datos con el esquema:
   ```bash
   mysql -u root -p --default-character-set=utf8mb4 < sql/esquema.sql
   ```
3. Copiar `.env.example` a `.env` y completar los valores (usuario y clave de MySQL, `JWT_SECRETO`).
   Si la clave contiene `#`, escríbela entre comillas: `BD_CLAVE="mi#clave"`.
4. Cargar los datos de prueba (ver la sección siguiente):
   ```bash
   npm run poblar
   ```
5. Iniciar el servidor:
   ```bash
   npm start        # o: npm run dev  (reinicia al guardar, usa node --watch)
   ```
6. Abrir `http://localhost:3000` (portal público) o `http://localhost:3000/panel` (personal).

## Datos de prueba

Todos los datos son **ficticios** (`-- DATOS FICTICIOS DE PRUEBA` en el script) y las fechas son relativas al día en que se cargan.

**Orden de ejecución** (siempre sobre una base recién creada):

1. `sql/esquema.sql`: crea la base, los roles y la categoría "Otros".
2. `npm run poblar`: ejecuta `sql/datos_prueba_completos.sql` en una transacción y crea los archivos de evidencia (PDF y JPG pequeños con el texto "Evidencia de prueba") en `almacen_evidencias/`.

Para empezar de cero, vuelve a ejecutar el paso 1, que necesita antes `DROP DATABASE sgsr_reclamos;`, y luego el paso 2. Si la base ya tiene usuarios, `npm run poblar` se detiene y no duplica datos.

También puedes ejecutar `sql/datos_prueba_completos.sql` en Workbench. En ese caso las filas de `evidencia` se crean, pero sus archivos no existen, y al abrir una evidencia el panel muestra "El archivo no está disponible".

**Contenido:**

- 4 áreas: Tarjetas, Créditos, Cuentas y Seguros.
- 7 categorías: 6 con derivación a un área y "Otros", que va a triaje.
- 31 reclamos registrados en las últimas 6 semanas:
  - Están los 7 estados, con 3 a 9 reclamos cada uno.
  - Hay reclamos de los canales WEB y PRESENCIAL.
  - Hay 6 vencidos y 4 que vencen en los próximos 3 días hábiles o menos.
  - Hay 9 cerrados: 3 por cada resultado del dictamen.
  - Hay respuestas OBSERVADA y luego APROBADA.
  - Hay subsanaciones pendientes y subsanaciones ya atendidas.
- Cada reclamo tiene un historial coherente con su estado: acciones en orden y fechas crecientes.
- Los reclamos en estado REGISTRADO representan casos aún sin derivar. En el sistema real ese estado dura solo un instante, porque el registro deriva el reclamo en la misma transacción.

Los códigos de seguimiento de prueba terminan en `-PRB001` … `-PRB031`. Para consultar uno en el portal, busca su documento:

```sql
SELECT r.codigo_seguimiento, r.estado, rc.numero_documento
FROM reclamo r JOIN reclamante rc USING (id_reclamo) ORDER BY r.id_reclamo;
```

### Usuarios de prueba (ficticios, contraseña `Clave123*`)

| Rol | Correo | Área |
|---|---|---|
| Administrador del Sistema | admin@ejemplo.com | - |
| Supervisor de Cumplimiento | supervisor@ejemplo.com | - |
| Analista de Triaje | triaje@ejemplo.com | - |
| Asesor de Atención | asesor@ejemplo.com | - |
| Analista Resolutor | resolutor.tarjetas@ejemplo.com | Tarjetas |
| Analista Resolutor | resolutor.creditos@ejemplo.com | Créditos |
| Analista Resolutor | resolutor.cuentas@ejemplo.com | Cuentas |
| Asesor de Atención (**inactivo**, no puede iniciar sesión) | inactivo@ejemplo.com | - |

El área Seguros no tiene un resolutor asignado, por eso sus reclamos se quedan en estado Asignado.

### Correo (opcional)

Si las variables `SMTP_*` y `CORREO_REMITENTE` están vacías, `servicioCorreo` no envía nada y devuelve `{ enviado: false, detalle: 'Correo no configurado' }`. El resultado (enviado, fallido u omitido) se anota en el historial del reclamo y nunca impide el registro ni el cierre.

Para usar Gmail:

1. En la cuenta remitente, activa la verificación en 2 pasos.
2. Crea una **contraseña de aplicación** en https://myaccount.google.com/apppasswords.
3. Escribe en `.env` (nunca en `.env.example`) estas variables: `SMTP_HOST=smtp.gmail.com`, `SMTP_PUERTO=587`, `SMTP_USUARIO=<cuenta>`, `SMTP_CLAVE=<contraseña de aplicación sin espacios>` y `CORREO_REMITENTE="Sistema de Reclamos <cuenta>"`.

**Modo prueba:** si `CORREO_DESTINO_PRUEBA` tiene valor, todos los correos se envían solo a esa dirección, y el asunto indica cuál era el destinatario original. Úsalo siempre con los datos ficticios, porque sus correos `@ejemplo.com` podrían existir.

### Zona horaria

Node (`process.env.TZ`) y cada conexión de MySQL (`SET time_zone = '-05:00'`) se fijan en hora de Perú, en `src/config/conexionBD.js`. Así las fechas son coherentes aunque el servidor esté en otra zona horaria.

## Distribución

Paquete que se entrega para instalar el sistema en producción:

- Código: `src/`, `public/`, `package.json` y `package-lock.json`.
- `sql/esquema.sql`: crea la base, las tablas, los triggers, los roles y la categoría "Otros".
- `sql/datos_iniciales.sql`: crea solo la cuenta del Administrador del Sistema, con contraseña temporal.
- `.env.example`: plantilla de configuración.
- `docs/manual_instalacion.md`: requisitos, instalación, publicación, respaldo y actualización.
- `docs/manual_usuario.md`: uso del sistema por perfil y estados del reclamo.

`sql/datos_prueba_completos.sql` y `npm run poblar` son solo para la demostración; no se ejecutan en producción.

No se entregan `node_modules/` (se instala con `npm ci --omit=dev`), `.env` (contiene claves) ni `almacen_evidencias/` (contiene archivos de reclamantes).

## Relación entre carpetas y patrones

| Patrón | Carpeta | Responsabilidad |
|---|---|---|
| **Vista** | `public/` | HTML5, CSS3, JavaScript con `fetch` y Bootstrap 5 (CDN). Portal público y panel del personal |
| **Controlador** | `src/controllers/` (+ `src/routes/`, `src/middlewares/`) | Reciben la petición HTTP y llaman a un servicio. Nunca llaman a un DAO |
| **Modelo** | `src/models/` + `src/services/` | Entidades y reglas de negocio (transiciones de estado, validaciones, plazos, transacciones) |
| **DAO** | `src/dao/` | Único lugar con sentencias SQL (parametrizadas con `?`, mysql2/promise). Un archivo por tabla |

Flujo de una petición: `public/js` → `routes` → `middlewares` → `controllers` → `services` (+ `models`) → `dao` → MySQL.

Las operaciones que escriben en varias tablas van en una transacción (`ejecutarTransaccion` en `src/config/conexionBD.js`); la conexión se pasa como último parámetro a cada DAO y, si no se pasa, el DAO usa el pool.

## Casos de uso

| CU | Descripción | Actor | Vista |
|---|---|---|---|
| CU01 | Registrar reclamo: portal público (canal WEB) o registro asistido (canal PRESENCIAL) | Cliente, Asesor de Atención | `portal/registro.html`, `panel/registro-asistido.html` |
| CU02 | Consultar reclamo con código + documento y, si está cerrado, descargar la respuesta visada en PDF (RF09) | Cliente | `portal/consulta.html` |
| CU03 | Subsanar observación adjuntando PDF o JPG (máx. 5 MB) | Cliente | `portal/consulta.html` |
| CU04 | Iniciar sesión (JWT con `idUsuario`, `rol`, `idArea`) | Personal interno | `panel/login.html` |
| CU05 | Bandeja y consulta por criterios, con alcance por rol | Personal interno | `panel/bandeja.html` |
| CU06 | Derivar un reclamo de "Otros" a un área resolutora | Analista de Triaje | `panel/bandeja.html` (botón "Derivar") |
| CU07 | Atender reclamo | Analista Resolutor | `panel/atencion.html` |
| CU08 | Solicitar subsanación al cliente | Analista Resolutor | `panel/atencion.html` |
| CU09 | Registrar respuesta | Analista Resolutor | `panel/respuesta.html` |
| CU10 | Visar respuesta (aprobar o devolver) | Supervisor de Cumplimiento | `panel/visado.html` |
| CU11 | Reportes por categoría y estado, tiempos de atención y vencimientos, con exportación a CSV | Supervisor, Administrador | `panel/reportes.html` |
| CU12 | Administrar usuarios y roles (crear, modificar, desactivar o reactivar) | Administrador | `panel/usuarios.html` |
| CU13 | Actualizar categorías y su regla de derivación (crear, modificar, desactivar o reactivar) | Administrador | `panel/categorias.html` |

## Reglas de negocio implementadas

- Estados y transiciones en `src/models/Reclamo.js`; una transición no permitida lanza `ErrorNegocio` (HTTP 409).
- Cada cambio de estado se anota en `historial_reclamo` dentro de la misma transacción (el esquema impide modificar o borrar el historial).
- Código de seguimiento `RCL-AAAAMMDD-XXXXXX`; si choca con la clave única se reintenta.
- `fecha_vencimiento` = 15 días hábiles (lunes a viernes). Es un **supuesto del proyecto**, configurable en `DIAS_HABILES_PLAZO` de `src/services/servicioPlazo.js`.
- Evidencias: solo PDF o JPG, máximo 5 MB por archivo (hasta 5 archivos); se guardan en `almacen_evidencias/` y la BD guarda solo la ruta. Si el registro falla, se hace rollback y se borran los archivos ya guardados.
- La validación del formulario se hace en el navegador y se repite en el servidor; no se consulta ningún servicio externo para validar la identidad.
- La consulta pública responde con un mensaje genérico si falla el código o el documento, y no expone datos internos del personal.
- **Eliminación lógica:** los usuarios y las categorías se desactivan, no se borran. Una categoría inactiva no aparece en el registro, pero sus reclamos se conservan. El Administrador no puede desactivar su propia cuenta ni quitarse el rol de Administrador.
- **Sesión:** una cuenta desactivada pierde la sesión de inmediato, porque `verificarToken` comprueba en cada petición que el usuario siga activo.
- **Categorías:** respetan `ck_categoria_derivacion`. Una categoría con triaje no tiene área; una sin triaje tiene un área activa.
- **Subsanación:** solo puede haber una solicitud pendiente por reclamo. Si la subsanación del cliente falla, se hace rollback y se borran los archivos ya guardados.
- **Reportes:** solo muestran datos agregados o el código de seguimiento, nunca datos del reclamante. El periodo se filtra por la fecha de registro. Los tiempos de atención se miden en días calendario entre el registro y el cierre.
- Errores de negocio: `ErrorNegocio(mensaje, codigoHttp)` gestionado por `manejarErrores.js`, que responde `{ mensaje }`.

## Estructura

```
.
├── .env.example
├── package.json
├── README.md
├── sql/            esquema.sql, datos_iniciales.sql y datos_prueba_completos.sql (ficticios)
├── docs/           manual_instalacion.md, manual_usuario.md y prototipos_vistas_APF2.pdf
├── almacen_evidencias/   (ignorada por git, salvo .gitkeep)
├── public/         portal/, panel/, css/, js/   (Vista)
└── src/            servidor.js, app.js, config/, routes/, middlewares/,
                    controllers/, services/, models/, dao/, scripts/
```
