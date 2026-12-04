// ===== Modo oscuro y año =====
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

// ===== Filtro de proyectos =====
let filtroActivo = "todos";
const botonesFiltro = document.querySelectorAll(".filtro");

function aplicarFiltro() {
    const proyectos = document.querySelectorAll("#rejilla > article");
    proyectos.forEach(function (p) {
        p.classList.toggle("oculto", !(filtroActivo === "todos" || p.dataset.categoria === filtroActivo));
    });
}

botonesFiltro.forEach(function (boton) {
    boton.addEventListener("click", function () {
        botonesFiltro.forEach(function (b) { b.classList.remove("activo"); b.setAttribute("aria-pressed", "false"); });
        boton.classList.add("activo");
        boton.setAttribute("aria-pressed", "true");
        filtroActivo = boton.dataset.filtro;
        aplicarFiltro();
    });
});

// ===== Carga dinámica desde API Express + MySQL =====
async function cargarProyectosDesdeBD() {
    try {
        const res = await fetch('/api/proyectos');
        if (!res.ok) return;
        const json = await res.json();
        if (!json.ok || !Array.isArray(json.datos) || json.datos.length === 0) return;

        const completados = json.datos.filter(p => p.estado === 'completado');
        const enProceso = json.datos.filter(p => p.estado === 'en_proceso');

        const rejilla = document.getElementById('rejilla');
        if (rejilla && completados.length > 0) {
            rejilla.innerHTML = completados.map(p => `
                <article class="anim" data-categoria="${p.categoria}">
                    <div class="card h-100">
                        <div class="marco"><img src="${p.imagen || 'img/casa-barranca.jpg'}" class="card-img-top foto" alt="${p.titulo}" loading="lazy"></div>
                        <div class="card-body">
                            <h3 class="card-title">${p.titulo}</h3>
                            <p class="card-text">${p.descripcion} ${p.ubicacion}, ${p.anio}.</p>
                        </div>
                    </div>
                </article>
            `).join('');
            aplicarFiltro();
        }

        const tablaObras = document.getElementById('tabla-obras');
        if (tablaObras && enProceso.length > 0) {
            tablaObras.innerHTML = enProceso.map(o => {
                const fecha = o.fecha_inicio
                    ? new Date(o.fecha_inicio).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
                    : 'Por definir';
                return `
                    <tr>
                        <td>${fecha}</td>
                        <td>${o.titulo}</td>
                        <td>${o.ubicacion}</td>
                        <td>
                            <div class="progress" role="progressbar" aria-label="Avance de ${o.titulo}" aria-valuenow="${o.avance}" aria-valuemin="0" aria-valuemax="100">
                                <div class="progress-bar" style="width:${o.avance}%">${o.avance}%</div>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');
        }
    } catch (err) {
        console.log("Mostrando catálogo estático de respaldo:", err.message);
    }
}

cargarProyectosDesdeBD();
