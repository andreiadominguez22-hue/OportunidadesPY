
console.log(oportunidades[0].titulo);

// ==========================================
// FUNCIONES GENERALES
// ==========================================

function normalizarTexto(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

function estaVencida(fechaISO) {
    const fecha = obtenerFechaLimiteValida(fechaISO);

    if (fecha === null) return false;

    const fechaActual = new Date();
    fechaActual.setHours(0, 0, 0, 0);

    return fecha < fechaActual.getTime();
}

function obtenerFechaLimiteValida(fechaISO) {
    if (!fechaISO || !/^\d{4}-\d{2}-\d{2}$/.test(fechaISO)) {
        return null;
    }

    const partes = fechaISO.split("-").map(Number);
    const fecha = new Date(partes[0], partes[1] - 1, partes[2]);

    if (
        fecha.getFullYear() !== partes[0] ||
        fecha.getMonth() !== partes[1] - 1 ||
        fecha.getDate() !== partes[2]
    ) {
        return null;
    }

    return fecha.getTime();
}

function normalizarModalidad(modalidad) {
    const texto = normalizarTexto(modalidad);

    if (texto.includes("virtual") || texto.includes("online")) {
        return "online";
    }

    if (
        texto.includes("hibrida") ||
        (texto.includes("presencial") && texto.includes("digital"))
    ) {
        return "hibrida";
    }

    if (texto.includes("presencial")) {
        return "presencial";
    }

    return "consultar";
}

function clasificarCosto(costo) {
    const texto = normalizarTexto(costo);

    if (texto.includes("gratuito") || texto.includes("sin costo")) {
        return "gratuito";
    }

    if (
        texto.includes("usd") ||
        texto.includes("gs.") ||
        texto.includes("gs ") ||
        texto.includes("guaranies") ||
        texto.includes("con costo") ||
        texto.includes("pago")
    ) {
        return "con-costo";
    }

    return "desconocido";
}

// ==========================================
// ELEMENTOS DEL SITIO
// ==========================================

const seccionDestacadas = document.querySelector("#destacadas");
const formularioBusqueda = document.querySelector("#formulario-busqueda");

const campoCategoria = document.querySelector("#categoria");
const campoModalidad = document.querySelector("#modalidad");
const campoCosto = document.querySelector("#costo");
const campoEstado = document.querySelector("#estado");
const campoOrdenar = document.querySelector("#ordenar");

const botonLimpiar = document.querySelector("#limpiar-filtros");

const categoriaDesdeURL = new URLSearchParams(window.location.search).get("categoria");

// ==========================================
// TARJETAS DE OPORTUNIDADES
// ==========================================

const oportunidadesPorPagina = 6;

let oportunidadesActuales = [];
let cantidadOportunidadesVisibles = oportunidadesPorPagina;

function crearTarjetaOportunidad(oportunidad) {
    const articulo = document.createElement("article");

    const vencida = estaVencida(oportunidad.fechaLimiteISO);
    const tieneFecha = obtenerFechaLimiteValida(oportunidad.fechaLimiteISO) !== null;

    articulo.classList.add("tarjeta-oportunidad");
    articulo.classList.add(vencida ? "oportunidad-cerrada" : "oportunidad-abierta");

    const categoria = document.createElement("span");
    categoria.className = "categoria";
    categoria.textContent = oportunidad.categoria || "Oportunidad";

    const titulo = document.createElement("h3");
    titulo.textContent = oportunidad.titulo || "Oportunidad sin título";

    const organizacion = document.createElement("p");
    organizacion.className = "organizacion";
    organizacion.textContent = oportunidad.organizacion || "";

    const estado = document.createElement("small");

    if (vencida) {
        estado.className = "estado-cerrada";
        estado.textContent = "Postulación cerrada";
    } else if (tieneFecha) {
        estado.className = "estado-abierta";
        estado.textContent = "Postulación abierta";
    } else {
        estado.className = "estado-consultar";
        estado.textContent = "Consultar disponibilidad";
    }

    const descripcion = document.createElement("p");
    descripcion.className = "descripcion";
    descripcion.textContent = oportunidad.descripcion || "";

    const fecha = document.createElement("p");
    fecha.className = "fecha-limite";
    fecha.textContent = "Fecha límite: " + (oportunidad.fechaLimite || "Consultar convocatoria");

    const enlace = document.createElement("a");
    enlace.href = "oportunidad.html?id=" + encodeURIComponent(oportunidad.id);
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = "Ver oportunidad →";

    articulo.appendChild(categoria);
    articulo.appendChild(titulo);
    articulo.appendChild(organizacion);
    articulo.appendChild(estado);
    articulo.appendChild(descripcion);
    articulo.appendChild(fecha);
    articulo.appendChild(enlace);

    return articulo;
}

// ==========================================
// BOTÓN VER MÁS
// ==========================================

function crearBotonVerMas() {
    if (
        !seccionDestacadas ||
        cantidadOportunidadesVisibles >= oportunidadesActuales.length
    ) {
        return;
    }

    const boton = document.createElement("button");

    boton.type = "button";
    boton.className = "ver-mas-oportunidades";
    boton.textContent = "Ver más oportunidades";

    boton.addEventListener("click", function () {
        const cantidadAnterior = cantidadOportunidadesVisibles;

        cantidadOportunidadesVisibles = Math.min(
            cantidadOportunidadesVisibles + oportunidadesPorPagina,
            oportunidadesActuales.length
        );

        const fragmento = document.createDocumentFragment();

        oportunidadesActuales
            .slice(cantidadAnterior, cantidadOportunidadesVisibles)
            .forEach(function (oportunidad) {
                fragmento.appendChild(crearTarjetaOportunidad(oportunidad));
            });

        boton.remove();

        seccionDestacadas.appendChild(fragmento);

        crearBotonVerMas();
    });

    seccionDestacadas.appendChild(boton);
}

// ==========================================
// MOSTRAR OPORTUNIDADES
// ==========================================

function renderizarOportunidades() {
    if (!seccionDestacadas) return;

    seccionDestacadas
        .querySelectorAll(".tarjeta-oportunidad")
        .forEach(function (articulo) {
            articulo.remove();
        });

    const mensajeAnterior = seccionDestacadas.querySelector(".mensaje-sin-resultados");

    if (mensajeAnterior) {
        mensajeAnterior.remove();
    }

    const botonAnterior = seccionDestacadas.querySelector(".ver-mas-oportunidades");

    if (botonAnterior) {
        botonAnterior.remove();
    }

    if (oportunidadesActuales.length === 0) {
        const mensaje = document.createElement("p");

        mensaje.className = "mensaje-sin-resultados";
        mensaje.textContent = "No encontramos oportunidades con esos criterios. Probá cambiar los filtros.";

        seccionDestacadas.appendChild(mensaje);
        return;
    }

    const fragmento = document.createDocumentFragment();

    oportunidadesActuales
        .slice(0, cantidadOportunidadesVisibles)
        .forEach(function (oportunidad) {
            fragmento.appendChild(crearTarjetaOportunidad(oportunidad));
        });

    seccionDestacadas.appendChild(fragmento);

    crearBotonVerMas();
}

function mostrarOportunidades(listaOportunidades = oportunidades) {
    oportunidadesActuales = listaOportunidades.slice();

    cantidadOportunidadesVisibles = oportunidadesPorPagina;

    renderizarOportunidades();
}

// ==========================================
// ORDENAR OPORTUNIDADES
// ==========================================

function ordenarOportunidades(lista, criterio) {
    const ordenadas = lista.slice();

    if (criterio === "fecha-proxima" || criterio === "fecha-lejana") {
        ordenadas.sort(function (a, b) {
            const fechaA = obtenerFechaLimiteValida(a.fechaLimiteISO);
            const fechaB = obtenerFechaLimiteValida(b.fechaLimiteISO);

            if (fechaA === null && fechaB === null) return 0;
            if (fechaA === null) return 1;
            if (fechaB === null) return -1;

            return criterio === "fecha-proxima"
                ? fechaA - fechaB
                : fechaB - fechaA;
        });
    }

    if (criterio === "alfabetico") {
        ordenadas.sort(function (a, b) {
            return normalizarTexto(a.titulo).localeCompare(
                normalizarTexto(b.titulo),
                "es"
            );
        });
    }

    return ordenadas;
}

// ==========================================
// FILTRAR OPORTUNIDADES
// ==========================================

if (formularioBusqueda) {
    formularioBusqueda.addEventListener("submit", function (evento) {
        evento.preventDefault();

        const categoriaSeleccionada = normalizarTexto(
            campoCategoria?.value || "todas"
        );

        const modalidadSeleccionada = normalizarTexto(
            campoModalidad?.value || "todas"
        );

        const costoSeleccionado = normalizarTexto(
            campoCosto?.value || "todas"
        );

        const estadoSeleccionado = normalizarTexto(
            campoEstado?.value || "todas"
        );

        const ordenarSeleccionado = normalizarTexto(
            campoOrdenar?.value || "predeterminado"
        );

        const oportunidadesFiltradas = oportunidades.filter(function (oportunidad) {

            // FILTRO POR CATEGORÍA

            const coincideCategoria =
                categoriaSeleccionada === "todas" ||
                normalizarTexto(oportunidad.categoria) === categoriaSeleccionada;

            // FILTRO POR MODALIDAD

            const modalidadOportunidad = normalizarModalidad(oportunidad.modalidad);

            const coincideModalidad =
                modalidadSeleccionada === "todas" ||
                modalidadOportunidad === modalidadSeleccionada;

            // FILTRO POR COSTO

            const costoOportunidad = clasificarCosto(oportunidad.costo);

            const coincideCosto =
                costoSeleccionado === "todas" ||
                (costoSeleccionado === "gratuitas" && costoOportunidad === "gratuito") ||
                (costoSeleccionado === "con-costo" && costoOportunidad === "con-costo");

            // FILTRO POR ESTADO

            const vencida = estaVencida(oportunidad.fechaLimiteISO);

            const coincideEstado =
                estadoSeleccionado === "todas" ||
                (estadoSeleccionado === "abiertas" && !vencida) ||
                (estadoSeleccionado === "cerradas" && vencida);

            return (
                coincideCategoria &&
                coincideModalidad &&
                coincideCosto &&
                coincideEstado
            );
        });

        const oportunidadesOrdenadas = ordenarOportunidades(
            oportunidadesFiltradas,
            ordenarSeleccionado
        );

        mostrarOportunidades(oportunidadesOrdenadas);
    });
}

// ==========================================
// LIMPIAR FILTROS
// ==========================================

if (botonLimpiar && formularioBusqueda) {
    botonLimpiar.addEventListener("click", function () {
        formularioBusqueda.reset();

        mostrarOportunidades();
    });
}

// ==========================================
// CARGA INICIAL Y CATEGORÍA DESDE URL
// ==========================================

if (seccionDestacadas) {
    const categoriaValida = campoCategoria &&
        Array.from(campoCategoria.options).some(function (opcion) {
            return opcion.value === categoriaDesdeURL;
        });

    if (categoriaValida && formularioBusqueda) {
        campoCategoria.value = categoriaDesdeURL;

        formularioBusqueda.dispatchEvent(
            new Event("submit", {
                bubbles: true,
                cancelable: true
            })
        );
    } else {
        mostrarOportunidades();
    }
}
