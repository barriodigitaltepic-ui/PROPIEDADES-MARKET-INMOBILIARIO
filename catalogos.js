/* Market Inmobiliario - lector de catalogos independientes por asesor.
   Solo muestra fichas aprobadas: estado=publicada y visible_en_market=true. */
(function () {
  "use strict";

  const ROOT = new URL("./", window.location.href);
  const SECTION = document.querySelector(".properties-section");

  function crear(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  async function leerJSON(url) {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("No se pudo leer " + url.pathname);
    return response.json();
  }

  function crearFicha(propiedad, asesor, catalogoURL) {
    const row = crear("article", "property-row");
    const palabras = Array.isArray(propiedad.palabras_clave)
      ? propiedad.palabras_clave.join(" ")
      : "";
    row.dataset.keywords = [
      propiedad.id, propiedad.nombre, propiedad.tipo,
      propiedad.ubicacion, propiedad.resumen, palabras,
      asesor.nombre
    ].join(" ");

    const imageBox = crear("div", "property-image");
    const img = crear("img");
    img.src = new URL(propiedad.imagen, catalogoURL).href;
    img.alt = propiedad.nombre || "Propiedad";
    img.loading = "lazy";
    img.addEventListener("error", function () { img.style.display = "none"; });
    img.addEventListener("click", function () {
      if (typeof window.abrirModal === "function") window.abrirModal(img.src);
    });
    imageBox.appendChild(img);

    const nameBox = crear("div", "property-name");
    nameBox.appendChild(crear("h3", "", propiedad.nombre || "Propiedad"));
    nameBox.appendChild(crear("p", "", propiedad.resumen || ""));
    nameBox.appendChild(crear("p", "", "Asesor: " + (asesor.nombre || "Equipo Market")));

    const city = crear("div", "property-city", propiedad.ubicacion || "");
    const price = crear("div", "property-price", propiedad.precio_publicado || "Consultar");

    const buttons = crear("div", "property-buttons");
    const message = "Hola, vi " + (propiedad.nombre || "una propiedad") +
      " en Barrio Digital Inmobiliario y me gustaría recibir información, precio y disponibilidad.";
    const phone = (asesor.telefono_internacional || "").replace(/[^0-9]/g, "");
    if (phone) {
      const info = crear("a", "btn btn-outline", "Información");
      info.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
      info.target = "_blank";
      info.rel = "noopener noreferrer";
      buttons.appendChild(info);
    }
    if (asesor.perfil_publico) {
      const profile = crear("a", "btn btn-gold", "Perfil Asesor");
      profile.href = asesor.perfil_publico;
      profile.target = "_blank";
      profile.rel = "noopener noreferrer";
      buttons.appendChild(profile);
    }

    row.append(imageBox, nameBox, city, price, buttons);
    return row;
  }

  async function cargarCatalogos() {
    if (!SECTION) return;
    SECTION.style.visibility = "hidden";
    SECTION.replaceChildren(crear("p", "search-help", "Cargando propiedades disponibles..."));

    try {
      const registryURL = new URL("asesores/index.json", ROOT);
      const registry = await leerJSON(registryURL);
      const fichas = [];

      for (const entry of (registry.asesores || [])) {
        if (entry.activo !== true || entry.estado !== "activo") continue;

        const catalogoURL = new URL(entry.catalogo, registryURL);
        const [catalogo, asesor] = await Promise.all([
          leerJSON(catalogoURL),
          leerJSON(new URL("asesor.json", catalogoURL))
        ]);

        for (const propiedad of (catalogo.propiedades || [])) {
          if (propiedad.estado !== "publicada" || propiedad.visible_en_market !== true) continue;
          fichas.push(crearFicha(propiedad, asesor, catalogoURL));
        }
      }

      SECTION.replaceChildren();
      if (!fichas.length) {
        SECTION.appendChild(crear(
          "p",
          "search-help",
          "Estamos actualizando los catálogos. Próximamente encontrarás aquí las propiedades verificadas y publicadas."
        ));
        SECTION.style.visibility = "visible";
        return;
      }
      fichas.forEach(function (ficha) { SECTION.appendChild(ficha); });
      SECTION.style.visibility = "visible";
      if (typeof window.buscarPropiedades === "function") window.buscarPropiedades();
    } catch (error) {
      console.error("Error al cargar los catálogos del Market:", error);
      SECTION.replaceChildren(crear(
        "p",
        "search-help",
        "No fue posible cargar el catálogo en este momento. Intenta nuevamente más tarde."
      ));
      SECTION.style.visibility = "visible";
    }
  }

  window.addEventListener("DOMContentLoaded", cargarCatalogos);
})();