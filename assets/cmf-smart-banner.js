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
    // En iPhone Safari, ceder al banner nativo de Apple (recomendado: "true")
    iosNative:   attr("data-ios-native", "true") === "true"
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
    "@media(prefers-reduced-motion:reduce){#cmf-banner{transition:none;}}";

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

    document.getElementById("cmf-cta").addEventListener("click", function () {
      try {
        if (window.gtag) window.gtag("event", "cmf_app_download_click", { os: isAndroid ? "android" : isIOS ? "ios" : "web" });
        if (window.dataLayer) window.dataLayer.push({ event: "cmf_app_download_click" });
      } catch (e) {}
    });
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
