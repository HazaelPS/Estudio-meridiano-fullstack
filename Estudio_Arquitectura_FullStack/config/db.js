const mysql = require('mysql2/promise');
require('dotenv').config();

// Pool de conexiones a MySQL usando variables de entorno con valores por defecto
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'estudio_meridiano',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4'
});

// Verificación inicial de conexión
async function verificarConexion() {
    try {
        const connection = await pool.getConnection();
        console.log('Conexión exitosa a la base de datos MySQL:', process.env.DB_NAME || 'estudio_meridiano');
        connection.release();
    } catch (error) {
        console.error('Error al conectar con MySQL:', error.message);
    }
}

module.exports = { pool, verificarConexion };
