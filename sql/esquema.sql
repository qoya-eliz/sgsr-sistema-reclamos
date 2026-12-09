-- Script del modelo físico - Versión 1.0 - Proyecto final - Grupo 2
-- Se ejecuta sobre un servidor MySQL 8.0 que aún no tiene la base sgsr_reclamos.
-- Crea la base, las tablas, los triggers del historial, los roles y la categoría "Otros".
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS sgsr_reclamos
CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE sgsr_reclamos;
-- 1. rol: Catálogo de roles del personal interno.
CREATE TABLE rol (
id_rol TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
nombre VARCHAR(40) NOT NULL,
descripcion VARCHAR(150) NULL,
CONSTRAINT pk_rol PRIMARY KEY (id_rol),
CONSTRAINT uk_rol_nombre UNIQUE (nombre)
) ENGINE = InnoDB;
-- 2. area_resolutora: Áreas especialistas que atienden los reclamos.
CREATE TABLE area_resolutora (
id_area SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
nombre VARCHAR(80) NOT NULL,
activo BOOLEAN NOT NULL DEFAULT TRUE,
CONSTRAINT pk_area_resolutora PRIMARY KEY (id_area),
CONSTRAINT uk_area_resolutora_nombre UNIQUE (nombre)
) ENGINE = InnoDB;
-- 3. usuario: Personal interno autenticado en el panel de gestión.
CREATE TABLE usuario (
id_usuario INT UNSIGNED NOT NULL AUTO_INCREMENT,
id_rol TINYINT UNSIGNED NOT NULL,
id_area SMALLINT UNSIGNED NULL,
nombres VARCHAR(80) NOT NULL,
apellidos VARCHAR(80) NOT NULL,
correo_institucional VARCHAR(120) NOT NULL,
contrasena_hash VARCHAR(255) NOT NULL,
activo BOOLEAN NOT NULL DEFAULT TRUE,
fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
fecha_baja DATETIME NULL,
CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
CONSTRAINT uk_usuario_correo_institucional UNIQUE (correo_institucional),
CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol) REFERENCES rol (id_rol),
CONSTRAINT fk_usuario_area FOREIGN KEY (id_area) REFERENCES area_resolutora (id_area)
) ENGINE = InnoDB;
-- 4. categoria: Categorías del formulario y su regla de derivación.
CREATE TABLE categoria (
id_categoria SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
id_area SMALLINT UNSIGNED NULL,
nombre VARCHAR(80) NOT NULL,
descripcion VARCHAR(255) NULL,
requiere_triaje BOOLEAN NOT NULL DEFAULT FALSE,
activo BOOLEAN NOT NULL DEFAULT TRUE,
CONSTRAINT pk_categoria PRIMARY KEY (id_categoria),
CONSTRAINT uk_categoria_nombre UNIQUE (nombre),
CONSTRAINT ck_categoria_derivacion CHECK ((requiere_triaje = TRUE AND id_area IS NULL) OR (requiere_triaje = FALSE AND id_area IS NOT NULL)),
CONSTRAINT fk_categoria_area FOREIGN KEY (id_area) REFERENCES area_resolutora (id_area)
) ENGINE = InnoDB;
-- 5. reclamo: Reclamo registrado, su estado actual y su asignación.
CREATE TABLE reclamo (
id_reclamo INT UNSIGNED NOT NULL AUTO_INCREMENT,
codigo_seguimiento VARCHAR(20) NOT NULL,
id_categoria SMALLINT UNSIGNED NOT NULL,
id_area SMALLINT UNSIGNED NULL,
id_usuario_registro INT UNSIGNED NULL,
id_usuario_responsable INT UNSIGNED NULL,
canal_ingreso ENUM('WEB', 'PRESENCIAL') NOT NULL,
canal_incidencia ENUM('OFICINA', 'PAGINA_WEB', 'APLICACION', 'WHATSAPP', 'OTRO') NOT NULL,
producto_servicio VARCHAR(120) NOT NULL,
descripcion TEXT NOT NULL,
estado ENUM('REGISTRADO', 'EN_REVISION', 'ASIGNADO', 'EN_ATENCION', 'EN_OBSERVACION', 'RESPONDIDO', 'CERRADO') NOT NULL DEFAULT 'REGISTRADO',
fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
fecha_vencimiento DATE NOT NULL,
fecha_cierre DATETIME NULL,
fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
CONSTRAINT pk_reclamo PRIMARY KEY (id_reclamo),
CONSTRAINT uk_reclamo_codigo_seguimiento UNIQUE (codigo_seguimiento),
INDEX idx_reclamo_estado_fecha (estado, fecha_registro),
INDEX idx_reclamo_area_estado (id_area, estado),
INDEX idx_reclamo_categoria_fecha (id_categoria, fecha_registro),
INDEX idx_reclamo_estado_vencimiento (estado, fecha_vencimiento),
CONSTRAINT ck_reclamo_canal CHECK ((canal_ingreso = 'WEB' AND id_usuario_registro IS NULL) OR (canal_ingreso = 'PRESENCIAL' AND id_usuario_registro IS NOT NULL)),
CONSTRAINT ck_reclamo_area CHECK (estado IN ('REGISTRADO', 'EN_REVISION') OR id_area IS NOT NULL),
CONSTRAINT ck_reclamo_cierre CHECK ((estado = 'CERRADO') = (fecha_cierre IS NOT NULL)),
CONSTRAINT ck_reclamo_vencimiento CHECK (fecha_vencimiento >= DATE(fecha_registro)),
CONSTRAINT fk_reclamo_categoria FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria),
CONSTRAINT fk_reclamo_area FOREIGN KEY (id_area) REFERENCES area_resolutora (id_area),
CONSTRAINT fk_reclamo_usuario_registro FOREIGN KEY (id_usuario_registro) REFERENCES usuario (id_usuario),
CONSTRAINT fk_reclamo_usuario_responsable FOREIGN KEY (id_usuario_responsable) REFERENCES usuario (id_usuario)
) ENGINE = InnoDB;
-- 6. reclamante: Datos consignados por quien presenta el reclamo (1:1 con reclamo).
CREATE TABLE reclamante (
id_reclamo INT UNSIGNED NOT NULL,
tipo_documento ENUM('DNI', 'CE', 'PASAPORTE', 'RUC') NOT NULL,
numero_documento VARCHAR(15) NOT NULL,
nombres_razon_social VARCHAR(150) NOT NULL,
apellidos VARCHAR(100) NULL,
telefono VARCHAR(20) NULL,
correo VARCHAR(120) NULL,
CONSTRAINT pk_reclamante PRIMARY KEY (id_reclamo),
CONSTRAINT fk_reclamante_reclamo FOREIGN KEY (id_reclamo) REFERENCES reclamo (id_reclamo)
) ENGINE = InnoDB;
-- 7. solicitud_subsanacion: Requerimientos de información que colocan el reclamo “En observación”.
CREATE TABLE solicitud_subsanacion (
id_solicitud INT UNSIGNED NOT NULL AUTO_INCREMENT,
id_reclamo INT UNSIGNED NOT NULL,
id_usuario_solicita INT UNSIGNED NOT NULL,
detalle_requerido VARCHAR(1000) NOT NULL,
fecha_solicitud DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
fecha_atencion DATETIME NULL,
reclamo_pendiente INT UNSIGNED GENERATED ALWAYS AS (IF(fecha_atencion IS NULL, id_reclamo, NULL)) STORED,
CONSTRAINT pk_solicitud_subsanacion PRIMARY KEY (id_solicitud),
CONSTRAINT uk_solicitud_subsanacion_reclamo_pendiente UNIQUE (reclamo_pendiente),
CONSTRAINT uk_solicitud_reclamo UNIQUE (id_solicitud, id_reclamo),
CONSTRAINT ck_solicitud_fechas CHECK (fecha_atencion IS NULL OR fecha_atencion >= fecha_solicitud),
CONSTRAINT fk_solicitud_reclamo FOREIGN KEY (id_reclamo) REFERENCES reclamo (id_reclamo),
CONSTRAINT fk_solicitud_usuario FOREIGN KEY (id_usuario_solicita) REFERENCES usuario (id_usuario)
) ENGINE = InnoDB;
-- 8. evidencia: Archivos del expediente de evidencias.
CREATE TABLE evidencia (
id_evidencia INT UNSIGNED NOT NULL AUTO_INCREMENT,
id_reclamo INT UNSIGNED NOT NULL,
id_solicitud INT UNSIGNED NULL,
nombre_original VARCHAR(255) NOT NULL,
ruta_archivo VARCHAR(255) NOT NULL,
tipo_archivo ENUM('PDF', 'JPG') NOT NULL,
tamano_bytes INT UNSIGNED NOT NULL,
fecha_carga DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT pk_evidencia PRIMARY KEY (id_evidencia),
CONSTRAINT uk_evidencia_ruta_archivo UNIQUE (ruta_archivo),
INDEX idx_evidencia_solicitud (id_solicitud, id_reclamo),
CONSTRAINT ck_evidencia_tamano CHECK (tamano_bytes > 0 AND tamano_bytes <= 5242880),
CONSTRAINT fk_evidencia_reclamo FOREIGN KEY (id_reclamo) REFERENCES reclamo (id_reclamo),
CONSTRAINT fk_evidencia_solicitud FOREIGN KEY (id_solicitud, id_reclamo) REFERENCES solicitud_subsanacion (id_solicitud, id_reclamo)
) ENGINE = InnoDB;
-- 9. respuesta: Versiones de la respuesta, resultado del dictamen y visado.
CREATE TABLE respuesta (
id_respuesta INT UNSIGNED NOT NULL AUTO_INCREMENT,
id_reclamo INT UNSIGNED NOT NULL,
numero_version TINYINT UNSIGNED NOT NULL,
id_usuario_resolutor INT UNSIGNED NOT NULL,
resultado_dictamen ENUM('ATENDIDO', 'APROBADO_PARCIALMENTE', 'RECHAZADO') NOT NULL,
fundamentacion TEXT NOT NULL,
acciones_correctivas TEXT NULL,
fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
estado_visado ENUM('PENDIENTE', 'APROBADA', 'OBSERVADA') NOT NULL DEFAULT 'PENDIENTE',
id_usuario_supervisor INT UNSIGNED NULL,
fecha_visado DATETIME NULL,
observaciones_visado VARCHAR(1000) NULL,
fecha_publicacion DATETIME NULL,
reclamo_pendiente INT UNSIGNED GENERATED ALWAYS AS (IF(estado_visado = 'PENDIENTE', id_reclamo, NULL)) STORED,
reclamo_aprobado INT UNSIGNED GENERATED ALWAYS AS (IF(estado_visado = 'APROBADA', id_reclamo, NULL)) STORED,
CONSTRAINT pk_respuesta PRIMARY KEY (id_respuesta),
CONSTRAINT uk_respuesta_reclamo_pendiente UNIQUE (reclamo_pendiente),
CONSTRAINT uk_respuesta_reclamo_aprobado UNIQUE (reclamo_aprobado),
CONSTRAINT uk_respuesta_version UNIQUE (id_reclamo, numero_version),
INDEX idx_respuesta_visado_fecha (estado_visado, fecha_registro),
CONSTRAINT ck_respuesta_version CHECK (numero_version >= 1),
CONSTRAINT ck_respuesta_visado CHECK ((estado_visado = 'PENDIENTE' AND id_usuario_supervisor IS NULL AND fecha_visado IS NULL AND observaciones_visado IS NULL AND fecha_publicacion IS NULL) OR (estado_visado = 'APROBADA' AND id_usuario_supervisor IS NOT NULL AND fecha_visado IS NOT NULL AND observaciones_visado IS NULL AND fecha_publicacion IS NOT NULL) OR (estado_visado = 'OBSERVADA' AND id_usuario_supervisor IS NOT NULL AND fecha_visado IS NOT NULL AND observaciones_visado IS NOT NULL AND fecha_publicacion IS NULL)),
CONSTRAINT fk_respuesta_reclamo FOREIGN KEY (id_reclamo) REFERENCES reclamo (id_reclamo),
CONSTRAINT fk_respuesta_resolutor FOREIGN KEY (id_usuario_resolutor) REFERENCES usuario (id_usuario),
CONSTRAINT fk_respuesta_supervisor FOREIGN KEY (id_usuario_supervisor) REFERENCES usuario (id_usuario)
) ENGINE = InnoDB;
-- 10. historial_reclamo: Bitácora inmutable de acciones y cambios de estado.
CREATE TABLE historial_reclamo (
id_historial BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
id_reclamo INT UNSIGNED NOT NULL,
fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
tipo_responsable ENUM('SISTEMA', 'CLIENTE', 'USUARIO') NOT NULL,
id_usuario INT UNSIGNED NULL,
accion ENUM('REGISTRO', 'DERIVACION_AUTOMATICA', 'ENVIO_A_TRIAJE', 'DERIVACION_TRIAJE', 'INICIO_ATENCION', 'SOLICITUD_SUBSANACION', 'SUBSANACION', 'REGISTRO_RESPUESTA', 'DEVOLUCION_RESPUESTA', 'VISADO_CIERRE', 'ENVIO_CODIGO', 'AVISO_CORREO') NOT NULL,
estado_anterior ENUM('REGISTRADO', 'EN_REVISION', 'ASIGNADO', 'EN_ATENCION', 'EN_OBSERVACION', 'RESPONDIDO', 'CERRADO') NULL,
estado_nuevo ENUM('REGISTRADO', 'EN_REVISION', 'ASIGNADO', 'EN_ATENCION', 'EN_OBSERVACION', 'RESPONDIDO', 'CERRADO') NULL,
detalle VARCHAR(500) NULL,
CONSTRAINT pk_historial_reclamo PRIMARY KEY (id_historial),
INDEX idx_historial_reclamo_fecha (id_reclamo, fecha_hora),
CONSTRAINT ck_historial_responsable CHECK ((tipo_responsable = 'USUARIO') = (id_usuario IS NOT NULL)),
CONSTRAINT fk_historial_reclamo FOREIGN KEY (id_reclamo) REFERENCES reclamo (id_reclamo),
CONSTRAINT fk_historial_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
) ENGINE = InnoDB;
-- Inmutabilidad del historial (RN11)
DELIMITER $$
CREATE TRIGGER trg_historial_no_update BEFORE UPDATE ON historial_reclamo
FOR EACH ROW
SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El historial del reclamo no se modifica';$$
CREATE TRIGGER trg_historial_no_delete BEFORE DELETE ON historial_reclamo
FOR EACH ROW
SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El historial del reclamo no se elimina';$$
DELIMITER ;
-- Datos iniciales documentados en el apartado 2.1 (roles y categoría de triaje)
INSERT INTO rol (nombre, descripcion) VALUES
('Asesor de Atención', 'Registro asistido de reclamos'),
('Analista de Triaje', 'Evaluación y derivación de la categoría Otros'),
('Analista Resolutor', 'Atención y respuesta de reclamos de su área'),
('Supervisor de Cumplimiento', 'Visado, cierre y reportes'),
('Administrador del Sistema', 'Usuarios, roles, categorías y reportes');
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje)
VALUES (NULL, 'Otros', 'Reclamos que requieren evaluación del Analista de Triaje', TRUE);