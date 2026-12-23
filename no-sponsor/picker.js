// Modo "tocar para quitar": marca en rojo lo que señalas y lo oculta al hacer clic
(() => {
  if (window.stopPicker) return window.stopPicker(); // segundo clic en el icono: salir

  const es = navigator.language.startsWith("es");
  const text = es
    ? { help: "Toca lo que quieras quitar · Ctrl+Z deshace · Esc sale", restore: "Recuperar todo", done: "Listo" }
    : { help: "Click anything to hide it · Ctrl+Z undoes · Esc exits", restore: "Restore all", done: "Done" };
  const events = ["mouseover", "mousedown", "mouseup", "pointerdown", "pointerup", "click", "keydown"];
  let current, oldOutline;

  // Aviso flotante, aislado de los estilos de la web
  const panel = document.createElement("zn-panel");
  panel.style.cssText = "all:initial;position:fixed;z-index:2147483647;left:8px;right:8px;bottom:16px;display:flex;justify-content:center";
  const shadow = panel.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      div { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:center; padding:10px 14px;
            border-radius:12px; background:#151617; color:#e9e9e8; font:13px system-ui; box-shadow:0 4px 20px #0008 }
      button { border:0; border-radius:8px; padding:6px 10px; background:#2c2e31; color:inherit; font:inherit; cursor:pointer }
    </style>
    <div><span></span><button id="restore"></button><button id="done"></button></div>`;
  const restore = shadow.getElementById("restore");
  const done = shadow.getElementById("done");
  shadow.querySelector("span").textContent = text.help;
  done.textContent = text.done;

  const count = () => {
    const total = hiddenRules().length;
    restore.textContent = `${text.restore} (${total})`;
    restore.hidden = !total;
  };
  restore.onclick = () => {
    hiddenRules([]);
    count();
  };
  done.onclick = () => window.stopPicker();

  const highlight = (element) => {
    if (current) current.style.outline = oldOutline;
    current = element;
    if (current) {
      oldOutline = current.style.outline;
      current.style.outline = "2px solid red";
    }
  };

  // Devuelve [selector] o, si no hay uno claro, [ruta, página]
  const selectorFor = (element) => {
    const unique = (selector) => document.querySelectorAll(selector).length == 1;
    const id = element.id && !/\d{3}/.test(element.id) && "#" + CSS.escape(element.id);
    if (id && unique(id)) return [id];
    const byClass = element.localName + [...element.classList].map((name) => "." + CSS.escape(name)).join("");
    if (element.classList[0] && unique(byClass)) return [byClass];
    let path = "";
    for (; element != document.body; element = element.parentElement) {
      const position = [...element.parentElement.children].indexOf(element) + 1;
      path = `>${element.localName}:nth-child(${position})${path}`;
    }
    return ["body" + path, location.pathname];
  };

  const handle = (event) => {
    const type = event.type;
    const onPanel = event.composedPath().includes(panel);
    if (type == "mouseover") return highlight(onPanel ? undefined : event.target);
    if (type == "keydown") {
      if (event.key == "Escape") window.stopPicker();
      else if (event.ctrlKey && event.key == "z") {
        hiddenRules(hiddenRules().slice(0, -1));
        count();
      } else return;
    } else if (onPanel) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const target = event.target;
    if (type == "click" && target != document.body && target != document.documentElement) {
      highlight();
      hiddenRules([...hiddenRules(), selectorFor(target)]);
      count();
    }
  };

  events.forEach((type) => window.addEventListener(type, handle, true));
  document.documentElement.append(panel);
  count();

  window.stopPicker = () => {
    highlight();
    events.forEach((type) => window.removeEventListener(type, handle, true));
    panel.remove();
    window.stopPicker = 0;
  };
})();
