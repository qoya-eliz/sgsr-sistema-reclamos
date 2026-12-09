-- =====================================================================
-- DATOS INICIALES DE PRODUCCIÓN - Versión 1.0 - Proyecto final - Grupo 2
-- Se ejecuta una sola vez, después de sql/esquema.sql.
-- Los roles y la categoría "Otros" ya los crea sql/esquema.sql.
-- Crea solo la cuenta del Administrador del Sistema:
--   correo:               admin@ejemplo.com  (referencial; el banco lo reemplaza)
--   contraseña temporal:  Temporal#2026      (hash bcrypt, 10 rondas)
-- Cambie la contraseña temporal apenas termine la instalación
-- (ver docs/manual_instalacion.md, "Cambiar la contraseña temporal").
-- =====================================================================
USE sgsr_reclamos;
SET NAMES utf8mb4;

SET @rAdmin = (SELECT id_rol FROM rol WHERE nombre = 'Administrador del Sistema');

INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash)
VALUES (
    @rAdmin,
    NULL,
    'Administrador',
    'del Sistema',
    'admin@ejemplo.com',
    '$2b$10$gQHkAtsgY.E.G1ZBTch6KucHMcaRJyVrmXHsZHIAWyxv2DnG9uVii'
);
