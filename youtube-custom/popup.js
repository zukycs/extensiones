// Lista de interruptores. Se guarda solo lo que está apagado.
const es = navigator.language.startsWith("es");
const OPTIONS = [
  ["shorts", "Quitar Shorts", "Hide Shorts"],
  ["chips", "Quitar filtros de arriba", "Hide filter chips"],
  ["miniguide", "Quitar barra lateral pequeña", "Hide mini sidebar"],
  ["buttons", "Quitar botones de sobra", "Hide extra buttons"],
  ["player", "Reproductor limpio", "Clean player"],
  ["promos", "Quitar avisos y Publicaciones", "Hide promos and Posts"],
  ["description", "Descripción bajo el vídeo", "Description under the video"],
  ["originals", "Títulos y miniaturas originales", "Original titles and thumbnails"],
  ["audio", "Audio original", "Original audio"],
  ["videos", "Abrir canales en Vídeos", "Open channels on Videos"],
  ["menus", "Menú corto de audio y subtítulos", "Short audio and subtitle menu"],
  ["dark", "Modo oscuro", "Dark mode"],
];
const list = document.getElementById("list");
document.getElementById("note").textContent = es ? "Recarga YouTube para ver el cambio" : "Reload YouTube to apply";

chrome.storage.sync.get("off", ({ off = [] }) => {
  for (const [id, spanish, english] of OPTIONS) {
    const box = Object.assign(document.createElement("input"), { type: "checkbox", id, checked: !off.includes(id) });
    box.onchange = () => {
      const unchecked = [...list.querySelectorAll("input:not(:checked)")].map((input) => input.id);
      chrome.storage.sync.set({ off: unchecked });
    };
    const label = document.createElement("label");
    label.append(box, es ? spanish : english);
    list.append(label);
  }
});
