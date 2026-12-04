// Ejecutar con: node evidencias/probar_crud.js (con el servidor encendido en el puerto 3000)
const BASE_URL = 'http://localhost:3000/api/proyectos';

async function ejecutarPruebasCRUD() {
    console.log('=== INICIANDO PRUEBAS DE LAS 5 OPERACIONES CRUD ===\n');

    // 1. CREATE
    const resCreate = await fetch(BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            titulo: 'Pabellón Hidalgo',
            categoria: 'cultural',
            ubicacion: 'Mineral del Chico',
            anio: 2026,
            descripcion: 'Mirador y centro de interpretación ambiental.',
            estado: 'en_proceso',
            fecha_inicio: '2026-11-01',
            avance: 25
        })
    });
    const creado = await resCreate.json();
    console.log('1. CREATE (POST):', resCreate.status, creado);
    const idCreado = creado.datos.id;

    // 2. READ ALL
    const resReadAll = await fetch(BASE_URL);
    const todos = await resReadAll.json();
    console.log('\n2. READ ALL (GET):', resReadAll.status, `Total registros: ${todos.total}`);

    // 3. READ ONE
    const resReadOne = await fetch(`${BASE_URL}/${idCreado}`);
    const uno = await resReadOne.json();
    console.log('\n3. READ ONE (GET /:id):', resReadOne.status, uno.datos);

    // 4. UPDATE
    const resUpdate = await fetch(`${BASE_URL}/${idCreado}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avance: 100, estado: 'completado' })
    });
    const actualizado = await resUpdate.json();
    console.log('\n4. UPDATE (PUT /:id):', resUpdate.status, actualizado.datos);

    // 5. DELETE
    const resDelete = await fetch(`${BASE_URL}/${idCreado}`, { method: 'DELETE' });
    const eliminado = await resDelete.json();
    console.log('\n5. DELETE (DELETE /:id):', resDelete.status, eliminado);
}

ejecutarPruebasCRUD().catch(console.error);
