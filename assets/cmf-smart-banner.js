/* =============================================================================
   CMF Smart Banner  ·  Concert Music Festival
   -----------------------------------------------------------------------------
   Barra fina superior "Descarga la app", estilo banner de instalación nativo
   (como el de Revolut en Safari). NO es fullscreen. Detecta iOS / Android.

   Estrategia (igual que Revolut):
   - En iPhone con Safari NO se muestra: deja paso al banner NATIVO de Apple,
     que se activa con esta línea en el <head> de la web:
         <meta name="apple-itunes-app" content="app-id=6771517728">
   - En Android y el resto de navegadores se muestra esta barra HTML.

   CÓMO USARLO (una sola línea antes de </body>):
     <script src="https://concertmusicfestival.com/banner/cmf-smart-banner.js"
             data-link="https://concertmusicfestival.com/descargar/"
             defer></script>

   Sin dependencias. Sin cookies (solo localStorage para recordar el cierre).
   Respeta safe-areas (notch) y prefers-reduced-motion.
   ============================================================================= */
(function () {
  "use strict";

  if (window.__cmfBannerLoaded) return;
  window.__cmfBannerLoaded = true;

  /* ---------------------------------------------------------------------------
     GUARD ANTI-AUTOAPARICIÓN
     El banner NUNCA debe mostrarse DENTRO de la propia app del festival
     (PWA instalada, webview de Capacitor/Cordova). Solo en la web normal.
     --------------------------------------------------------------------------- */
  try {
    var inStandalone =
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;            // iOS añadido a pantalla inicio
    var inNativeApp =
      !!window.Capacitor || !!window.cordova || !!window.ReactNativeWebView;
    var forceOff = window.CMF_DISABLE_BANNER === true; // interruptor manual de la app
    if (inStandalone || inNativeApp || forceOff) return;
  } catch (e) {}

  var script = document.currentScript || (function () {
    var s = document.getElementsByTagName("script");
    return s[s.length - 1];
  })();

  function attr(name, def) {
    return (script && script.getAttribute(name)) || def;
  }

  /* ----------------------------- CONFIGURACIÓN ----------------------------- */
  var CONFIG = {
    link:        attr("data-link", "https://concertmusicfestival.com/descargar/"),
    appName:     attr("data-app-name", "Concert Music Festival"),
    tagline:     attr("data-tagline", "App oficial · entradas, line-up y mapa"),
    cta:         attr("data-cta", "Obtener"),
    rating:      attr("data-rating", "4.8"),          // estrellas mostradas (vacío = ocultar)
    showOn:      attr("data-show-on", "all"),          // all | mobile
    dismissDays: parseInt(attr("data-dismiss-days", "7"), 10),
    accent:      attr("data-accent", "#ff2e88"),
    accent2:     attr("data-accent-2", "#7c3aed"),
    icon:        attr("data-icon", ""),                // URL PNG cuadrado; vacío = emoji
    iosUrl:      attr("data-ios", ""),                 // URL App Store (botón del pop-up)
    androidUrl:  attr("data-android", ""),             // URL Google Play (botón del pop-up)
    // En iPhone Safari, ceder al banner nativo de Apple (recomendado: "true")
    iosNative:   attr("data-ios-native", "true") === "true",
    // En ordenador: "modal" abre un pop-up con el QR; "page" lleva a la página /descargar
    desktopMode: attr("data-desktop-mode", "modal")
  };

  /* ----------------------------- DETECCIÓN -------------------------------- */
  var ua = navigator.userAgent || navigator.vendor || window.opera || "";
  var isAndroid = /android/i.test(ua);
  var isIOS = /iPad|iPhone|iPod/.test(ua) ||
              (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var isMobile = isAndroid || isIOS;
  var isSafari = /^((?!chrome|android|crios|fxios|edgios|opios).)*safari/i.test(ua);

  // iPhone + Safari + meta nativo activado → no mostramos el HTML (lo hace Apple)
  if (CONFIG.iosNative && isIOS && isSafari) return;
  if (CONFIG.showOn === "mobile" && !isMobile) return;

  /* ----------------------------- ESTADO CIERRE ---------------------------- */
  var STORE_KEY = "cmf_banner_dismissed_until";
  try {
    var until = parseInt(localStorage.getItem(STORE_KEY) || "0", 10);
    if (until && Date.now() < until) return;
  } catch (e) {}

  /* ----------------------------- ESTILOS ---------------------------------- */
  // Barra clara, compacta (~64px), look de banner de instalación de app store.
  var css = "" +
    "#cmf-banner{position:fixed;top:0;left:0;right:0;z-index:2147483000;" +
      "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;" +
      "background:#1c1c1e;color:#fff;padding-top:env(safe-area-inset-top);" +
      "box-shadow:0 1px 0 rgba(255,255,255,.06);" +
      "transform:translateY(-110%);transition:transform .4s cubic-bezier(.2,.8,.2,1);}" +
    "#cmf-banner.cmf-show{transform:translateY(0);}" +
    "#cmf-banner .cmf-inner{display:flex;align-items:center;gap:11px;" +
      "max-width:780px;margin:0 auto;padding:9px 12px;}" +
    "#cmf-banner .cmf-close{flex:0 0 auto;background:transparent;border:0;color:#8e8e93;" +
      "cursor:pointer;font-size:26px;line-height:1;width:30px;height:30px;border-radius:50%;" +
      "display:grid;place-items:center;margin-left:-2px;}" +
    "#cmf-banner .cmf-close:hover{background:rgba(255,255,255,.12);color:#fff;}" +
    "#cmf-banner .cmf-icon{flex:0 0 auto;width:46px;height:46px;border-radius:11px;overflow:hidden;" +
      "background:linear-gradient(135deg," + CONFIG.accent2 + "," + CONFIG.accent + ");" +
      "display:grid;place-items:center;font-size:24px;box-shadow:0 2px 8px rgba(0,0,0,.3);}" +
    "#cmf-banner .cmf-icon img{width:100%;height:100%;object-fit:cover;display:block;}" +
    "#cmf-banner .cmf-txt{flex:1 1 auto;min-width:0;line-height:1.25;}" +
    "#cmf-banner .cmf-title{font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
    "#cmf-banner .cmf-meta{font-size:12px;color:#a8a8ae;display:flex;align-items:center;gap:5px;" +
      "white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}" +
    "#cmf-banner .cmf-stars{color:#ffb400;letter-spacing:1px;font-size:11px;}" +
    "#cmf-banner .cmf-cta{flex:0 0 auto;background:#fff;color:#000;font-weight:700;font-size:14px;" +
      "text-decoration:none;padding:8px 18px;border-radius:999px;min-height:36px;" +
      "display:flex;align-items:center;transition:transform .15s ease,opacity .15s ease;}" +
    "#cmf-banner .cmf-cta:hover{transform:translateY(-1px);opacity:.9;}" +
    "#cmf-banner .cmf-cta:active{transform:translateY(0);}" +
    /* ---- Pop-up (escritorio) ---- */
    "#cmf-modal{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;" +
      "background:rgba(10,8,20,.55);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .25s ease;}" +
    "#cmf-modal.cmf-open{opacity:1;}" +
    "#cmf-modal .cmf-card{position:relative;width:340px;max-width:calc(100vw - 32px);border-radius:22px;padding:28px 26px;text-align:center;" +
      "background:linear-gradient(160deg,#1b1b2e,#15153d);color:#fff;box-shadow:0 30px 80px -20px rgba(0,0,0,.7);" +
      "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;" +
      "transform:translateY(12px) scale(.98);transition:transform .25s cubic-bezier(.2,.8,.2,1);}" +
    "#cmf-modal.cmf-open .cmf-card{transform:none;}" +
    "#cmf-modal .cmf-x{position:absolute;top:12px;right:12px;width:32px;height:32px;border:0;border-radius:50%;cursor:pointer;" +
      "background:rgba(255,255,255,.1);color:#fff;font-size:20px;line-height:1;display:grid;place-items:center;}" +
    "#cmf-modal .cmf-x:hover{background:rgba(255,255,255,.2);}" +
    "#cmf-modal .cmf-mi{width:62px;height:62px;border-radius:15px;margin:0 auto 12px;display:block;object-fit:cover;box-shadow:0 8px 22px -6px rgba(0,0,0,.6);}" +
    "#cmf-modal h3{font-size:18px;margin:0 0 4px;letter-spacing:-.01em;}" +
    "#cmf-modal p{font-size:13px;color:rgba(255,255,255,.7);margin:0 0 18px;line-height:1.4;}" +
    "#cmf-modal .cmf-qr{width:180px;height:180px;border-radius:14px;background:#fff;padding:10px;margin:0 auto 16px;display:block;box-sizing:border-box;}" +
    "#cmf-modal .cmf-badges{display:flex;flex-direction:column;gap:8px;}" +
    "#cmf-modal .cmf-badge{display:flex;align-items:center;justify-content:center;gap:9px;padding:10px;border-radius:12px;text-decoration:none;" +
      "background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#fff;font-size:14px;font-weight:600;transition:background .15s;}" +
    "#cmf-modal .cmf-badge:hover{background:rgba(255,255,255,.16);}" +
    "@media(prefers-reduced-motion:reduce){#cmf-banner,#cmf-modal,#cmf-modal .cmf-card{transition:none;}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  /* ----------------------------- MARKUP ----------------------------------- */
  var iconHTML = CONFIG.icon ? '<img src="' + CONFIG.icon + '" alt="" />' : "🎵";
  var storeHint = isAndroid ? "Google Play" : isIOS ? "App Store" : "Gratis";
  var metaHTML = CONFIG.rating
    ? '<span class="cmf-stars">★★★★★</span><span>' + CONFIG.rating + " · " + storeHint + "</span>"
    : "<span>" + CONFIG.tagline + "</span>";

  var banner = document.createElement("div");
  banner.id = "cmf-banner";
  banner.setAttribute("role", "region");
  banner.setAttribute("aria-label", "Descarga la app del " + CONFIG.appName);
  banner.innerHTML =
    '<div class="cmf-inner">' +
      '<button class="cmf-close" id="cmf-close" aria-label="Cerrar">&times;</button>' +
      '<div class="cmf-icon">' + iconHTML + '</div>' +
      '<div class="cmf-txt">' +
        '<div class="cmf-title">' + CONFIG.appName + '</div>' +
        '<div class="cmf-meta">' + metaHTML + '</div>' +
      '</div>' +
      '<a class="cmf-cta" id="cmf-cta" href="' + CONFIG.link + '" rel="noopener">' + CONFIG.cta + '</a>' +
    '</div>';

  function mount() {
    document.body.appendChild(banner);
    requestAnimationFrame(function () { banner.classList.add("cmf-show"); });

    document.getElementById("cmf-close").addEventListener("click", function () {
      banner.classList.remove("cmf-show");
      try { localStorage.setItem(STORE_KEY, String(Date.now() + CONFIG.dismissDays * 864e5)); } catch (e) {}
      setTimeout(function () { banner.remove(); }, 400);
    });

    document.getElementById("cmf-cta").addEventListener("click", function (e) {
      try {
        if (window.gtag) window.gtag("event", "cmf_app_download_click", { os: isAndroid ? "android" : isIOS ? "ios" : "web" });
        if (window.dataLayer) window.dataLayer.push({ event: "cmf_app_download_click" });
      } catch (err) {}
      // En ordenador: abrir pop-up con el QR en vez de ir a la página /descargar
      if (!isMobile && CONFIG.desktopMode === "modal") {
        e.preventDefault();
        openModal();
      }
    });
  }

  /* ----------------------------- POP-UP (escritorio) ---------------------- */
  function openModal() {
    if (document.getElementById("cmf-modal")) return; // ya abierto
    var qrSrc = "https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=0&data=" +
                encodeURIComponent(CONFIG.link);

    var badges = "";
    if (CONFIG.iosUrl) {
      badges += '<a class="cmf-badge" href="' + CONFIG.iosUrl + '" target="_blank" rel="noopener">' +
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M16.36 1.43c.07 1.02-.34 2.04-.98 2.77-.66.76-1.74 1.35-2.79 1.27-.09-1 .39-2.04 1-2.72.66-.75 1.81-1.32 2.77-1.32zM20.3 17.5c-.5 1.15-.74 1.66-1.39 2.68-.9 1.42-2.18 3.19-3.76 3.2-1.4.01-1.77-.92-3.68-.91-1.92.01-2.32.93-3.72.91-1.58-.01-2.79-1.6-3.69-3.02C1.04 16.46.78 11.78 2.34 9.3c1.1-1.76 2.85-2.79 4.48-2.79 1.66 0 2.71.92 4.08.92 1.33 0 2.14-.92 4.06-.92 1.45 0 2.99.79 4.08 2.16-3.59 1.97-3 7.1.26 8.83z"/></svg>App Store</a>';
    }
    if (CONFIG.androidUrl) {
      badges += '<a class="cmf-badge" href="' + CONFIG.androidUrl + '" target="_blank" rel="noopener">' +
        '<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path fill="#00d4ff" d="M3.6 1.8 13.4 12 3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1z"/><path fill="#00f076" d="M16.8 8.6 4.5 1.5 13.4 12z"/><path fill="#ff3a44" d="M13.4 12l-8.9 10.5 12.3-7.1z"/><path fill="#ffc400" d="M20.6 10.7c.8.5.8 1.7 0 2.2l-3.1 1.8L14 12l3.5-2.7z"/></svg>Google Play</a>';
    }

    var iconHTML2 = CONFIG.icon ? '<img class="cmf-mi" src="' + CONFIG.icon + '" alt="" />' : "";
    var modal = document.createElement("div");
    modal.id = "cmf-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Descarga la app del " + CONFIG.appName);
    modal.innerHTML =
      '<div class="cmf-card">' +
        '<button class="cmf-x" id="cmf-modal-x" aria-label="Cerrar">&times;</button>' +
        iconHTML2 +
        "<h3>Descarga la app</h3>" +
        "<p>Escanea este código con la cámara de tu móvil para descargarla.</p>" +
        '<img class="cmf-qr" src="' + qrSrc + '" alt="Código QR para descargar la app" />' +
        '<div class="cmf-badges">' + badges + "</div>" +
      "</div>";
    document.body.appendChild(modal);
    requestAnimationFrame(function () { modal.classList.add("cmf-open"); });

    function close() {
      modal.classList.remove("cmf-open");
      setTimeout(function () { if (modal.parentNode) modal.remove(); }, 250);
      document.removeEventListener("keydown", onKey);
    }
    function onKey(ev) { if (ev.key === "Escape") close(); }
    document.getElementById("cmf-modal-x").addEventListener("click", close);
    modal.addEventListener("click", function (ev) { if (ev.target === modal) close(); }); // click fuera
    document.addEventListener("keydown", onKey);
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
