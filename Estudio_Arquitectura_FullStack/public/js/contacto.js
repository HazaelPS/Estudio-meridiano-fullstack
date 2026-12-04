// ===== Modo oscuro =====
const botonTema = document.getElementById("tema");
function etiquetaTema() {
    const oscuro = document.documentElement.getAttribute("data-bs-theme") === "dark";
    botonTema.textContent = oscuro ? "Modo claro" : "Modo oscuro";
    botonTema.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
}
botonTema.addEventListener("click", function () {
    const nuevo = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-bs-theme", nuevo);
    try { localStorage.setItem("tema", nuevo); } catch (e) {}
    etiquetaTema();
});
etiquetaTema();
document.getElementById("anio").textContent = new Date().getFullYear();

// ===== Envío real al backend Node.js + Express + MySQL =====
const formulario = document.getElementById("formulario");
const confirmacion = document.getElementById("confirmacion");

formulario.addEventListener("submit", async function (e) {
    e.preventDefault();
    confirmacion.classList.add("d-none");
    confirmacion.classList.remove("alert-success", "alert-danger");

    ["nombre", "correo", "mensaje"].forEach(function (id) {
        const c = document.getElementById(id);
        c.value = c.value.trim();
    });

    if (!formulario.checkValidity()) {
        formulario.classList.add("was-validated");
        return;
    }

    const payload = {
        nombre: document.getElementById("nombre").value,
        correo: document.getElementById("correo").value,
        telefono: document.getElementById("telefono").value,
        tipo_proyecto: document.getElementById("tipo").value,
        mensaje: document.getElementById("mensaje").value
    };

    try {
        const res = await fetch("/api/cotizaciones", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (res.ok && data.ok) {
            confirmacion.textContent = data.mensaje;
            confirmacion.classList.add("alert-success");
            confirmacion.classList.remove("d-none");
            formulario.reset();
            formulario.classList.remove("was-validated");
        } else {
            throw new Error(data.mensaje || "No se pudo guardar la cotización");
        }
    } catch (error) {
        confirmacion.textContent = "Error al conectar con el servidor: " + error.message;
        confirmacion.classList.add("alert-danger");
        confirmacion.classList.remove("d-none");
    }
});
