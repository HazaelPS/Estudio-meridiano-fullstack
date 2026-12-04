const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const { verificarConexion } = require('./config/db');
const proyectosRouter = require('./routes/proyectos');
const cotizacionesRouter = require('./routes/cotizaciones');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (HTML, CSS, JS, imágenes)
app.use(express.static(path.join(__dirname, 'public')));

// Rutas de la API REST (CRUD)
app.use('/api/proyectos', proyectosRouter);
app.use('/api/cotizaciones', cotizacionesRouter);

// Ruta principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, async () => {
    console.log(`Servidor de Estudio Meridiano activo en http://localhost:${PORT}`);
    await verificarConexion();
});
