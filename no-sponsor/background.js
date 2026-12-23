// Al pulsar el icono, abre o cierra el modo "tocar para quitar"
chrome.action.onClicked.addListener((tab) => {
  chrome.scripting
    .executeScript({ target: { tabId: tab.id }, files: ["rules.js", "picker.js"] })
    .catch(() => {}); // páginas internas del navegador: no se puede
});
