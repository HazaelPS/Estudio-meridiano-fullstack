// ===== Modo oscuro =====
const botonTema = document.getElementById("tema");
function etiquetaTema() {
    const oscuro = document.documentElement.getAttribute("data-bs-theme") === "dark";
    botonTema.textContent = oscuro ? "Modo claro" : "Modo oscuro";
}
botonTema.addEventListener("click", () => {
    const nuevo = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-bs-theme", nuevo);
    try { localStorage.setItem("tema", nuevo); } catch (e) {}
    etiquetaTema();
});
etiquetaTema();

const alertaGlobal = document.getElementById("alerta-global");
function mostrarAlerta(mensaje, tipo = "success") {
    alertaGlobal.textContent = mensaje;
    alertaGlobal.className = `alert alert-${tipo}`;
    setTimeout(() => alertaGlobal.classList.add("d-none"), 4500);
}

// ===== CRUD PROYECTOS =====
const formProyecto = document.getElementById("form-proyecto");
const tbodyProyectos = document.getElementById("lista-proyectos-admin");
const btnCancelar = document.getElementById("btn-cancelar-edicion");
const tituloForm = document.getElementById("titulo-form-proyecto");
const btnGuardar = document.getElementById("btn-guardar-proyecto");

async function cargarProyectos(idUnico = null) {
    try {
        const url = idUnico ? `/api/proyectos/${idUnico}` : "/api/proyectos";
        const res = await fetch(url);
        const json = await res.json();
        if (!res.ok || !json.ok) {
            mostrarAlerta(json.mensaje || "No encontrado", "warning");
            return;
        }
        const lista = Array.isArray(json.datos) ? json.datos : [json.datos];
        tbodyProyectos.innerHTML = lista.map(p => `
            <tr>
                <td><strong>${p.id}</strong></td>
                <td>${p.titulo}</td>
                <td><span class="badge bg-secondary">${p.categoria}</span></td>
                <td>${p.ubicacion}</td>
                <td>${p.anio}</td>
                <td>${p.estado === 'en_proceso' ? '<span class="badge bg-warning text-dark">En proceso</span>' : '<span class="badge bg-success">Completado</span>'}</td>
                <td>${p.avance}%</td>
                <td class="text-nowrap">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="editarProyecto(${p.id})">Editar (UPDATE)</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="eliminarProyecto(${p.id})">Eliminar (DELETE)</button>
                </td>
            </tr>
        `).join("");
    } catch (err) {
        mostrarAlerta("Error de conexión con la API: " + err.message, "danger");
    }
}

formProyecto.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("proyecto-id").value;
    const payload = {
        titulo: document.getElementById("titulo").value,
        categoria: document.getElementById("categoria").value,
        ubicacion: document.getElementById("ubicacion").value,
        anio: Number(document.getElementById("anio").value),
        estado: document.getElementById("estado").value,
        fecha_inicio: document.getElementById("fecha_inicio").value || null,
        avance: Number(document.getElementById("avance").value),
        imagen: document.getElementById("imagen").value,
        descripcion: document.getElementById("descripcion").value
    };

    const metodo = id ? "PUT" : "POST";
    const url = id ? `/api/proyectos/${id}` : "/api/proyectos";

    try {
        const res = await fetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (res.ok && json.ok) {
            mostrarAlerta(json.mensaje, "success");
            resetFormularioProyecto();
            cargarProyectos();
        } else {
            mostrarAlerta(json.mensaje || "Error en la operación", "danger");
        }
    } catch (err) {
        mostrarAlerta("Error: " + err.message, "danger");
    }
});

window.editarProyecto = async function (id) {
    const res = await fetch(`/api/proyectos/${id}`);
    const json = await res.json();
    if (!json.ok) return;
    const p = json.datos;

    document.getElementById("proyecto-id").value = p.id;
    document.getElementById("titulo").value = p.titulo;
    document.getElementById("categoria").value = p.categoria;
    document.getElementById("ubicacion").value = p.ubicacion;
    document.getElementById("anio").value = p.anio;
    document.getElementById("estado").value = p.estado;
    document.getElementById("fecha_inicio").value = p.fecha_inicio ? p.fecha_inicio.split("T")[0] : "";
    document.getElementById("avance").value = p.avance;
    document.getElementById("imagen").value = p.imagen || "img/casa-barranca.jpg";
    document.getElementById("descripcion").value = p.descripcion;

    tituloForm.textContent = `Editando Proyecto #${p.id}`;
    btnGuardar.textContent = "Actualizar en MySQL (UPDATE)";
    btnCancelar.classList.remove("d-none");
    window.scrollTo({ top: 0, behavior: "smooth" });
};

function resetFormularioProyecto() {
    formProyecto.reset();
    document.getElementById("proyecto-id").value = "";
    tituloForm.textContent = "Registrar Nuevo Proyecto / Obra";
    btnGuardar.textContent = "Guardar en MySQL (CREATE)";
    btnCancelar.classList.add("d-none");
}

btnCancelar.addEventListener("click", resetFormularioProyecto);

window.eliminarProyecto = async function (id) {
    if (!confirm(`¿Seguro que deseas eliminar el proyecto #${id} de MySQL?`)) return;
    const res = await fetch(`/api/proyectos/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.ok) {
        mostrarAlerta(json.mensaje, "success");
        cargarProyectos();
    } else {
        mostrarAlerta(json.mensaje, "danger");
    }
};

document.getElementById("btn-buscar-id").addEventListener("click", () => {
    const id = document.getElementById("buscar-id").value.trim();
    if (id) cargarProyectos(id);
});

document.getElementById("btn-recargar").addEventListener("click", () => {
    document.getElementById("buscar-id").value = "";
    cargarProyectos();
});

// ===== CRUD COTIZACIONES =====
const tbodyCotizaciones = document.getElementById("lista-cotizaciones-admin");

async function cargarCotizaciones() {
    try {
        const res = await fetch("/api/cotizaciones");
        const json = await res.json();
        if (!json.ok) return;
        tbodyCotizaciones.innerHTML = json.datos.map(c => `
            <tr>
                <td><strong>${c.id}</strong></td>
                <td>${c.nombre}</td>
                <td>${c.correo}<br><small>${c.telefono || 'Sin teléfono'}</small></td>
                <td>${c.tipo_proyecto}</td>
                <td>${c.mensaje}</td>
                <td>
                    <select class="form-select form-select-sm" onchange="actualizarEstadoCotizacion(${c.id}, this.value)">
                        <option value="pendiente" ${c.estado_seguimiento === 'pendiente' ? 'selected' : ''}>Pendiente</option>
                        <option value="en_revision" ${c.estado_seguimiento === 'en_revision' ? 'selected' : ''}>En revisión</option>
                        <option value="respondida" ${c.estado_seguimiento === 'respondida' ? 'selected' : ''}>Respondida</option>
                        <option value="cerrada" ${c.estado_seguimiento === 'cerrada' ? 'selected' : ''}>Cerrada</option>
                    </select>
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-danger" onclick="eliminarCotizacion(${c.id})">Eliminar</button>
                </td>
            </tr>
        `).join("");
    } catch (e) {}
}

window.actualizarEstadoCotizacion = async function (id, estado_seguimiento) {
    const res = await fetch(`/api/cotizaciones/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado_seguimiento })
    });
    const json = await res.json();
    if (json.ok) mostrarAlerta(`Cotización #${id} actualizada a "${estado_seguimiento}"`, "info");
};

window.eliminarCotizacion = async function (id) {
    if (!confirm(`¿Eliminar la cotización #${id}?`)) return;
    const res = await fetch(`/api/cotizaciones/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.ok) {
        mostrarAlerta(json.mensaje, "success");
        cargarCotizaciones();
    }
};

cargarProyectos();
cargarCotizaciones();
