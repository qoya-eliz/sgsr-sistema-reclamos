-- =====================================================================
-- DATOS FICTICIOS DE PRUEBA - Proyecto académico (Grupo 2)
-- No corresponden a áreas, categorías, clientes ni trabajadores reales del banco.
-- Requiere una base recién creada con sql/esquema.sql (roles y categoría "Otros").
-- Contraseña de todos los usuarios: Clave123*  (hash bcrypt)
-- Las fechas son relativas al día en que se ejecuta el script.
-- fecha_vencimiento = registro + 15 días hábiles (lunes a viernes), igual que
-- src/services/servicioPlazo.js. Desde un día hábil son 21 días calendario;
-- desde un sábado, 20; desde un domingo, 19.
-- Los archivos de evidencia los crea "npm run poblar"; si se ejecuta este
-- script a mano en Workbench, las filas de evidencia existirán sin su archivo.
-- Los reclamos y su historial se insertan en orden cronológico.
-- =====================================================================
USE sgsr_reclamos;
SET NAMES utf8mb4;

-- DATOS FICTICIOS DE PRUEBA: áreas resolutoras
INSERT INTO area_resolutora (nombre) VALUES ('Tarjetas');
SET @aTarjetas = LAST_INSERT_ID();
INSERT INTO area_resolutora (nombre) VALUES ('Créditos');
SET @aCreditos = LAST_INSERT_ID();
INSERT INTO area_resolutora (nombre) VALUES ('Cuentas');
SET @aCuentas = LAST_INSERT_ID();
INSERT INTO area_resolutora (nombre) VALUES ('Seguros');
SET @aSeguros = LAST_INSERT_ID();

-- DATOS FICTICIOS DE PRUEBA: categorías con derivación a un área ("Otros" ya existe)
SET @cOtros = (SELECT id_categoria FROM categoria WHERE nombre = 'Otros');
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje) VALUES (@aTarjetas, 'Tarjetas de crédito y débito', 'Consumos, cargos y bloqueos de tarjetas', FALSE);
SET @cTarjetas = LAST_INSERT_ID();
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje) VALUES (@aTarjetas, 'Cobros indebidos', 'Comisiones o membresías cobradas sin corresponder', FALSE);
SET @cCobros = LAST_INSERT_ID();
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje) VALUES (@aCreditos, 'Créditos y préstamos', 'Cuotas, cronogramas y desembolsos', FALSE);
SET @cCreditos = LAST_INSERT_ID();
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje) VALUES (@aCreditos, 'Crédito hipotecario', 'Prepagos, tasación y seguros del crédito', FALSE);
SET @cHipotecario = LAST_INSERT_ID();
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje) VALUES (@aCuentas, 'Cuentas y depósitos', 'Cuentas de ahorro, depósitos y retiros', FALSE);
SET @cCuentas = LAST_INSERT_ID();
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje) VALUES (@aSeguros, 'Seguros', 'Pólizas, coberturas y cancelaciones', FALSE);
SET @cSeguros = LAST_INSERT_ID();

-- DATOS FICTICIOS DE PRUEBA: 8 usuarios internos (contraseña Clave123*)
SET @hash = '$2b$10$NJwAmY8J9YpwDB84cn7dWug54bb5oKhSnn0kfizmq/FQlNFcO..GG';
SET @rAsesor = (SELECT id_rol FROM rol WHERE nombre = 'Asesor de Atención');
SET @rTriaje = (SELECT id_rol FROM rol WHERE nombre = 'Analista de Triaje');
SET @rResolutor = (SELECT id_rol FROM rol WHERE nombre = 'Analista Resolutor');
SET @rSupervisor = (SELECT id_rol FROM rol WHERE nombre = 'Supervisor de Cumplimiento');
SET @rAdmin = (SELECT id_rol FROM rol WHERE nombre = 'Administrador del Sistema');
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash) VALUES (@rAdmin, NULL, 'Adela', 'Admin Prueba', 'admin@ejemplo.com', @hash);
SET @uAdmin = LAST_INSERT_ID();
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash) VALUES (@rSupervisor, NULL, 'Sergio', 'Supervisor Prueba', 'supervisor@ejemplo.com', @hash);
SET @uSupervisor = LAST_INSERT_ID();
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash) VALUES (@rTriaje, NULL, 'Tomás', 'Triaje Prueba', 'triaje@ejemplo.com', @hash);
SET @uTriaje = LAST_INSERT_ID();
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash) VALUES (@rAsesor, NULL, 'Ana', 'Asesora Prueba', 'asesor@ejemplo.com', @hash);
SET @uAsesor = LAST_INSERT_ID();
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash) VALUES (@rResolutor, @aTarjetas, 'Rosa', 'Resolutora Tarjetas', 'resolutor.tarjetas@ejemplo.com', @hash);
SET @uTarjetas = LAST_INSERT_ID();
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash) VALUES (@rResolutor, @aCreditos, 'Carlos', 'Resolutor Créditos', 'resolutor.creditos@ejemplo.com', @hash);
SET @uCreditos = LAST_INSERT_ID();
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash) VALUES (@rResolutor, @aCuentas, 'Diana', 'Resolutora Cuentas', 'resolutor.cuentas@ejemplo.com', @hash);
SET @uCuentas = LAST_INSERT_ID();
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash, activo, fecha_baja) VALUES (@rAsesor, NULL, 'Iván', 'Inactivo Prueba', 'inactivo@ejemplo.com', @hash, FALSE, NOW() - INTERVAL 10 DAY);


-- DATOS FICTICIOS DE PRUEBA: reclamo 1 (REGISTRADO, tarjetas, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 1 DAY, '08:00:00') + INTERVAL 47 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB001'), @cTarjetas, NULL, NULL, NULL, 'WEB', 'PAGINA_WEB', 'Tarjeta de crédito', 'Consumo no reconocido en la tarjeta de crédito; solicito la anulación del cargo.', 'REGISTRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40001371', 'Lucía', 'Ramos Prueba', '910007919', 'cliente1@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');

-- DATOS FICTICIOS DE PRUEBA: reclamo 2 (REGISTRADO, otros, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 2 DAY, '08:00:00') + INTERVAL 64 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB002'), @cOtros, NULL, @uAsesor, NULL, 'PRESENCIAL', 'OFICINA', 'Otro', 'Mala atención recibida en la agencia y demora en la entrega de documentos.', 'REGISTRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40002742', 'Jorge', 'Salas Ficticio', '910015838', 'cliente2@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');

-- DATOS FICTICIOS DE PRUEBA: reclamo 3 (REGISTRADO, creditos, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 23 DAY, '08:00:00') + INTERVAL 81 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB003'), @cCreditos, NULL, NULL, NULL, 'WEB', 'WHATSAPP', 'Préstamo personal', 'La cuota del préstamo se debitó con un monto mayor al del cronograma.', 'REGISTRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40004113', 'María', 'Torres Ejemplo', '910023757', 'cliente3@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');

-- DATOS FICTICIOS DE PRUEBA: reclamo 4 (EN_REVISION, otros, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 2 DAY, '08:00:00') + INTERVAL 98 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB004'), @cOtros, NULL, NULL, NULL, 'WEB', 'PAGINA_WEB', 'Otro', 'Mala atención recibida en la agencia y demora en la entrega de documentos.', 'EN_REVISION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40005484', 'Pedro', 'Vega Prueba', '910031676', 'cliente4@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'ENVIO_A_TRIAJE', 'REGISTRADO', 'EN_REVISION', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');

-- DATOS FICTICIOS DE PRUEBA: reclamo 5 (EN_REVISION, otros, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 19 DAY, '08:00:00') + INTERVAL 115 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB005'), @cOtros, NULL, @uAsesor, NULL, 'PRESENCIAL', 'OFICINA', 'Otro', 'Mala atención recibida en la agencia y demora en la entrega de documentos.', 'EN_REVISION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40006855', 'Carmen', 'Rojas Ficticia', '910039595', 'cliente5@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'ENVIO_A_TRIAJE', 'REGISTRADO', 'EN_REVISION', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');

-- DATOS FICTICIOS DE PRUEBA: reclamo 6 (EN_REVISION, otros, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 26 DAY, '08:00:00') + INTERVAL 132 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB006'), @cOtros, NULL, NULL, NULL, 'WEB', 'WHATSAPP', 'Otro', 'Mala atención recibida en la agencia y demora en la entrega de documentos.', 'EN_REVISION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40008226', 'Luis', 'Paredes Ejemplo', '910047514', 'cliente6@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, NULL, 'foto-1.jpg', 'almacen_evidencias/prueba-01.jpg', 'JPG', 3214, @t);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'ENVIO_A_TRIAJE', 'REGISTRADO', 'EN_REVISION', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');

-- DATOS FICTICIOS DE PRUEBA: reclamo 7 (ASIGNADO, cuentas, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 3 DAY, '08:00:00') + INTERVAL 149 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB007'), @cCuentas, @aCuentas, NULL, NULL, 'WEB', 'PAGINA_WEB', 'Cuenta de ahorros', 'Se debitó una comisión de mantenimiento que no corresponde a mi cuenta.', 'ASIGNADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40009597', 'Rosa', 'Quispe Prueba', '910055433', 'cliente7@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, NULL, 'sustento-2.pdf', 'almacen_evidencias/prueba-02.pdf', 'PDF', 612, @t);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');

-- DATOS FICTICIOS DE PRUEBA: reclamo 8 (ASIGNADO, seguros, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 18 DAY, '08:00:00') + INTERVAL 166 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB008'), @cSeguros, @aSeguros, @uAsesor, NULL, 'PRESENCIAL', 'OFICINA', 'Seguro de desgravamen', 'Se cobró el seguro después de haber solicitado su cancelación.', 'ASIGNADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40010968', 'Andrés', 'Flores Ficticio', '910063352', 'cliente8@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');

-- DATOS FICTICIOS DE PRUEBA: reclamo 9 (ASIGNADO, seguros, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 30 DAY, '08:00:00') + INTERVAL 183 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB009'), @cSeguros, @aSeguros, NULL, NULL, 'WEB', 'WHATSAPP', 'Seguro de desgravamen', 'Se cobró el seguro después de haber solicitado su cancelación.', 'ASIGNADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40012339', 'Elena', 'Castro Ejemplo', '910071271', 'cliente9@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');

-- DATOS FICTICIOS DE PRUEBA: reclamo 10 (ASIGNADO, otros, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 5 DAY, '08:00:00') + INTERVAL 200 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB010'), @cOtros, @aCreditos, NULL, NULL, 'WEB', 'PAGINA_WEB', 'Otro', 'Mala atención recibida en la agencia y demora en la entrega de documentos.', 'ASIGNADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40013710', 'Miguel', 'Huamán Prueba', '910079190', 'cliente10@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'ENVIO_A_TRIAJE', 'REGISTRADO', 'EN_REVISION', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 3240 MINUTE, 'USUARIO', @uTriaje, 'DERIVACION_TRIAJE', 'EN_REVISION', 'ASIGNADO', 'Derivado al área Créditos. El motivo corresponde a productos del área');

-- DATOS FICTICIOS DE PRUEBA: reclamo 11 (EN_ATENCION, tarjetas, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 4 DAY, '08:00:00') + INTERVAL 217 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB011'), @cTarjetas, @aTarjetas, NULL, @uTarjetas, 'WEB', 'APLICACION', 'Tarjeta de crédito', 'Consumo no reconocido en la tarjeta de crédito; solicito la anulación del cargo.', 'EN_ATENCION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40015081', 'Sofía', 'Mendoza Ficticia', '910087109', 'cliente11@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2520 MINUTE, 'USUARIO', @uTarjetas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);

-- DATOS FICTICIOS DE PRUEBA: reclamo 12 (EN_ATENCION, hipotecario, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 18 DAY, '08:00:00') + INTERVAL 234 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB012'), @cHipotecario, @aCreditos, @uAsesor, @uCreditos, 'PRESENCIAL', 'OFICINA', 'Crédito hipotecario', 'No se aplicó el prepago realizado al crédito hipotecario.', 'EN_ATENCION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40016452', 'Raúl', 'Chávez Ejemplo', '910095028', 'cliente12@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, NULL, 'sustento-3.pdf', 'almacen_evidencias/prueba-03.pdf', 'PDF', 612, @t);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 12600 MINUTE, 'USUARIO', @uCreditos, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);

-- DATOS FICTICIOS DE PRUEBA: reclamo 13 (EN_ATENCION, cuentas, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 28 DAY, '08:00:00') + INTERVAL 251 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB013'), @cCuentas, @aCuentas, NULL, @uCuentas, 'WEB', 'PAGINA_WEB', 'Cuenta de ahorros', 'Se debitó una comisión de mantenimiento que no corresponde a mi cuenta.', 'EN_ATENCION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40017823', 'Lucía', 'Ramos Prueba', '910102947', 'cliente13@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 19800 MINUTE, 'USUARIO', @uCuentas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);

-- DATOS FICTICIOS DE PRUEBA: reclamo 14 (EN_ATENCION, cobros, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 12 DAY, '08:00:00') + INTERVAL 268 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB014'), @cCobros, @aTarjetas, NULL, @uTarjetas, 'WEB', 'APLICACION', 'Tarjeta de débito', 'Se cobró dos veces la membresía anual de la tarjeta; solicito la devolución.', 'EN_ATENCION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40019194', 'Jorge', 'Salas Ficticio', '910110866', 'cliente14@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 4140 MINUTE, 'USUARIO', @uTarjetas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO solicitud_subsanacion (id_reclamo, id_usuario_solicita, detalle_requerido, fecha_solicitud, fecha_atencion) VALUES (@r, @uTarjetas, 'Adjuntar el estado de cuenta o voucher de la operación reclamada', @t + INTERVAL 8280 MINUTE, @t + INTERVAL 12420 MINUTE);
SET @s = LAST_INSERT_ID();
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 8280 MINUTE, 'USUARIO', @uTarjetas, 'SOLICITUD_SUBSANACION', 'EN_ATENCION', 'EN_OBSERVACION', 'Adjuntar el estado de cuenta o voucher de la operación reclamada');
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, @s, 'sustento-4.pdf', 'almacen_evidencias/prueba-04.pdf', 'PDF', 612, @t + INTERVAL 12420 MINUTE);
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, @s, 'foto-5.jpg', 'almacen_evidencias/prueba-05.jpg', 'JPG', 3214, @t + INTERVAL 12420 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 12420 MINUTE, 'CLIENTE', NULL, 'SUBSANACION', 'EN_OBSERVACION', 'EN_ATENCION', 'El cliente adjuntó 2 archivo(s)');

-- DATOS FICTICIOS DE PRUEBA: reclamo 15 (EN_ATENCION, otros, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 9 DAY, '08:00:00') + INTERVAL 285 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB015'), @cOtros, @aCuentas, @uAsesor, @uCuentas, 'PRESENCIAL', 'OFICINA', 'Otro', 'Mala atención recibida en la agencia y demora en la entrega de documentos.', 'EN_ATENCION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40020565', 'María', 'Torres Ejemplo', '910118785', 'cliente15@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'ENVIO_A_TRIAJE', 'REGISTRADO', 'EN_REVISION', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2448 MINUTE, 'USUARIO', @uTriaje, 'DERIVACION_TRIAJE', 'EN_REVISION', 'ASIGNADO', 'Derivado al área Cuentas. El motivo corresponde a productos del área');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 4896 MINUTE, 'USUARIO', @uCuentas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uCuentas, 'RECHAZADO', 'Las operaciones fueron realizadas con la clave del titular, por lo que no procede la devolución.', NULL, @t + INTERVAL 7344 MINUTE, 'OBSERVADA', @uSupervisor, @t + INTERVAL 9792 MINUTE, 'Precisar el sustento normativo y el monto a devolver.', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 7344 MINUTE, 'USUARIO', @uCuentas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (RECHAZADO)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 9792 MINUTE, 'USUARIO', @uSupervisor, 'DEVOLUCION_RESPUESTA', 'RESPONDIDO', 'EN_ATENCION', 'Respuesta versión 1 devuelta con observaciones');

-- DATOS FICTICIOS DE PRUEBA: reclamo 16 (EN_OBSERVACION, creditos, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 6 DAY, '08:00:00') + INTERVAL 302 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB016'), @cCreditos, @aCreditos, NULL, @uCreditos, 'WEB', 'PAGINA_WEB', 'Préstamo personal', 'La cuota del préstamo se debitó con un monto mayor al del cronograma.', 'EN_OBSERVACION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40021936', 'Pedro', 'Vega Prueba', '910126704', 'cliente16@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2640 MINUTE, 'USUARIO', @uCreditos, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO solicitud_subsanacion (id_reclamo, id_usuario_solicita, detalle_requerido, fecha_solicitud, fecha_atencion) VALUES (@r, @uCreditos, 'Adjuntar el estado de cuenta o voucher de la operación reclamada', @t + INTERVAL 5280 MINUTE, NULL);
SET @s = LAST_INSERT_ID();
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 5280 MINUTE, 'USUARIO', @uCreditos, 'SOLICITUD_SUBSANACION', 'EN_ATENCION', 'EN_OBSERVACION', 'Adjuntar el estado de cuenta o voucher de la operación reclamada');

-- DATOS FICTICIOS DE PRUEBA: reclamo 17 (EN_OBSERVACION, tarjetas, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 19 DAY, '08:00:00') + INTERVAL 319 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB017'), @cTarjetas, @aTarjetas, @uAsesor, @uTarjetas, 'PRESENCIAL', 'OFICINA', 'Tarjeta de crédito', 'Consumo no reconocido en la tarjeta de crédito; solicito la anulación del cargo.', 'EN_OBSERVACION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40023307', 'Carmen', 'Rojas Ficticia', '910134623', 'cliente17@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, NULL, 'foto-6.jpg', 'almacen_evidencias/prueba-06.jpg', 'JPG', 3214, @t);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 8880 MINUTE, 'USUARIO', @uTarjetas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO solicitud_subsanacion (id_reclamo, id_usuario_solicita, detalle_requerido, fecha_solicitud, fecha_atencion) VALUES (@r, @uTarjetas, 'Adjuntar el estado de cuenta o voucher de la operación reclamada', @t + INTERVAL 17760 MINUTE, NULL);
SET @s = LAST_INSERT_ID();
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 17760 MINUTE, 'USUARIO', @uTarjetas, 'SOLICITUD_SUBSANACION', 'EN_ATENCION', 'EN_OBSERVACION', 'Adjuntar el estado de cuenta o voucher de la operación reclamada');

-- DATOS FICTICIOS DE PRUEBA: reclamo 18 (EN_OBSERVACION, cuentas, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 25 DAY, '08:00:00') + INTERVAL 36 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB018'), @cCuentas, @aCuentas, NULL, @uCuentas, 'WEB', 'WHATSAPP', 'Cuenta de ahorros', 'Se debitó una comisión de mantenimiento que no corresponde a mi cuenta.', 'EN_OBSERVACION', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40024678', 'Luis', 'Paredes Ejemplo', '910142542', 'cliente18@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 11760 MINUTE, 'USUARIO', @uCuentas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO solicitud_subsanacion (id_reclamo, id_usuario_solicita, detalle_requerido, fecha_solicitud, fecha_atencion) VALUES (@r, @uCuentas, 'Adjuntar el estado de cuenta o voucher de la operación reclamada', @t + INTERVAL 23520 MINUTE, NULL);
SET @s = LAST_INSERT_ID();
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 23520 MINUTE, 'USUARIO', @uCuentas, 'SOLICITUD_SUBSANACION', 'EN_ATENCION', 'EN_OBSERVACION', 'Adjuntar el estado de cuenta o voucher de la operación reclamada');

-- DATOS FICTICIOS DE PRUEBA: reclamo 19 (RESPONDIDO, tarjetas, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 8 DAY, '08:00:00') + INTERVAL 53 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB019'), @cTarjetas, @aTarjetas, NULL, @uTarjetas, 'WEB', 'PAGINA_WEB', 'Tarjeta de crédito', 'Consumo no reconocido en la tarjeta de crédito; solicito la anulación del cargo.', 'RESPONDIDO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40026049', 'Rosa', 'Quispe Prueba', '910150461', 'cliente19@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 3600 MINUTE, 'USUARIO', @uTarjetas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uTarjetas, 'ATENDIDO', 'Se verificó el cargo indebido y se realizó la devolución del monto reclamado.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 7200 MINUTE, 'PENDIENTE', NULL, NULL, NULL, NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 7200 MINUTE, 'USUARIO', @uTarjetas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (ATENDIDO)');

-- DATOS FICTICIOS DE PRUEBA: reclamo 20 (RESPONDIDO, creditos, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 14 DAY, '08:00:00') + INTERVAL 70 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB020'), @cCreditos, @aCreditos, @uAsesor, @uCreditos, 'PRESENCIAL', 'OFICINA', 'Préstamo personal', 'La cuota del préstamo se debitó con un monto mayor al del cronograma.', 'RESPONDIDO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40027420', 'Andrés', 'Flores Ficticio', '910158380', 'cliente20@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 6480 MINUTE, 'USUARIO', @uCreditos, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uCreditos, 'APROBADO_PARCIALMENTE', 'Se devuelve parte del monto; el resto corresponde a cargos pactados en el contrato.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 12960 MINUTE, 'PENDIENTE', NULL, NULL, NULL, NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 12960 MINUTE, 'USUARIO', @uCreditos, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (APROBADO_PARCIALMENTE)');

-- DATOS FICTICIOS DE PRUEBA: reclamo 21 (RESPONDIDO, hipotecario, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 27 DAY, '08:00:00') + INTERVAL 87 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB021'), @cHipotecario, @aCreditos, NULL, @uCreditos, 'WEB', 'WHATSAPP', 'Crédito hipotecario', 'No se aplicó el prepago realizado al crédito hipotecario.', 'RESPONDIDO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40028791', 'Elena', 'Castro Ejemplo', '910166299', 'cliente21@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 12720 MINUTE, 'USUARIO', @uCreditos, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uCreditos, 'RECHAZADO', 'Las operaciones fueron realizadas con la clave del titular, por lo que no procede la devolución.', NULL, @t + INTERVAL 25440 MINUTE, 'PENDIENTE', NULL, NULL, NULL, NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 25440 MINUTE, 'USUARIO', @uCreditos, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (RECHAZADO)');

-- DATOS FICTICIOS DE PRUEBA: reclamo 22 (RESPONDIDO, cuentas, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 16 DAY, '08:00:00') + INTERVAL 104 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB022'), @cCuentas, @aCuentas, NULL, @uCuentas, 'WEB', 'PAGINA_WEB', 'Cuenta de ahorros', 'Se debitó una comisión de mantenimiento que no corresponde a mi cuenta.', 'RESPONDIDO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, NULL);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40030162', 'Miguel', 'Huamán Prueba', '910174218', 'cliente22@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 4464 MINUTE, 'USUARIO', @uCuentas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uCuentas, 'ATENDIDO', 'Se verificó el cargo indebido y se realizó la devolución del monto reclamado.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 8928 MINUTE, 'OBSERVADA', @uSupervisor, @t + INTERVAL 13392 MINUTE, 'Precisar el sustento normativo y el monto a devolver.', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 8928 MINUTE, 'USUARIO', @uCuentas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (ATENDIDO)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 13392 MINUTE, 'USUARIO', @uSupervisor, 'DEVOLUCION_RESPUESTA', 'RESPONDIDO', 'EN_ATENCION', 'Respuesta versión 1 devuelta con observaciones');
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 2, @uCuentas, 'APROBADO_PARCIALMENTE', 'Se devuelve parte del monto; el resto corresponde a cargos pactados en el contrato.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 17856 MINUTE, 'PENDIENTE', NULL, NULL, NULL, NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 17856 MINUTE, 'USUARIO', @uCuentas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 2 (APROBADO_PARCIALMENTE)');

-- DATOS FICTICIOS DE PRUEBA: reclamo 23 (CERRADO, tarjetas, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 41 DAY, '08:00:00') + INTERVAL 121 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB023'), @cTarjetas, @aTarjetas, NULL, @uTarjetas, 'WEB', 'APLICACION', 'Tarjeta de crédito', 'Consumo no reconocido en la tarjeta de crédito; solicito la anulación del cargo.', 'CERRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, @t + INTERVAL 12960 MINUTE);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40031533', 'Sofía', 'Mendoza Ficticia', '910182137', 'cliente23@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, NULL, 'sustento-7.pdf', 'almacen_evidencias/prueba-07.pdf', 'PDF', 612, @t);
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, NULL, 'foto-8.jpg', 'almacen_evidencias/prueba-08.jpg', 'JPG', 3214, @t);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 4320 MINUTE, 'USUARIO', @uTarjetas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uTarjetas, 'ATENDIDO', 'Se verificó el cargo indebido y se realizó la devolución del monto reclamado.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 8640 MINUTE, 'APROBADA', @uSupervisor, @t + INTERVAL 12960 MINUTE, NULL, @t + INTERVAL 12960 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 8640 MINUTE, 'USUARIO', @uTarjetas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (ATENDIDO)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 12960 MINUTE, 'USUARIO', @uSupervisor, 'VISADO_CIERRE', 'RESPONDIDO', 'CERRADO', 'Respuesta versión 1 aprobada');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 12961 MINUTE, 'SISTEMA', NULL, 'AVISO_CORREO', NULL, NULL, 'Aviso de cierre enviado: respuesta publicada al reclamante');

-- DATOS FICTICIOS DE PRUEBA: reclamo 24 (CERRADO, cuentas, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 38 DAY, '08:00:00') + INTERVAL 138 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB024'), @cCuentas, @aCuentas, @uAsesor, @uCuentas, 'PRESENCIAL', 'OFICINA', 'Cuenta de ahorros', 'Se debitó una comisión de mantenimiento que no corresponde a mi cuenta.', 'CERRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, @t + INTERVAL 20160 MINUTE);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40032904', 'Raúl', 'Chávez Ejemplo', '910190056', 'cliente24@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 6720 MINUTE, 'USUARIO', @uCuentas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uCuentas, 'ATENDIDO', 'Se verificó el cargo indebido y se realizó la devolución del monto reclamado.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 13440 MINUTE, 'APROBADA', @uSupervisor, @t + INTERVAL 20160 MINUTE, NULL, @t + INTERVAL 20160 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 13440 MINUTE, 'USUARIO', @uCuentas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (ATENDIDO)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 20160 MINUTE, 'USUARIO', @uSupervisor, 'VISADO_CIERRE', 'RESPONDIDO', 'CERRADO', 'Respuesta versión 1 aprobada');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 20161 MINUTE, 'SISTEMA', NULL, 'AVISO_CORREO', NULL, NULL, 'Aviso de cierre enviado: respuesta publicada al reclamante');

-- DATOS FICTICIOS DE PRUEBA: reclamo 25 (CERRADO, otros, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 35 DAY, '08:00:00') + INTERVAL 155 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB025'), @cOtros, @aTarjetas, NULL, @uTarjetas, 'WEB', 'PAGINA_WEB', 'Otro', 'Mala atención recibida en la agencia y demora en la entrega de documentos.', 'CERRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, @t + INTERVAL 25920 MINUTE);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40034275', 'Lucía', 'Ramos Prueba', '910197975', 'cliente25@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'ENVIO_A_TRIAJE', 'REGISTRADO', 'EN_REVISION', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 4320 MINUTE, 'USUARIO', @uTriaje, 'DERIVACION_TRIAJE', 'EN_REVISION', 'ASIGNADO', 'Derivado al área Tarjetas. El motivo corresponde a productos del área');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 8640 MINUTE, 'USUARIO', @uTarjetas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO solicitud_subsanacion (id_reclamo, id_usuario_solicita, detalle_requerido, fecha_solicitud, fecha_atencion) VALUES (@r, @uTarjetas, 'Adjuntar el estado de cuenta o voucher de la operación reclamada', @t + INTERVAL 12960 MINUTE, @t + INTERVAL 17280 MINUTE);
SET @s = LAST_INSERT_ID();
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 12960 MINUTE, 'USUARIO', @uTarjetas, 'SOLICITUD_SUBSANACION', 'EN_ATENCION', 'EN_OBSERVACION', 'Adjuntar el estado de cuenta o voucher de la operación reclamada');
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, @s, 'sustento-9.pdf', 'almacen_evidencias/prueba-09.pdf', 'PDF', 612, @t + INTERVAL 17280 MINUTE);
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, @s, 'foto-10.jpg', 'almacen_evidencias/prueba-10.jpg', 'JPG', 3214, @t + INTERVAL 17280 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 17280 MINUTE, 'CLIENTE', NULL, 'SUBSANACION', 'EN_OBSERVACION', 'EN_ATENCION', 'El cliente adjuntó 2 archivo(s)');
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uTarjetas, 'ATENDIDO', 'Se verificó el cargo indebido y se realizó la devolución del monto reclamado.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 21600 MINUTE, 'APROBADA', @uSupervisor, @t + INTERVAL 25920 MINUTE, NULL, @t + INTERVAL 25920 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 21600 MINUTE, 'USUARIO', @uTarjetas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (ATENDIDO)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 25920 MINUTE, 'USUARIO', @uSupervisor, 'VISADO_CIERRE', 'RESPONDIDO', 'CERRADO', 'Respuesta versión 1 aprobada');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 25921 MINUTE, 'SISTEMA', NULL, 'AVISO_CORREO', NULL, NULL, 'Aviso de cierre enviado: respuesta publicada al reclamante');

-- DATOS FICTICIOS DE PRUEBA: reclamo 26 (CERRADO, creditos, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 40 DAY, '08:00:00') + INTERVAL 172 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB026'), @cCreditos, @aCreditos, NULL, @uCreditos, 'WEB', 'APLICACION', 'Préstamo personal', 'La cuota del préstamo se debitó con un monto mayor al del cronograma.', 'CERRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, @t + INTERVAL 25920 MINUTE);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40035646', 'Jorge', 'Salas Ficticio', '910205894', 'cliente26@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 5184 MINUTE, 'USUARIO', @uCreditos, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uCreditos, 'APROBADO_PARCIALMENTE', 'Se devuelve parte del monto; el resto corresponde a cargos pactados en el contrato.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 10368 MINUTE, 'OBSERVADA', @uSupervisor, @t + INTERVAL 15552 MINUTE, 'Precisar el sustento normativo y el monto a devolver.', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 10368 MINUTE, 'USUARIO', @uCreditos, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (APROBADO_PARCIALMENTE)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 15552 MINUTE, 'USUARIO', @uSupervisor, 'DEVOLUCION_RESPUESTA', 'RESPONDIDO', 'EN_ATENCION', 'Respuesta versión 1 devuelta con observaciones');
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 2, @uCreditos, 'APROBADO_PARCIALMENTE', 'Se devuelve parte del monto; el resto corresponde a cargos pactados en el contrato.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 20736 MINUTE, 'APROBADA', @uSupervisor, @t + INTERVAL 25920 MINUTE, NULL, @t + INTERVAL 25920 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 20736 MINUTE, 'USUARIO', @uCreditos, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 2 (APROBADO_PARCIALMENTE)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 25920 MINUTE, 'USUARIO', @uSupervisor, 'VISADO_CIERRE', 'RESPONDIDO', 'CERRADO', 'Respuesta versión 2 aprobada');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 25921 MINUTE, 'SISTEMA', NULL, 'AVISO_CORREO', NULL, NULL, 'Aviso de cierre enviado: respuesta publicada al reclamante');

-- DATOS FICTICIOS DE PRUEBA: reclamo 27 (CERRADO, hipotecario, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 33 DAY, '08:00:00') + INTERVAL 189 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB027'), @cHipotecario, @aCreditos, @uAsesor, @uCreditos, 'PRESENCIAL', 'OFICINA', 'Crédito hipotecario', 'No se aplicó el prepago realizado al crédito hipotecario.', 'CERRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, @t + INTERVAL 15840 MINUTE);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40037017', 'María', 'Torres Ejemplo', '910213813', 'cliente27@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 5280 MINUTE, 'USUARIO', @uCreditos, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uCreditos, 'APROBADO_PARCIALMENTE', 'Se devuelve parte del monto; el resto corresponde a cargos pactados en el contrato.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 10560 MINUTE, 'APROBADA', @uSupervisor, @t + INTERVAL 15840 MINUTE, NULL, @t + INTERVAL 15840 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 10560 MINUTE, 'USUARIO', @uCreditos, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (APROBADO_PARCIALMENTE)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 15840 MINUTE, 'USUARIO', @uSupervisor, 'VISADO_CIERRE', 'RESPONDIDO', 'CERRADO', 'Respuesta versión 1 aprobada');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 15841 MINUTE, 'SISTEMA', NULL, 'AVISO_CORREO', NULL, NULL, 'Aviso de cierre enviado: respuesta publicada al reclamante');

-- DATOS FICTICIOS DE PRUEBA: reclamo 28 (CERRADO, cobros, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 24 DAY, '08:00:00') + INTERVAL 206 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB028'), @cCobros, @aTarjetas, NULL, @uTarjetas, 'WEB', 'PAGINA_WEB', 'Tarjeta de débito', 'Se cobró dos veces la membresía anual de la tarjeta; solicito la devolución.', 'CERRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, @t + INTERVAL 10080 MINUTE);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40038388', 'Pedro', 'Vega Prueba', '910221732', 'cliente28@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 3360 MINUTE, 'USUARIO', @uTarjetas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uTarjetas, 'APROBADO_PARCIALMENTE', 'Se devuelve parte del monto; el resto corresponde a cargos pactados en el contrato.', 'Se reforzó la verificación de cargos en el área.', @t + INTERVAL 6720 MINUTE, 'APROBADA', @uSupervisor, @t + INTERVAL 10080 MINUTE, NULL, @t + INTERVAL 10080 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 6720 MINUTE, 'USUARIO', @uTarjetas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (APROBADO_PARCIALMENTE)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 10080 MINUTE, 'USUARIO', @uSupervisor, 'VISADO_CIERRE', 'RESPONDIDO', 'CERRADO', 'Respuesta versión 1 aprobada');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 10081 MINUTE, 'SISTEMA', NULL, 'AVISO_CORREO', NULL, NULL, 'Aviso de cierre enviado: respuesta publicada al reclamante');

-- DATOS FICTICIOS DE PRUEBA: reclamo 29 (CERRADO, cuentas, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 39 DAY, '08:00:00') + INTERVAL 223 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB029'), @cCuentas, @aCuentas, NULL, @uCuentas, 'WEB', 'APLICACION', 'Cuenta de ahorros', 'Se debitó una comisión de mantenimiento que no corresponde a mi cuenta.', 'CERRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, @t + INTERVAL 23040 MINUTE);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40039759', 'Carmen', 'Rojas Ficticia', '910229651', 'cliente29@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 4608 MINUTE, 'USUARIO', @uCuentas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO solicitud_subsanacion (id_reclamo, id_usuario_solicita, detalle_requerido, fecha_solicitud, fecha_atencion) VALUES (@r, @uCuentas, 'Adjuntar el estado de cuenta o voucher de la operación reclamada', @t + INTERVAL 9216 MINUTE, @t + INTERVAL 13824 MINUTE);
SET @s = LAST_INSERT_ID();
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 9216 MINUTE, 'USUARIO', @uCuentas, 'SOLICITUD_SUBSANACION', 'EN_ATENCION', 'EN_OBSERVACION', 'Adjuntar el estado de cuenta o voucher de la operación reclamada');
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, @s, 'sustento-11.pdf', 'almacen_evidencias/prueba-11.pdf', 'PDF', 612, @t + INTERVAL 13824 MINUTE);
INSERT INTO evidencia (id_reclamo, id_solicitud, nombre_original, ruta_archivo, tipo_archivo, tamano_bytes, fecha_carga) VALUES (@r, @s, 'foto-12.jpg', 'almacen_evidencias/prueba-12.jpg', 'JPG', 3214, @t + INTERVAL 13824 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 13824 MINUTE, 'CLIENTE', NULL, 'SUBSANACION', 'EN_OBSERVACION', 'EN_ATENCION', 'El cliente adjuntó 2 archivo(s)');
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uCuentas, 'RECHAZADO', 'Las operaciones fueron realizadas con la clave del titular, por lo que no procede la devolución.', NULL, @t + INTERVAL 18432 MINUTE, 'APROBADA', @uSupervisor, @t + INTERVAL 23040 MINUTE, NULL, @t + INTERVAL 23040 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 18432 MINUTE, 'USUARIO', @uCuentas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (RECHAZADO)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 23040 MINUTE, 'USUARIO', @uSupervisor, 'VISADO_CIERRE', 'RESPONDIDO', 'CERRADO', 'Respuesta versión 1 aprobada');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 23041 MINUTE, 'SISTEMA', NULL, 'AVISO_CORREO', NULL, NULL, 'Aviso de cierre enviado: respuesta publicada al reclamante');

-- DATOS FICTICIOS DE PRUEBA: reclamo 30 (CERRADO, tarjetas, PRESENCIAL)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 31 DAY, '08:00:00') + INTERVAL 240 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB030'), @cTarjetas, @aTarjetas, @uAsesor, @uTarjetas, 'PRESENCIAL', 'OFICINA', 'Tarjeta de crédito', 'Consumo no reconocido en la tarjeta de crédito; solicito la anulación del cargo.', 'CERRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, @t + INTERVAL 8640 MINUTE);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40041130', 'Luis', 'Paredes Ejemplo', '910237570', 'cliente30@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'USUARIO', @uAsesor, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: PRESENCIAL');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2880 MINUTE, 'USUARIO', @uTarjetas, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uTarjetas, 'RECHAZADO', 'Las operaciones fueron realizadas con la clave del titular, por lo que no procede la devolución.', NULL, @t + INTERVAL 5760 MINUTE, 'APROBADA', @uSupervisor, @t + INTERVAL 8640 MINUTE, NULL, @t + INTERVAL 8640 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 5760 MINUTE, 'USUARIO', @uTarjetas, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (RECHAZADO)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 8640 MINUTE, 'USUARIO', @uSupervisor, 'VISADO_CIERRE', 'RESPONDIDO', 'CERRADO', 'Respuesta versión 1 aprobada');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 8641 MINUTE, 'SISTEMA', NULL, 'AVISO_CORREO', NULL, NULL, 'Aviso de cierre enviado: respuesta publicada al reclamante');

-- DATOS FICTICIOS DE PRUEBA: reclamo 31 (CERRADO, creditos, WEB)
SET @t = TIMESTAMP(CURDATE() - INTERVAL 22 DAY, '08:00:00') + INTERVAL 257 MINUTE;
INSERT INTO reclamo (codigo_seguimiento, id_categoria, id_area, id_usuario_registro, id_usuario_responsable, canal_ingreso, canal_incidencia, producto_servicio, descripcion, estado, fecha_registro, fecha_vencimiento, fecha_cierre) VALUES (CONCAT('RCL-', DATE_FORMAT(@t, '%Y%m%d'), '-PRB031'), @cCreditos, @aCreditos, NULL, @uCreditos, 'WEB', 'PAGINA_WEB', 'Préstamo personal', 'La cuota del préstamo se debitó con un monto mayor al del cronograma.', 'CERRADO', @t, DATE(@t) + INTERVAL (CASE DAYOFWEEK(@t) WHEN 1 THEN 19 WHEN 7 THEN 20 ELSE 21 END) DAY, @t + INTERVAL 17280 MINUTE);
SET @r = LAST_INSERT_ID();
INSERT INTO reclamante (id_reclamo, tipo_documento, numero_documento, nombres_razon_social, apellidos, telefono, correo) VALUES (@r, 'DNI', '40042501', 'Rosa', 'Quispe Prueba', '910245489', 'cliente31@ejemplo.com');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t, 'CLIENTE', NULL, 'REGISTRO', NULL, 'REGISTRADO', 'Canal de ingreso: WEB');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 1 MINUTE, 'SISTEMA', NULL, 'DERIVACION_AUTOMATICA', 'REGISTRADO', 'ASIGNADO', NULL);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 2 MINUTE, 'SISTEMA', NULL, 'ENVIO_CODIGO', NULL, NULL, 'Correo enviado: código de seguimiento remitido al correo registrado');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 5760 MINUTE, 'USUARIO', @uCreditos, 'INICIO_ATENCION', 'ASIGNADO', 'EN_ATENCION', NULL);
INSERT INTO respuesta (id_reclamo, numero_version, id_usuario_resolutor, resultado_dictamen, fundamentacion, acciones_correctivas, fecha_registro, estado_visado, id_usuario_supervisor, fecha_visado, observaciones_visado, fecha_publicacion) VALUES (@r, 1, @uCreditos, 'RECHAZADO', 'Las operaciones fueron realizadas con la clave del titular, por lo que no procede la devolución.', NULL, @t + INTERVAL 11520 MINUTE, 'APROBADA', @uSupervisor, @t + INTERVAL 17280 MINUTE, NULL, @t + INTERVAL 17280 MINUTE);
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 11520 MINUTE, 'USUARIO', @uCreditos, 'REGISTRO_RESPUESTA', 'EN_ATENCION', 'RESPONDIDO', 'Respuesta versión 1 (RECHAZADO)');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 17280 MINUTE, 'USUARIO', @uSupervisor, 'VISADO_CIERRE', 'RESPONDIDO', 'CERRADO', 'Respuesta versión 1 aprobada');
INSERT INTO historial_reclamo (id_reclamo, fecha_hora, tipo_responsable, id_usuario, accion, estado_anterior, estado_nuevo, detalle) VALUES (@r, @t + INTERVAL 17281 MINUTE, 'SISTEMA', NULL, 'AVISO_CORREO', NULL, NULL, 'Aviso de cierre enviado: respuesta publicada al reclamante');
