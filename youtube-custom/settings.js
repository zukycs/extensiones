// youtube.js no puede leer los ajustes: se los pasamos en un atributo de <html>
const applySettings = (off) => document.documentElement.setAttribute("data-yc-off", (off || []).join(" "));
chrome.storage.sync.get("off", (saved) => applySettings(saved.off));
chrome.storage.onChanged.addListener((changes) => changes.off && applySettings(changes.off.newValue));
