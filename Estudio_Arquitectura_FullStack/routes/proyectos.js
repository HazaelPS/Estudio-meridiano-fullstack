const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');

// 1. READ ALL - Obtener todos los proyectos (con filtro opcional por categoría o estado)
router.get('/', async (req, res) => {
    try {
        const { categoria, estado } = req.query;
        let sql = 'SELECT * FROM proyectos WHERE 1=1';
        const params = [];

        if (categoria && categoria !== 'todos') {
            sql += ' AND categoria = ?';
            params.push(categoria);
        }
        if (estado) {
            sql += ' AND estado = ?';
            params.push(estado);
        }
        sql += ' ORDER BY id DESC';

        const [rows] = await pool.query(sql, params);
        res.json({ ok: true, total: rows.length, datos: rows });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al consultar proyectos', error: error.message });
    }
});

// 2. READ ONE - Obtener un proyecto por ID
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM proyectos WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Proyecto no encontrado' });
        }
        res.json({ ok: true, datos: rows[0] });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al buscar el proyecto', error: error.message });
    }
});

// 3. CREATE - Registrar un nuevo proyecto
router.post('/', async (req, res) => {
    try {
        const { titulo, categoria, ubicacion, anio, descripcion, imagen, estado, fecha_inicio, avance } = req.body;
        if (!titulo || !categoria || !ubicacion || !anio || !descripcion) {
            return res.status(400).json({ ok: false, mensaje: 'Faltan campos obligatorios (titulo, categoria, ubicacion, anio, descripcion)' });
        }

        const est = estado || 'completado';
        const av = avance !== undefined ? Number(avance) : (est === 'completado' ? 100 : 0);
        const img = imagen && imagen.trim() !== '' ? imagen.trim() : 'img/casa-barranca.jpg';
        const fInicio = fecha_inicio || null;

        const [result] = await pool.query(
            `INSERT INTO proyectos (titulo, categoria, ubicacion, anio, descripcion, imagen, estado, fecha_inicio, avance)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [titulo.trim(), categoria, ubicacion.trim(), Number(anio), descripcion.trim(), img, est, fInicio, av]
        );

        const [nuevo] = await pool.query('SELECT * FROM proyectos WHERE id = ?', [result.insertId]);
        res.status(201).json({ ok: true, mensaje: 'Proyecto creado correctamente', datos: nuevo[0] });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al crear el proyecto', error: error.message });
    }
});

// 4. UPDATE - Actualizar un proyecto existente por ID
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [existe] = await pool.query('SELECT * FROM proyectos WHERE id = ?', [id]);
        if (existe.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Proyecto no encontrado' });
        }

        const actual = existe[0];
        const titulo = req.body.titulo !== undefined ? req.body.titulo.trim() : actual.titulo;
        const categoria = req.body.categoria !== undefined ? req.body.categoria : actual.categoria;
        const ubicacion = req.body.ubicacion !== undefined ? req.body.ubicacion.trim() : actual.ubicacion;
        const anio = req.body.anio !== undefined ? Number(req.body.anio) : actual.anio;
        const descripcion = req.body.descripcion !== undefined ? req.body.descripcion.trim() : actual.descripcion;
        const imagen = req.body.imagen !== undefined ? req.body.imagen.trim() : actual.imagen;
        const estado = req.body.estado !== undefined ? req.body.estado : actual.estado;
        const fecha_inicio = req.body.fecha_inicio !== undefined ? (req.body.fecha_inicio || null) : actual.fecha_inicio;
        const avance = req.body.avance !== undefined ? Number(req.body.avance) : actual.avance;

        await pool.query(
            `UPDATE proyectos
             SET titulo = ?, categoria = ?, ubicacion = ?, anio = ?, descripcion = ?, imagen = ?, estado = ?, fecha_inicio = ?, avance = ?
             WHERE id = ?`,
            [titulo, categoria, ubicacion, anio, descripcion, imagen, estado, fecha_inicio, avance, id]
        );

        const [actualizado] = await pool.query('SELECT * FROM proyectos WHERE id = ?', [id]);
        res.json({ ok: true, mensaje: 'Proyecto actualizado correctamente', datos: actualizado[0] });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al actualizar el proyecto', error: error.message });
    }
});

// 5. DELETE - Eliminar un proyecto por ID
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM proyectos WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Proyecto no encontrado' });
        }
        res.json({ ok: true, mensaje: `Proyecto con ID ${id} eliminado correctamente` });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al eliminar el proyecto', error: error.message });
    }
});

module.exports = router;
