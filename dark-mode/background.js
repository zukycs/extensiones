// Al pulsar el icono, pone o quita el modo oscuro en la pestaña actual
chrome.action.onClicked.addListener((tab) => {
  chrome.scripting
    .executeScript({ target: { tabId: tab.id }, files: ["theme.js", "toggle.js"] })
    .catch(() => {}); // páginas internas del navegador: no se puede
});
