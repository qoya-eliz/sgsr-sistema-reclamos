# Sistema Web de Gestión y Seguimiento de Reclamos (SGSR)

![Node.js](https://img.shields.io/badge/Node.js-LTS-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?logo=mysql&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white)
![Pruebas](https://img.shields.io/badge/pruebas-11%20aprobadas-brightgreen)
![Estado](https://img.shields.io/badge/estado-MVP-blue)

Producto mínimo viable (MVP) del **Sistema Web de Gestión y Seguimiento de Reclamos para el Banco Falabella Perú**. Permite registrar un reclamo, derivarlo al área correcta, atenderlo, visar la respuesta y cerrarlo, con trazabilidad completa y control de plazos.

Proyecto del curso **Análisis y Diseño de Sistemas de Información** (Grupo 2). Implementa los patrones **Capas + MVC + DAO** y la conexión a **MySQL** con JavaScript (Node.js), según el informe APF3 (apartado 3.8.1).

> **Aviso:** es un proyecto exclusivamente académico. **Banco Falabella Perú no nos contrató, no patrocina ni respalda este trabajo, y no tiene ninguna relación con él.** El banco se usa solo como caso de estudio para el curso. Todos los datos de prueba son ficticios y no se usan logotipos ni datos reales del banco.

## Contenido

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Inicio rápido](#inicio-rápido)
- [Configuración](#configuración)
- [Datos y usuarios de prueba](#datos-y-usuarios-de-prueba)
- [Ciclo de vida del reclamo](#ciclo-de-vida-del-reclamo)
- [Casos de uso](#casos-de-uso)
- [Reglas de negocio](#reglas-de-negocio)
- [Pruebas](#pruebas)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Documentación](#documentación)
- [Convención de commits](#convención-de-commits)

## Características

- **Portal público** para registrar un reclamo (con evidencias en PDF o JPG), consultarlo con código y documento, subsanar observaciones y descargar la respuesta visada en PDF.
- **Panel del personal** con cinco perfiles y opciones según el rol: Asesor de Atención, Analista de Triaje, Analista Resolutor, Supervisor de Cumplimiento y Administrador.
- **Flujo completo** de registro, derivación, atención, observación, respuesta, visado y cierre.
- **Plazos automáticos:** vencimiento a 15 días hábiles desde el registro.
- **Trazabilidad:** cada cambio de estado queda en un historial que la base de datos no permite modificar ni borrar.
- **Reportes** por categoría y estado, tiempos de atención y vencimientos, con exportación a CSV.
- **Administración** de usuarios, roles y categorías con eliminación lógica.
- **Notificaciones por correo** opcionales, con modo de prueba para no escribir a direcciones reales.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Servidor | Node.js, Express 5 |
| Base de datos | MySQL 8.0+ (`mysql2/promise`, consultas parametrizadas) |
| Autenticación | JWT (`jsonwebtoken`) y contraseñas con `bcrypt` |
| Archivos y documentos | `multer` (evidencias), `pdfkit` (respuesta en PDF) |
| Correo | `nodemailer` |
| Interfaz | HTML5, CSS3, JavaScript con `fetch` y Bootstrap 5 (CDN) |
| Pruebas | Ejecutor nativo de Node (`node --test`) |

## Arquitectura

Patrones **Capas + MVC + DAO**. Flujo de una petición:

```
public/js → routes → middlewares → controllers → services (+ models) → dao → MySQL
```

| Patrón | Carpeta | Responsabilidad |
|---|---|---|
| **Vista** | `public/` | Portal público y panel del personal |
| **Controlador** | `src/controllers/`, `src/routes/`, `src/middlewares/` | Reciben la petición HTTP y llaman a un servicio. Nunca llaman a un DAO |
| **Modelo** | `src/models/`, `src/services/` | Entidades y reglas de negocio: transiciones de estado, validaciones, plazos y transacciones |
| **DAO** | `src/dao/` | Único lugar con SQL. Un archivo por tabla |

Las operaciones que escriben en varias tablas se ejecutan en una transacción (`ejecutarTransaccion` en `src/config/conexionBD.js`). Cada DAO recibe la conexión como último parámetro y, si no la recibe, usa el pool.

## Inicio rápido

### Requisitos

- Node.js LTS (probado con v24).
- MySQL 8.0 o superior, por el collation `utf8mb4_0900_ai_ci` y las restricciones `CHECK`.
- Cliente `mysql` o MySQL Workbench. El script del esquema usa `DELIMITER`, por eso no se carga desde Node.

### Instalación

```bash
# 1. Clonar e instalar dependencias
git clone https://github.com/qoya-eliz/analisis_prueba001.git
cd analisis_prueba001
npm install

# 2. Crear la base de datos (esquema, triggers, roles y categoría "Otros")
mysql -u root -p --default-character-set=utf8mb4 < sql/esquema.sql

# 3. Crear el archivo de configuración y completar sus valores
cp .env.example .env

# 4. Cargar datos de prueba (opcional, solo para demostración)
npm run poblar

# 5. Iniciar el servidor
npm start          # o: npm run dev  (reinicia al guardar)
```

Después abre:

| Dirección | Contenido |
|---|---|
| `http://localhost:3000` | Portal público |
| `http://localhost:3000/panel` | Panel del personal |

## Configuración

Copia `.env.example` a `.env` y completa los valores. El archivo `.env` está en `.gitignore` y **nunca debe subirse al repositorio**.

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `PUERTO` | Puerto del servidor | `3000` |
| `BD_HOST`, `BD_PUERTO` | Servidor y puerto de MySQL | `localhost`, `3306` |
| `BD_USUARIO`, `BD_CLAVE` | Credenciales de MySQL | — |
| `BD_NOMBRE` | Nombre de la base de datos | `sgsr_reclamos` |
| `JWT_SECRETO` | Clave para firmar los tokens | — |
| `JWT_EXPIRACION` | Duración de la sesión | `8h` |
| `SMTP_HOST`, `SMTP_PUERTO`, `SMTP_USUARIO`, `SMTP_CLAVE` | Servidor de correo (opcional) | — |
| `CORREO_REMITENTE` | Remitente de los correos (opcional) | — |
| `CORREO_DESTINO_PRUEBA` | Si tiene valor, todos los correos van solo a esa dirección | — |

Si la clave de MySQL contiene `#`, escríbela entre comillas: `BD_CLAVE="mi#clave"`.

<details>
<summary><strong>Correo con Gmail</strong></summary>

Si las variables `SMTP_*` y `CORREO_REMITENTE` están vacías, el sistema no envía correos y lo anota en el historial. Un fallo de correo nunca impide registrar ni cerrar un reclamo.

1. En la cuenta remitente, activa la verificación en 2 pasos.
2. Crea una **contraseña de aplicación** en <https://myaccount.google.com/apppasswords>.
3. En `.env`, define `SMTP_HOST=smtp.gmail.com`, `SMTP_PUERTO=587`, `SMTP_USUARIO=<cuenta>`, `SMTP_CLAVE=<contraseña de aplicación sin espacios>` y `CORREO_REMITENTE="Sistema de Reclamos <cuenta>"`.

**Modo prueba:** con `CORREO_DESTINO_PRUEBA` definido, todos los correos se envían solo a esa dirección y el asunto indica el destinatario original. Úsalo siempre con los datos ficticios.

</details>

**Zona horaria:** Node (`process.env.TZ`) y cada conexión de MySQL (`SET time_zone = '-05:00'`) se fijan en hora de Perú en `src/config/conexionBD.js`, para que las fechas sean coherentes aunque el servidor esté en otra zona.

## Datos y usuarios de prueba

Orden de ejecución, siempre sobre una base recién creada:

1. `sql/esquema.sql` crea la base, las tablas, los triggers, los roles y la categoría "Otros".
2. `npm run poblar` ejecuta `sql/datos_prueba_completos.sql` en una transacción y crea las evidencias de ejemplo en `almacen_evidencias/`.

Para empezar de cero, ejecuta `DROP DATABASE sgsr_reclamos;` y repite los dos pasos. Si la base ya tiene usuarios, `npm run poblar` se detiene y no duplica datos.

**Contenido de los datos de prueba:** 4 áreas, 7 categorías y 31 reclamos de las últimas 6 semanas, con los 7 estados, canales WEB y PRESENCIAL, casos vencidos y por vencer, y los tres resultados de dictamen. Los códigos de prueba terminan en `-PRB001` … `-PRB031`. Para consultar uno en el portal necesitas su documento:

```sql
SELECT r.codigo_seguimiento, r.estado, rc.numero_documento
FROM reclamo r JOIN reclamante rc USING (id_reclamo) ORDER BY r.id_reclamo;
```

**Usuarios de prueba** (ficticios, contraseña `Clave123*`):

| Rol | Correo | Área |
|---|---|---|
| Administrador del Sistema | admin@ejemplo.com | — |
| Supervisor de Cumplimiento | supervisor@ejemplo.com | — |
| Analista de Triaje | triaje@ejemplo.com | — |
| Asesor de Atención | asesor@ejemplo.com | — |
| Analista Resolutor | resolutor.tarjetas@ejemplo.com | Tarjetas |
| Analista Resolutor | resolutor.creditos@ejemplo.com | Créditos |
| Analista Resolutor | resolutor.cuentas@ejemplo.com | Cuentas |
| Asesor de Atención (**inactivo**, no puede ingresar) | inactivo@ejemplo.com | — |

El área Seguros no tiene resolutor asignado, por eso sus reclamos quedan en estado Asignado.

> **Producción:** `sql/datos_prueba_completos.sql` y `npm run poblar` son solo para demostración. En producción se usa `sql/datos_iniciales.sql`, que crea únicamente la cuenta del Administrador con contraseña temporal.

## Ciclo de vida del reclamo

```mermaid
stateDiagram-v2
    [*] --> REGISTRADO
    REGISTRADO --> EN_REVISION: categoría "Otros"
    REGISTRADO --> ASIGNADO: categoría con área
    EN_REVISION --> ASIGNADO: triaje deriva
    ASIGNADO --> EN_ATENCION
    EN_ATENCION --> EN_OBSERVACION: pide subsanación
    EN_OBSERVACION --> EN_ATENCION: cliente subsana
    EN_ATENCION --> RESPONDIDO: registra respuesta
    RESPONDIDO --> EN_ATENCION: supervisor devuelve
    RESPONDIDO --> CERRADO: supervisor aprueba
    CERRADO --> [*]
```

Las transiciones se validan en `src/models/Reclamo.js`; una transición no permitida lanza `ErrorNegocio` (HTTP 409).

## Casos de uso

| CU | Descripción | Actor |
|---|---|---|
| CU01 | Registrar reclamo, por el portal (canal WEB) o con registro asistido (canal PRESENCIAL) | Cliente, Asesor de Atención |
| CU02 | Consultar reclamo con código y documento; si está cerrado, descargar la respuesta visada en PDF | Cliente |
| CU03 | Subsanar una observación adjuntando PDF o JPG (máx. 5 MB) | Cliente |
| CU04 | Iniciar sesión (JWT con `idUsuario`, `rol` e `idArea`) | Personal interno |
| CU05 | Bandeja y consulta por criterios, con alcance según el rol | Personal interno |
| CU06 | Derivar un reclamo de "Otros" a un área resolutora | Analista de Triaje |
| CU07 | Atender reclamo | Analista Resolutor |
| CU08 | Solicitar subsanación al cliente | Analista Resolutor |
| CU09 | Registrar respuesta | Analista Resolutor |
| CU10 | Visar la respuesta (aprobar o devolver) | Supervisor de Cumplimiento |
| CU11 | Reportes por categoría y estado, tiempos y vencimientos, con exportación a CSV | Supervisor, Administrador |
| CU12 | Administrar usuarios y roles | Administrador |
| CU13 | Actualizar categorías y su regla de derivación | Administrador |

## Reglas de negocio

- **Historial inmutable:** cada cambio de estado se anota en `historial_reclamo` dentro de la misma transacción, y los triggers de la base impiden modificar o borrar esas filas.
- **Código de seguimiento:** formato `RCL-AAAAMMDD-XXXXXX`; si choca con la clave única, se reintenta.
- **Plazo:** `fecha_vencimiento` es 15 días hábiles (lunes a viernes). Es un supuesto del proyecto, configurable en `DIAS_HABILES_PLAZO` de `src/services/servicioPlazo.js`.
- **Evidencias:** solo PDF o JPG, máximo 5 MB por archivo y hasta 5 archivos. Se guardan en `almacen_evidencias/` y la base guarda solo la ruta. Si el registro falla, se hace rollback y se borran los archivos ya guardados.
- **Validación:** se hace en el navegador y se repite en el servidor. No se consulta ningún servicio externo para validar identidad.
- **Consulta pública:** si falla el código o el documento, responde con un mensaje genérico y no expone datos del personal.
- **Eliminación lógica:** los usuarios y las categorías se desactivan, no se borran. Una categoría inactiva no aparece en el registro, pero conserva sus reclamos.
- **Administrador:** no puede desactivar su propia cuenta ni quitarse el rol de Administrador.
- **Sesión:** una cuenta desactivada pierde la sesión de inmediato, porque `verificarToken` comprueba en cada petición que el usuario siga activo.
- **Categorías:** una categoría con triaje no tiene área; una sin triaje tiene un área activa (`ck_categoria_derivacion`).
- **Subsanación:** solo puede haber una solicitud pendiente por reclamo.
- **Reportes:** muestran solo datos agregados o el código de seguimiento, nunca datos del reclamante. Los tiempos se miden en días calendario entre el registro y el cierre.
- **Errores de negocio:** `ErrorNegocio(mensaje, codigoHttp)` lo gestiona `manejarErrores.js`, que responde `{ mensaje }`.

## Pruebas

```bash
npm test
```

Ejecuta las pruebas unitarias con el ejecutor nativo de Node (`test/modelos.test.js`). Cubren las transiciones de estado del reclamo, la validación del modelo de respuesta (CU09 y CU10) y el cálculo del plazo de 15 días hábiles (11 pruebas). Las pruebas no necesitan base de datos.

## Estructura del repositorio

```
.
├── .env.example            Plantilla de configuración
├── package.json
├── sql/                    esquema.sql, datos_iniciales.sql, datos_prueba_completos.sql
├── docs/                   Manuales y prototipos
├── almacen_evidencias/     Evidencias subidas (ignorada por git, salvo .gitkeep)
├── public/                 Vista: portal/, panel/, css/, js/
├── src/
│   ├── servidor.js, app.js
│   ├── config/             Conexión a MySQL y transacciones
│   ├── routes/             rutasPublicas, rutasInternas
│   ├── middlewares/        Token, rol, errores y subida de archivos
│   ├── controllers/        Un controlador por caso de uso
│   ├── services/           Reglas de negocio
│   ├── models/             Reclamo, Reclamante, Respuesta, Rol
│   ├── dao/                Acceso a datos, un archivo por tabla
│   └── scripts/            Carga de datos de prueba
└── test/                   Pruebas unitarias
```

## Documentación

- [Manual de instalación](docs/manual_instalacion.md): requisitos, instalación, publicación, respaldo y actualización.
- [Manual de usuario](docs/manual_usuario.md): uso del sistema por perfil y estados del reclamo.
- [Prototipos de las vistas (APF2)](docs/prototipos_vistas_APF2.pdf).

Al entregar el sistema no se incluyen `node_modules/` (se instala con `npm ci --omit=dev`), `.env` (contiene claves) ni `almacen_evidencias/` (contiene archivos de reclamantes).

## Convención de commits

Los commits siguen el formato [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/): `tipo(ámbito): descripción en infinitivo`.

| Tipo | Uso |
|---|---|
| `feat` | Nueva funcionalidad o caso de uso |
| `fix` | Corrección de un error |
| `docs` | Documentación |
| `test` | Pruebas |
| `refactor` | Cambio interno sin alterar el comportamiento |
| `chore` | Mantenimiento: dependencias, configuración |

Ejemplo: `feat(subsanacion): permitir adjuntar evidencias al subsanar una observación`.

## Equipo y licencia

Proyecto académico del **Grupo 2** del curso Análisis y Diseño de Sistemas de Información. Uso exclusivamente educativo; no tiene licencia de distribución (`UNLICENSED`).
