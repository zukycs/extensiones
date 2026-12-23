// Cada 4 segundos: recoge el cofre de puntos y pausa el vídeo de la portada
setInterval(() => {
  document.querySelector(".claimable-bonus__icon")?.closest("button")?.click();
  document.querySelector(".front-page-carousel video")?.pause();
}, 4000);
