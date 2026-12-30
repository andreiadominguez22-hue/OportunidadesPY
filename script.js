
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

 
// ==========================================
// PERSONALIZACIÓN LOCAL Y RECOMENDACIONES
// ==========================================

const formularioPreferencias = document.querySelector("#formulario-preferencias");
const panelPersonalizacion = document.querySelector("#personalizacion");
const botonOmitirPersonalizacion = document.querySelector("#omitir-personalizacion");
const botonEditarPreferencias = document.querySelector("#editar-preferencias");
const clavePreferencias = "opy-preferencias-v1";

const equivalenciasIntereses = {
    "Ciencia y tecnología": ["Ciencia", "Investigación", "Tecnología", "Ingeniería", "Electrónica", "Matemáticas", "Programación", "Habilidades digitales"],
    "Educación y becas": ["Educación", "Estudios internacionales", "Estudios universitarios", "Becas", "Desarrollo profesional"],
    "Arte y cultura": ["Arte y cultura", "Música", "Danza", "Cultura", "Historia y patrimonio"],
    "Liderazgo": ["Liderazgo", "Impacto social", "Desarrollo profesional"],
    "Emprendimiento": ["Emprendimiento", "Innovación", "Marketing", "Desarrollo profesional"],
    "Medioambiente": ["Medioambiente", "Sustentabilidad", "Agropecuaria", "Ciencias"],
    "Comunidad y voluntariado": ["Comunidad y voluntariado", "Impacto social", "Salud"],
    "Idiomas e intercambios": ["Idiomas", "Intercambio cultural", "Estudios internacionales", "Cultura"]
};

function leerPreferenciasGuardadas() {
    try {
        return JSON.parse(localStorage.getItem(clavePreferencias) || "null");
    } catch (error) {
        return null;
    }
}

function guardarPreferencias(preferencias) {
    try {
        localStorage.setItem(clavePreferencias, JSON.stringify(preferencias));
        localStorage.removeItem("opy-personalizacion-omitida");
        return true;
    } catch (error) {
        return false;
    }
}

function puntuarOportunidad(oportunidad, preferencias) {
    const temas = (oportunidad.temas || []).map(normalizarTexto);
    const texto = normalizarTexto([
        oportunidad.titulo, oportunidad.descripcion, oportunidad.elegibilidad,
        oportunidad.requisitos, oportunidad.edad, oportunidad.categoria
    ].join(" "));
    let puntosInteres = 0;

    (preferencias.intereses || []).forEach(function (interes) {
        (equivalenciasIntereses[interes] || []).forEach(function (tema) {
            if (temas.includes(normalizarTexto(tema))) puntosInteres += 2;
            else if (texto.includes(normalizarTexto(tema))) puntosInteres += 1;
        });
    });

    let puntosPerfil = 0;
    const edadTexto = normalizarTexto(oportunidad.edad + " " + oportunidad.elegibilidad);
    const estudiosTexto = normalizarTexto(oportunidad.elegibilidad + " " + oportunidad.requisitos);

    if (preferencias.grupoEdad === "menor" && /menor(?:es)? de edad|14 a 15|14 y 15|15 a 17|16 años|17 años|13 a 17/.test(edadTexto)) {
        puntosPerfil += 2;
    } else if (preferencias.grupoEdad === "joven" && /18|19|20|21|22|23|24|universitari|educacion media concluida/.test(edadTexto + " " + estudiosTexto)) {
        puntosPerfil += 2;
    } else if (preferencias.grupoEdad === "adulto" && /25|26|27|28|29|30|egresad|profesional/.test(edadTexto + " " + estudiosTexto)) {
        puntosPerfil += 2;
    }

    if (preferencias.nivelEstudios === "escolar" && /estudiante|colegio|educacion escolar basica|educacion media|bachiller/.test(estudiosTexto)) {
        puntosPerfil += 2;
    } else if (preferencias.nivelEstudios === "universitario" && /universitari|estudios de grado|estudiante de grado/.test(estudiosTexto)) {
        puntosPerfil += 2;
    } else if (preferencias.nivelEstudios === "egresado" && /egresad|titulo de bachiller|educacion media concluida/.test(estudiosTexto)) {
        puntosPerfil += 2;
    } else if (preferencias.nivelEstudios === "formacion" && /curso|capacitacion|formacion|taller|cursillo/.test(texto)) {
        puntosPerfil += 2;
    }

    return { total: puntosInteres + puntosPerfil, puntosInteres: puntosInteres, puntosPerfil: puntosPerfil };
}

function aplicarRecomendaciones(preferencias) {
    if (!preferencias) return;
    const ordenadas = oportunidades.slice().sort(function (a, b) {
        const puntosA = puntuarOportunidad(a, preferencias).total;
        const puntosB = puntuarOportunidad(b, preferencias).total;
        return puntosB - puntosA;
    });
    const titulo = seccionDestacadas?.querySelector("h2");
    if (titulo) titulo.textContent = preferencias.intereses.length
        ? "Oportunidades recomendadas para vos"
        : "Explorá oportunidades que podrían interesarte";
    mostrarOportunidades(ordenadas);
}

function cargarPreferenciasEnFormulario(preferencias) {
    if (!formularioPreferencias || !preferencias) return;
    formularioPreferencias.querySelectorAll('input[name="intereses"]').forEach(function (casilla) {
        casilla.checked = (preferencias.intereses || []).includes(casilla.value);
    });
    document.querySelector("#grupo-edad").value = preferencias.grupoEdad || "";
    document.querySelector("#nivel-estudios").value = preferencias.nivelEstudios || "";
}

function mostrarFormularioPreferencias() {
    if (!panelPersonalizacion) return;
    panelPersonalizacion.classList.remove("personalizacion-compacta");
    formularioPreferencias.hidden = false;
    botonEditarPreferencias.hidden = true;
}

function ocultarFormularioPreferencias() {
    if (!panelPersonalizacion) return;
    panelPersonalizacion.classList.add("personalizacion-compacta");
    formularioPreferencias.hidden = true;
    botonEditarPreferencias.hidden = false;
}

if (formularioPreferencias) {
    const preferenciasGuardadas = leerPreferenciasGuardadas();
    if (preferenciasGuardadas) {
        cargarPreferenciasEnFormulario(preferenciasGuardadas);
        ocultarFormularioPreferencias();
        aplicarRecomendaciones(preferenciasGuardadas);
    } else if (localStorage.getItem("opy-personalizacion-omitida") === "true") {
        ocultarFormularioPreferencias();
    }

    formularioPreferencias.addEventListener("submit", function (evento) {
        evento.preventDefault();
        const preferencias = {
            intereses: Array.from(formularioPreferencias.querySelectorAll('input[name="intereses"]:checked')).map(function (casilla) {
                return casilla.value;
            }),
            grupoEdad: document.querySelector("#grupo-edad").value,
            nivelEstudios: document.querySelector("#nivel-estudios").value
        };
        if (!guardarPreferencias(preferencias)) {
            alert("No pudimos guardar tus preferencias en este dispositivo. Podés seguir explorando sin personalización.");
            return;
        }
        ocultarFormularioPreferencias();
        aplicarRecomendaciones(preferencias);
        document.querySelector("#destacadas")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

if (botonOmitirPersonalizacion) {
    botonOmitirPersonalizacion.addEventListener("click", function () {
        try { localStorage.setItem("opy-personalizacion-omitida", "true"); } catch (error) {}
        ocultarFormularioPreferencias();
    });
}

if (botonEditarPreferencias) {
    botonEditarPreferencias.addEventListener("click", mostrarFormularioPreferencias);
}
