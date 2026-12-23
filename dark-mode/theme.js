// Se carga en todas las webs y recuerda en cuáles activaste el modo oscuro.
// Wallapop tiene su propio tema (wallapop.css); en el resto se invierten los colores.
// Se usa "var" porque toggle.js vuelve a ejecutar este archivo al pulsar el icono.
var isWallapop = /(^|\.)wallapop\.com$/.test(location.hostname);
var root = document.documentElement;

var invertStyle = () => document.getElementById("zdm");

var addInvertStyle = () => {
  const style = document.createElement("style");
  style.id = "zdm";
  // Invierte la página y vuelve a invertir fotos y vídeos para que se vean normales
  style.textContent = `
    html { background: #fff }
    html, :modal:not(:fullscreen), :popover-open { filter: invert(.93) hue-rotate(180deg) }
    img, video, canvas, iframe, [style*="url("] { filter: invert(1) hue-rotate(180deg) contrast(1.1) }
    [style*="url("] :is(img, video, canvas, iframe, [style*="url("]),
    :fullscreen, :fullscreen :is(img, video, canvas, iframe) { filter: none }
  `;
  root.append(style);
};

var remember = (key, value) => {
  try {
    if (value) localStorage[key] = 1;
    else delete localStorage[key];
  } catch {}
};

try {
  if (isWallapop) {
    if (localStorage.zoff) root.setAttribute("data-zoff", "");
  } else if (localStorage.zdm && !invertStyle()) {
    addInvertStyle();
  }
} catch {}
