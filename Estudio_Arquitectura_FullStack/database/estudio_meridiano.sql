-- ============================================================================
-- Script SQL de creación de base de datos: Estudio Meridiano
-- Motor: MySQL 8.0+ / MariaDB
-- ============================================================================

DROP DATABASE IF EXISTS estudio_meridiano;
CREATE DATABASE estudio_meridiano
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE estudio_meridiano;

-- ----------------------------------------------------------------------------
-- Tabla 1: proyectos (Portafolio y Obras en proceso)
-- ----------------------------------------------------------------------------
CREATE TABLE proyectos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(120) NOT NULL,
    categoria ENUM('vivienda', 'comercial', 'cultural') NOT NULL,
    ubicacion VARCHAR(120) NOT NULL,
    anio YEAR NOT NULL,
    descripcion TEXT NOT NULL,
    imagen VARCHAR(255) DEFAULT 'img/casa-barranca.jpg',
    estado ENUM('completado', 'en_proceso') NOT NULL DEFAULT 'completado',
    fecha_inicio DATE NULL,
    avance TINYINT UNSIGNED NOT NULL DEFAULT 100 CHECK (avance <= 100),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- Tabla 2: cotizaciones (Solicitudes del formulario de contacto)
-- ----------------------------------------------------------------------------
CREATE TABLE cotizaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(120) NOT NULL,
    telefono VARCHAR(20) NULL,
    tipo_proyecto ENUM('vivienda', 'comercial', 'cultural', 'otro') NOT NULL DEFAULT 'vivienda',
    mensaje TEXT NOT NULL,
    estado_seguimiento ENUM('pendiente', 'en_revision', 'respondida', 'cerrada') NOT NULL DEFAULT 'pendiente',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- Datos iniciales (Seed) basados en el sitio original de Estudio Meridiano
-- ----------------------------------------------------------------------------
INSERT INTO proyectos (titulo, categoria, ubicacion, anio, descripcion, imagen, estado, fecha_inicio, avance) VALUES
('Casa Barranca', 'vivienda', 'Tula de Allende', 2025, 'Vivienda de dos niveles con balcones, persianas de madera y patio central.', 'img/casa-barranca.jpg', 'completado', '2024-06-01', 100),
('Centro Cultural Tepeji', 'cultural', 'Tepeji del Río', 2024, 'Sala de exposiciones, aulas y plaza cubierta para eventos.', 'img/centro-cultural.jpg', 'completado', '2023-08-15', 100),
('Oficinas Plaza Norte', 'comercial', 'Pachuca', 2025, 'Remodelación de oficinas con ventilación cruzada y luz natural.', 'img/oficinas.jpg', 'completado', '2024-11-10', 100),
('Torre Altavista', 'comercial', 'Pachuca', 2024, 'Edificio de oficinas de 24 niveles con fachada de ventanas modulares.', 'img/torre.jpg', 'completado', '2023-02-20', 100),
('Casa Los Pinos', 'vivienda', 'Pachuca', 2026, 'Residencia unifamiliar sustentable con captación pluvial.', 'img/casa-barranca.jpg', 'en_proceso', '2026-07-15', 70),
('Clínica Dental Centro', 'comercial', 'Tula de Allende', 2026, 'Adecuación de consultorios médicos y sala de espera.', 'img/oficinas.jpg', 'en_proceso', '2026-09-03', 45),
('Hotel Boutique Mineral', 'comercial', 'Real del Monte', 2026, 'Restauración arquitectónica y diseño de 12 habitaciones.', 'img/torre.jpg', 'en_proceso', '2026-10-20', 10);

INSERT INTO cotizaciones (nombre, correo, telefono, tipo_proyecto, mensaje, estado_seguimiento) VALUES
('Ana López Mendoza', 'ana.lopez@ejemplo.com', '7711234567', 'vivienda', 'Me interesa cotizar el diseño y construcción de una casa habitación de 2 niveles en Pachuca.', 'pendiente'),
('Carlos Hernández', 'carlos.h@empresa.mx', '7739876543', 'comercial', 'Requiero remodelación para un local comercial de 180 m2 en Tula.', 'en_revision');
