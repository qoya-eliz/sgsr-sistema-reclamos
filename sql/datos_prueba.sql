-- =====================================================================
-- DATOS DE PRUEBA FICTICIOS - Proyecto académico (Grupo 2)
-- No corresponden a áreas, categorías ni personas reales del banco.
-- Requiere haber ejecutado antes sql/esquema.sql (que ya inserta roles y la categoría "Otros").
-- Contraseña de todos los usuarios de prueba: Clave123*  (hash bcrypt)
-- Alternativa: npm run sembrar crea los mismos usuarios generando el hash con bcrypt.
-- =====================================================================
USE sgsr_reclamos;

-- [FICTICIO] Áreas resolutoras
INSERT INTO area_resolutora (nombre) VALUES
('Tarjetas'),
('Créditos'),
('Cuentas');

-- [FICTICIO] Categorías asociadas a las áreas (derivación automática, sin triaje)
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje)
SELECT id_area, 'Tarjetas de crédito y débito', 'Categoría de prueba derivada al área Tarjetas', FALSE
FROM area_resolutora WHERE nombre = 'Tarjetas';
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje)
SELECT id_area, 'Créditos y préstamos', 'Categoría de prueba derivada al área Créditos', FALSE
FROM area_resolutora WHERE nombre = 'Créditos';
INSERT INTO categoria (id_area, nombre, descripcion, requiere_triaje)
SELECT id_area, 'Cuentas y depósitos', 'Categoría de prueba derivada al área Cuentas', FALSE
FROM area_resolutora WHERE nombre = 'Cuentas';

-- [FICTICIO] Usuarios internos de prueba (uno por rol)
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash)
SELECT id_rol, NULL, 'Ana', 'Asesora Prueba', 'asesor@ejemplo.com', '$2b$10$NJwAmY8J9YpwDB84cn7dWug54bb5oKhSnn0kfizmq/FQlNFcO..GG'
FROM rol WHERE nombre = 'Asesor de Atención';
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash)
SELECT id_rol, NULL, 'Tomás', 'Triaje Prueba', 'triaje@ejemplo.com', '$2b$10$NJwAmY8J9YpwDB84cn7dWug54bb5oKhSnn0kfizmq/FQlNFcO..GG'
FROM rol WHERE nombre = 'Analista de Triaje';
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash)
SELECT r.id_rol, a.id_area, 'Rosa', 'Resolutora Prueba', 'resolutor@ejemplo.com', '$2b$10$NJwAmY8J9YpwDB84cn7dWug54bb5oKhSnn0kfizmq/FQlNFcO..GG'
FROM rol r, area_resolutora a WHERE r.nombre = 'Analista Resolutor' AND a.nombre = 'Tarjetas';
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash)
SELECT id_rol, NULL, 'Sergio', 'Supervisor Prueba', 'supervisor@ejemplo.com', '$2b$10$NJwAmY8J9YpwDB84cn7dWug54bb5oKhSnn0kfizmq/FQlNFcO..GG'
FROM rol WHERE nombre = 'Supervisor de Cumplimiento';
INSERT INTO usuario (id_rol, id_area, nombres, apellidos, correo_institucional, contrasena_hash)
SELECT id_rol, NULL, 'Adela', 'Admin Prueba', 'admin@ejemplo.com', '$2b$10$NJwAmY8J9YpwDB84cn7dWug54bb5oKhSnn0kfizmq/FQlNFcO..GG'
FROM rol WHERE nombre = 'Administrador del Sistema';
