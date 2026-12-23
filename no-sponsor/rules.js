// Aplica lo que has ocultado en esta web (se guarda en la propia web).
// Sin argumentos lee lo guardado; con una lista, la guarda y la aplica.
var hiddenRules = (rules) => {
  try {
    if (!rules) rules = JSON.parse(localStorage.zns || "[]");
    else if (rules.length) localStorage.zns = JSON.stringify(rules);
    else delete localStorage.zns;
  } catch {
    rules ||= [];
  }
  let style = document.getElementById("zn-s");
  if (rules.length && !style) {
    style = document.createElement("style");
    style.id = "zn-s";
    document.documentElement.append(style);
  }
  if (style) {
    style.textContent = rules
      .map(([selector, path]) => (!path || path == location.pathname ? selector + "{display:none!important}" : ""))
      .join("");
  }
  return rules;
};
hiddenRules();
