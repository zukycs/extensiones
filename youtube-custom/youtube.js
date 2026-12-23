// Cambios que no se pueden hacer solo con CSS. Se ejecuta en la propia página de YouTube
// para poder usar las funciones del reproductor.
(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);
  const enabled = (name) => !(document.documentElement.dataset.ycOff || "").split(" ").includes(name);

  const titles = {}; // título original de cada vídeo
  let lastAudioVideo, lastChannel, timer;

  // Pide el título original solo de las miniaturas que se ven
  const observer = new IntersectionObserver((entries) =>
    entries.map(async ({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      observer.unobserve(target);
      const video = target.zv;
      titles[video] ??= fetch("/oembed?format=json&url=https://youtu.be/" + video)
        .then((response) => response.json())
        .then((data) => data.title)
        .catch(() => 0);
      const title = await titles[video];
      if (title && target.zv == video) {
        const node = document.createTreeWalker(target, NodeFilter.SHOW_TEXT).nextNode();
        if (node && node.data != title) node.data = title;
      }
    }),
  );

  const originalThumbnailsAndTitles = () => {
    $$("a.ytLockupMetadataViewModelTitle, a#video-title-link, a#video-title").forEach((link) => {
      const video = link.href.match(/v=([\w-]{11})/)?.[1];
      if (video && link.zv != video) {
        link.zv = video;
        observer.observe(link);
      }
    });
    $$('img[src*="/vi_lc/"]').forEach((image) => {
      image.src = image.src.replace(/vi_lc\/([^/]+)\/.*/, "vi/$1/hq720.jpg");
    });
  };

  // Al entrar en un canal, va a la pestaña Vídeos (una sola vez)
  const openVideosTab = () => {
    const path = location.pathname;
    if (/^\/(@|(c|channel|user)\/)[^/]+$/.test(path)) {
      if (lastChannel == path) return;
      const tab = $('yt-tab-shape[tab-title="Vídeos"], yt-tab-shape[tab-title="Videos"]');
      if (tab) {
        lastChannel = path;
        tab.click();
      }
    } else if (!path.includes("/videos")) lastChannel = 0;
  };

  // Cierra el panel de descripción de la derecha y la pone debajo del vídeo
  const descriptionBelow = (details) => {
    $('ytd-engagement-panel-section-list-renderer[target-id=engagement-panel-structured-description][visibility=ENGAGEMENT_PANEL_VISIBILITY_EXPANDED] yt-video-title-header-view-model :is(button[aria-label*="errar"], button[aria-label*="lose"])')?.click();
    const container = $("ytd-watch-metadata #above-the-fold");
    if (!details || !container || !location.search.includes(details.videoId)) return;
    let box = document.getElementById("zd");
    if (!box) {
      box = document.createElement("div");
      box.id = "zd";
      box.onclick = (event) => event.target.tagName != "A" && box.classList.toggle("o");
      container.append(box);
    }
    if (box.zv != details.videoId) {
      box.zv = details.videoId;
      box.classList.remove("o");
      const parts = (details.shortDescription || "").split(/(https?:\/\/\S+)/);
      box.replaceChildren(
        ...parts.map((part, i) => {
          if (!(i % 2)) return part;
          const link = document.createElement("a");
          link.href = link.textContent = part;
          link.target = "_blank";
          return link;
        }),
      );
    }
    // Si YouTube ya enseña la suya, no se duplica
    box.hidden = !details.shortDescription || !!$("ytd-watch-metadata #bottom-row")?.offsetHeight;
  };

  // Cambia a la pista de audio original (las originales acaban en ".4")
  const originalAudio = (player, details) => {
    if (lastAudioVideo == details.videoId || $(".ad-showing")) return;
    const tracks = player.getAvailableAudioTracks?.() || [];
    const original = tracks.find((track) => track.getLanguageInfo().getId().endsWith(".4"));
    if (player.getPlayerState() > 0) {
      lastAudioVideo = details.videoId;
      if (original && player.getAudioTrack().getLanguageInfo().getId() != original.getLanguageInfo().getId())
        player.setAudioTrack(original);
    }
  };

  // En los menús de audio y subtítulos deja solo español, inglés y lo básico
  const shortMenus = () => {
    const title = $(".ytp-panel-title")?.textContent || "";
    const keep = /audio/i.test(title)
      ? /español|spanish|inglés|english|original/i
      : /subt|traducir|translate/i.test(title)
        ? /español|spanish|desactiv|^\s*off|traducir|translate/i
        : 0;
    if (!keep) return;
    const items = [...$$(".ytp-panel-menu .ytp-menuitem")];
    if (items.some((item) => /español|spanish/i.test(item.textContent)))
      items.forEach((item) => (item.hidden = !keep.test(item.textContent)));
  };

  const run = () => {
    timer = 0;
    if (enabled("dark")) document.documentElement.setAttribute("dark", "");
    const player = document.getElementById("movie_player");
    const details = player?.getPlayerResponse?.()?.videoDetails;

    if (enabled("originals")) originalThumbnailsAndTitles();
    if (enabled("videos")) openVideosTab();
    if (enabled("description")) descriptionBelow(details);

    if (details && location.search.includes(details.videoId)) {
      const heading = $("ytd-watch-metadata h1 yt-formatted-string");
      if (enabled("originals") && heading && heading.textContent != details.title) heading.textContent = details.title;
      if (enabled("audio")) originalAudio(player, details);
    }
    if (enabled("menus")) shortMenus();
  };

  // YouTube cambia la página sin recargar: se repasa cuando cambia algo
  new MutationObserver(() => (timer ||= setTimeout(run, 300))).observe(document, { childList: true, subtree: true });
})();
