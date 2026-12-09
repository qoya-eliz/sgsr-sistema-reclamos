# Manual de usuario

Sistema Web de Gestión y Seguimiento de Reclamos (SGSR) - Versión 1.0

El sistema tiene dos partes:

- **Portal público**, para que cualquier persona registre un reclamo y consulte su avance. No pide cuenta ni contraseña.
- **Panel del personal**, para los trabajadores que atienden los reclamos. Se ingresa con correo institucional y contraseña, y cada usuario ve solo las opciones de su rol.

## 1. Estados del reclamo

| Estado | Significado |
|---|---|
| Registrado | El reclamo se acaba de registrar. El sistema lo deriva de inmediato. |
| En revisión | Es de la categoría "Otros" y espera que el Analista de Triaje elija el área. |
| Asignado | Ya tiene un área resolutora y espera que un analista inicie la atención. |
| En atención | Un Analista Resolutor lo está evaluando. |
| En observación | El analista pidió información adicional y se espera que el reclamante la envíe. |
| Respondido | El analista registró una respuesta y espera el visado del Supervisor. Todavía no la ve el reclamante. |
| Cerrado | El Supervisor aprobó la respuesta. Se publica al reclamante y el caso termina. |

Recorrido normal: Registrado → Asignado (o En revisión → Asignado) → En atención → Respondido → Cerrado. Desde En atención puede pasar a En observación y volver. Si el Supervisor devuelve la respuesta, el reclamo vuelve a En atención.

**Plazo:** cada reclamo vence 15 días hábiles (lunes a viernes) después de su registro. La fecha aparece como "Fecha de vencimiento" en el panel y como "Fecha estimada de respuesta" en el portal.

## 2. Reclamante (portal público)

**Ingreso:** abrir la dirección del portal. La página de inicio tiene dos opciones: **Registrar reclamo** y **Consultar estado**.

### 2.1 Registrar un reclamo

1. Elegir **Registrar reclamo**.
2. Completar **Datos del reclamante**: tipo y número de documento, nombres o razón social y apellidos (solo para personas naturales). El correo y el teléfono son opcionales.
3. Completar **Detalle del reclamo**: producto o servicio, categoría, canal donde ocurrió el problema y descripción con la solución solicitada. No escriba claves, PIN ni códigos de seguridad.
4. Opcional: adjuntar evidencias en PDF o JPG, de hasta 5 MB cada una.
5. Pulsar **Enviar reclamo**.
6. Guardar el **código de seguimiento** que aparece (botón **Copiar código**). Si registró un correo, también lo recibe por correo.

### 2.2 Consultar el estado

1. Elegir **Consultar estado**.
2. Ingresar el código de seguimiento y el mismo número de documento usado en el registro.
3. Pulsar **Consultar estado**. Se muestran el estado, las fechas, la fecha estimada de respuesta y el historial del caso.

Por seguridad, si el código o el documento no coinciden, el sistema responde con un mensaje general sin indicar cuál dato falló.

### 2.3 Enviar información adicional (subsanar)

Cuando el reclamo está **En observación**, la consulta muestra el bloque **Información adicional requerida** con lo que se pide.

1. Adjuntar los documentos solicitados (PDF o JPG, máximo 5 MB cada uno).
2. Pulsar **Subsanar observación**. El reclamo vuelve a En atención.

### 2.4 Ver y descargar la respuesta

Cuando el reclamo está **Cerrado**, la consulta muestra **Ver respuesta** con el resultado del dictamen, la fundamentación y las acciones correctivas. Desde allí se puede descargar la respuesta en PDF. Si registró un correo, también recibe un aviso de cierre.

## 3. Personal interno: ingreso al panel

1. Abrir la dirección del panel (`/panel`) desde la red interna o la VPN.
2. Ingresar el **correo institucional** y la **contraseña**, y pulsar **Ingresar**.
3. El sistema abre la página inicial del rol. El menú lateral muestra solo las opciones permitidas.
4. Para terminar, pulsar **Salir** en el menú lateral.

Las cuentas las crea el Administrador del Sistema. Si una cuenta se desactiva, su sesión se cierra de inmediato. Ante problemas de acceso, contacte al Administrador.

## 4. Asesor de Atención

**Menú:** Registro asistido.

Registra los reclamos que los clientes presentan en una oficina (canal Presencial).

### Registrar un reclamo presencial

1. En **Registro asistido**, completar los datos que indica el reclamante: documento, nombres, apellidos y, si los da, correo y teléfono. No se exige cuenta, correo ni ser cliente del banco.
2. Completar el detalle: producto o servicio, categoría, canal donde ocurrió el problema y la descripción de lo que manifiesta el reclamante.
3. Opcional: adjuntar evidencias (PDF o JPG, máximo 5 MB cada una).
4. Pulsar **Registrar y generar código**. El canal y el asesor se registran automáticamente.
5. Entregar el **código de seguimiento** al reclamante (botón **Copiar código**) y comprobar que lo conserve.
6. Pulsar **Registrar otro reclamo** para atender al siguiente, o **Limpiar formulario** para empezar de nuevo.

## 5. Analista de Triaje

**Menú:** Bandeja de triaje.

Decide qué área atiende los reclamos de la categoría "Otros".

### Derivar un reclamo

1. En **Bandeja de triaje** se listan los reclamos En revisión, ordenados por vencimiento. Se pueden filtrar por código, categoría y fechas.
2. Pulsar **Derivar** en el reclamo.
3. Elegir el **Área resolutora** y, si se desea, escribir un comentario.
4. Pulsar **Derivar**. El reclamo pasa a Asignado y desaparece de la bandeja.

## 6. Analista Resolutor

**Menú:** Reclamos del área.

Atiende y responde los reclamos asignados a su área. Solo ve los reclamos de su área.

### 6.1 Iniciar la atención

1. En **Reclamos del área**, buscar el caso (por código, estado o fechas) y pulsar **Abrir expediente**.
2. Revisar las pestañas **Detalle**, **Evidencias**, **Historial** y **Respuestas**.
3. Si el reclamo está Asignado, pulsar **Iniciar atención**. Usted queda como responsable y el estado pasa a En atención.

### 6.2 Solicitar información al reclamante

1. En un reclamo En atención del que sea responsable, pulsar **Solicitar subsanación**.
2. Escribir el **detalle de lo requerido** y pulsar **Enviar solicitud**.
3. El reclamo pasa a En observación hasta que el reclamante adjunte lo pedido. Solo puede haber una solicitud pendiente por reclamo.

### 6.3 Registrar la respuesta

1. En el expediente, pulsar **Registrar respuesta**.
2. Elegir el **Resultado del dictamen**: Atendido, Aprobado parcialmente o Rechazado.
3. Escribir la **Fundamentación** y, si corresponde, las **Acciones correctivas**.
4. Pulsar **Enviar a visado**. El reclamo pasa a Respondido; la respuesta aún no se publica.

Si el Supervisor devuelve la respuesta, el reclamo vuelve a En atención y la pantalla de respuesta muestra sus observaciones. Corrija y envíe una nueva versión; las versiones anteriores se conservan.

## 7. Supervisor de Cumplimiento

**Menú:** Respuestas pendientes, Consultar reclamos y Reportes.

### 7.1 Visar una respuesta

1. En **Respuestas pendientes** se listan los reclamos Respondidos con la versión de respuesta.
2. Pulsar **Revisar respuesta**. Se muestran el expediente, las evidencias, el historial, las versiones y la respuesta.
3. Para aprobar: marcar **He revisado la respuesta y las acciones correspondientes** y pulsar **Aprobar visado y cerrar**. La respuesta se publica, el reclamo pasa a Cerrado y se envía un aviso al reclamante si tiene correo.
4. Para devolver: pulsar **Devolver con observaciones**, escribir qué debe corregir el analista (hasta 1000 caracteres) y pulsar **Confirmar devolución**. La versión queda Observada y el reclamo vuelve a En atención.

### 7.2 Consultar reclamos

En **Consultar reclamos** se busca cualquier reclamo por código, estado, categoría, área y fechas. **Ver expediente** muestra su detalle sin modificarlo.

### 7.3 Reportes

1. En **Reportes**, elegir el tipo:
   - **Reclamos por categoría y estado**.
   - **Tiempos de atención** (días entre el registro y el cierre).
   - **Vencidos y próximos a vencer** (indicar los días hábiles de anticipación).
2. Indicar el periodo (**Desde** y **Hasta**, según la fecha de registro) y, si se desea, la categoría y el área.
3. Pulsar **Generar**. Para descargar el resultado, pulsar **Exportar a CSV**.

Los reportes muestran datos agregados y códigos de seguimiento, nunca datos personales del reclamante.

## 8. Administrador del Sistema

**Menú:** Consultar reclamos, Usuarios, Categorías y Reportes.

**Consultar reclamos** y **Reportes** funcionan igual que para el Supervisor (secciones 7.2 y 7.3).

### 8.1 Usuarios

1. En **Usuarios** se listan las cuentas del personal; el buscador filtra por nombre o correo.
2. **Crear:** pulsar **Nuevo usuario**, completar nombres, apellidos, correo institucional, rol, área resolutora (solo para Analista Resolutor) y una contraseña inicial de al menos 8 caracteres. Pulsar **Guardar**.
3. **Modificar:** pulsar **Editar** para cambiar datos, rol o área.
4. **Desactivar o reactivar:** pulsar **Desactivar** o **Reactivar**. Desactivar no borra la cuenta ni su historial, y cierra su sesión.

El Administrador no puede desactivar su propia cuenta ni quitarse el rol de Administrador. El panel no permite cambiar contraseñas de cuentas existentes; ese cambio lo hace el área de TI según el manual de instalación.

### 8.2 Categorías

1. En **Categorías** se listan las categorías con su derivación y la cantidad de reclamos.
2. **Crear:** pulsar **Nueva categoría**, escribir nombre y descripción y elegir la **Regla de derivación**:
   - **Derivar automáticamente a un área resolutora** (elegir el área), o
   - **Enviar a triaje (sin área)**.
3. **Modificar:** pulsar **Editar**. Los cambios solo se aplican a los reclamos nuevos.
4. **Desactivar o reactivar:** una categoría inactiva no aparece en los formularios de registro, pero sus reclamos se conservan.
