const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');

// 1. READ ALL - Listar todas las cotizaciones recibidas
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM cotizaciones ORDER BY creado_en DESC');
        res.json({ ok: true, total: rows.length, datos: rows });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al consultar cotizaciones', error: error.message });
    }
});

// 2. READ ONE - Obtener una cotización por ID
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM cotizaciones WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Cotización no encontrada' });
        }
        res.json({ ok: true, datos: rows[0] });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al consultar la cotización', error: error.message });
    }
});

// 3. CREATE - Guardar una nueva solicitud de cotización desde el formulario
router.post('/', async (req, res) => {
    try {
        const { nombre, correo, telefono, tipo, tipo_proyecto, mensaje } = req.body;
        const tipoFinal = tipo_proyecto || tipo || 'vivienda';

        if (!nombre || !correo || !mensaje) {
            return res.status(400).json({ ok: false, mensaje: 'Nombre, correo y mensaje son obligatorios' });
        }

        const [result] = await pool.query(
            `INSERT INTO cotizaciones (nombre, correo, telefono, tipo_proyecto, mensaje)
             VALUES (?, ?, ?, ?, ?)`,
            [nombre.trim(), correo.trim(), telefono ? telefono.trim() : null, tipoFinal, mensaje.trim()]
        );

        const [nueva] = await pool.query('SELECT * FROM cotizaciones WHERE id = ?', [result.insertId]);
        res.status(201).json({
            ok: true,
            mensaje: `Gracias, ${nombre.trim()}. Tu solicitud (#${result.insertId}) ha sido registrada en nuestra base de datos.`,
            datos: nueva[0]
        });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al registrar la cotización', error: error.message });
    }
});

// 4. UPDATE - Actualizar estado de seguimiento de una cotización
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { estado_seguimiento, mensaje } = req.body;
        const [existe] = await pool.query('SELECT * FROM cotizaciones WHERE id = ?', [id]);
        if (existe.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Cotización no encontrada' });
        }

        const nuevoEstado = estado_seguimiento || existe[0].estado_seguimiento;
        const nuevoMensaje = mensaje !== undefined ? mensaje.trim() : existe[0].mensaje;

        await pool.query(
            'UPDATE cotizaciones SET estado_seguimiento = ?, mensaje = ? WHERE id = ?',
            [nuevoEstado, nuevoMensaje, id]
        );

        const [actualizada] = await pool.query('SELECT * FROM cotizaciones WHERE id = ?', [id]);
        res.json({ ok: true, mensaje: 'Cotización actualizada correctamente', datos: actualizada[0] });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al actualizar la cotización', error: error.message });
    }
});

// 5. DELETE - Eliminar una cotización por ID
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM cotizaciones WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Cotización no encontrada' });
        }
        res.json({ ok: true, mensaje: `Cotización con ID ${id} eliminada correctamente` });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al eliminar la cotización', error: error.message });
    }
});

module.exports = router;
