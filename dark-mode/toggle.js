// Cambia entre claro y oscuro y guarda la elección para esta web
{
  if (isWallapop) {
    remember("zoff", root.toggleAttribute("data-zoff"));
  } else {
    const style = invertStyle();
    if (style) style.remove();
    else addInvertStyle();
    remember("zdm", !style);
  }
}
