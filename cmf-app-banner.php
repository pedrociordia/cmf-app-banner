<?php
/**
 * Plugin Name:       CMF App Banner
 * Plugin URI:        https://concertmusicfestival.com
 * Description:        Banner "Descarga la app" estilo Apple (con banner nativo en iPhone) + página smart link /descargar/ que envía a App Store o Google Play según el dispositivo. Para Concert Music Festival.
 * Version:           1.1.0
 * Author:            Polargate
 * Author URI:        https://concertmusicfestival.com
 * License:           GPL-2.0+
 * Text Domain:       cmf-app-banner
 *
 * Hecho para Concert Music Festival. Instalar, activar y listo.
 */

if (!defined('ABSPATH')) { exit; } // No acceso directo

define('CMF_BANNER_VER', '1.1.0');
define('CMF_BANNER_URL', plugin_dir_url(__FILE__));
define('CMF_BANNER_PATH', plugin_dir_path(__FILE__));
define('CMF_BANNER_OPTKEY', 'cmf_banner_options');

/* ============================================================================
   AUTO-ACTUALIZACION desde GitHub
   El plugin comprueba si hay una version nueva publicada en el repositorio y,
   si la hay, WordPress muestra el boton "Actualizar" como con cualquier plugin.
   No hay que reenviar ningun zip: basta con publicar una release nueva.
   ============================================================================ */
require CMF_BANNER_PATH . 'lib/plugin-update-checker/plugin-update-checker.php';
$cmf_update_checker = \YahnisElsts\PluginUpdateChecker\v5\PucFactory::buildUpdateChecker(
    'https://github.com/pedrociordia/cmf-app-banner/',
    __FILE__,
    'cmf-app-banner'
);
// Usar el zip adjunto a la release de GitHub (no el codigo en bruto del repo)
$cmf_update_api = $cmf_update_checker->getVcsApi();
if (method_exists($cmf_update_api, 'enableReleaseAssets')) {
    $cmf_update_api->enableReleaseAssets();
}

/* ============================================================================
   VALORES POR DEFECTO (ya rellenos con los datos reales del festival)
   ============================================================================ */
function cmf_banner_defaults() {
    return array(
        'enabled'         => 1,
        'ios_app_id'      => '6771517728',
        'android_package' => 'com.cmf.festival',
        'app_name'        => 'Concert Music Festival',
        'tagline'         => 'App oficial · entradas, line-up y mapa',
        'cta'             => 'Obtener',
        'rating'          => '4.8',
        'accent'          => '#3b3a8f',
        'accent2'         => '#15153d',
        'slug'            => 'descargar',
        'ios_native'      => 1,   // banner nativo de Apple en iPhone Safari
        'show_on'         => 'all', // all | mobile
        'dismiss_days'    => 7,
    );
}

function cmf_banner_opts() {
    return wp_parse_args(get_option(CMF_BANNER_OPTKEY, array()), cmf_banner_defaults());
}

function cmf_banner_ios_url($o)     { return $o['ios_app_id'] ? 'https://apps.apple.com/app/id' . preg_replace('/\D/', '', $o['ios_app_id']) : ''; }
function cmf_banner_android_url($o)  { return $o['android_package'] ? 'https://play.google.com/store/apps/details?id=' . rawurlencode($o['android_package']) : ''; }
function cmf_banner_link($o)         { return home_url('/' . sanitize_title($o['slug']) . '/'); }
function cmf_banner_icon_url()       { return CMF_BANNER_URL . 'assets/app-icon.jpg'; }

/* ============================================================================
   RUTA /descargar/  ->  página smart link servida por el plugin
   ============================================================================ */
add_action('init', 'cmf_banner_add_rewrite');
function cmf_banner_add_rewrite() {
    $o = cmf_banner_opts();
    $slug = sanitize_title($o['slug']);
    add_rewrite_rule('^' . $slug . '/?$', 'index.php?cmf_smartlink=1', 'top');
}

add_filter('query_vars', function ($vars) { $vars[] = 'cmf_smartlink'; return $vars; });

add_action('template_redirect', 'cmf_banner_serve_smartlink');
function cmf_banner_serve_smartlink() {
    if (intval(get_query_var('cmf_smartlink')) !== 1) { return; }
    nocache_headers();
    header('Content-Type: text/html; charset=utf-8');
    echo cmf_banner_smartlink_html();
    exit;
}

/* Activación / desactivación: refrescar las reglas de URL */
register_activation_hook(__FILE__, function () {
    cmf_banner_add_rewrite();
    flush_rewrite_rules();
});
register_deactivation_hook(__FILE__, function () { flush_rewrite_rules(); });

/* ============================================================================
   META NATIVO DE APPLE (banner negro estilo Revolut en iPhone Safari)
   ============================================================================ */
add_action('wp_head', function () {
    $o = cmf_banner_opts();
    if (!$o['enabled'] || !$o['ios_native'] || !$o['ios_app_id']) { return; }
    echo "\n" . '<meta name="apple-itunes-app" content="app-id=' . esc_attr(preg_replace('/\D/', '', $o['ios_app_id'])) . '">' . "\n";
}, 1);

/* ============================================================================
   BANNER HTML EN EL FOOTER (Android y resto de navegadores)
   ============================================================================ */
add_action('wp_footer', function () {
    $o = cmf_banner_opts();
    if (!$o['enabled']) { return; }
    if (intval(get_query_var('cmf_smartlink')) === 1) { return; } // no en la propia /descargar/

    $attrs = array(
        'src'              => esc_url(CMF_BANNER_URL . 'assets/cmf-smart-banner.js?ver=' . CMF_BANNER_VER),
        'data-link'        => esc_url(cmf_banner_link($o)),
        'data-icon'        => esc_url(cmf_banner_icon_url()),
        'data-app-name'    => esc_attr($o['app_name']),
        'data-tagline'     => esc_attr($o['tagline']),
        'data-cta'         => esc_attr($o['cta']),
        'data-rating'      => esc_attr($o['rating']),
        'data-accent'      => esc_attr($o['accent']),
        'data-accent-2'    => esc_attr($o['accent2']),
        'data-show-on'     => esc_attr($o['show_on']),
        'data-dismiss-days'=> esc_attr($o['dismiss_days']),
        'data-ios-native'  => $o['ios_native'] ? 'true' : 'false',
        'data-ios'         => esc_url(cmf_banner_ios_url($o)),
        'data-android'     => esc_url(cmf_banner_android_url($o)),
        'data-desktop-mode'=> 'modal', // en ordenador: pop-up con QR (no la pagina)
    );
    $out = '<script';
    foreach ($attrs as $k => $v) { $out .= ' ' . $k . '="' . $v . '"'; }
    $out .= ' defer></script>' . "\n";
    echo $out;
});

/* ============================================================================
   GENERACIÓN DE LA PÁGINA SMART LINK
   ============================================================================ */
function cmf_banner_smartlink_html() {
    $o       = cmf_banner_opts();
    $ios     = cmf_banner_ios_url($o);
    $android = cmf_banner_android_url($o);
    $icon    = cmf_banner_icon_url();
    $name    = esc_html($o['app_name']);
    $self    = esc_url(cmf_banner_link($o));

    $ios_js     = $ios ? '"' . esc_js($ios) . '"' : 'null';
    $android_js = $android ? '"' . esc_js($android) . '"' : 'null';

    ob_start(); ?><!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>Descarga la app · <?php echo $name; ?></title>
<meta name="description" content="Descarga la app oficial del <?php echo $name; ?>: entradas, line-up, horarios y mapa." />
<meta property="og:title" content="Descarga la app del <?php echo $name; ?>" />
<meta property="og:description" content="Tu festival en el bolsillo: entradas, line-up, horarios y mapa." />
<meta property="og:image" content="<?php echo esc_url($icon); ?>" />
<style>
  :root{--accent:<?php echo esc_html($o['accent']); ?>;--accent2:<?php echo esc_html($o['accent2']); ?>;--text:#fff;--dim:rgba(255,255,255,.72);--card:rgba(255,255,255,.06);--cb:rgba(255,255,255,.12);}
  *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
  html,body{height:100%;}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:var(--text);
    background:radial-gradient(1200px 600px at 50% -10%,var(--accent),transparent 60%),radial-gradient(900px 500px at 80% 110%,var(--accent2),transparent 60%),linear-gradient(160deg,#0b0618,#15153d);
    min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:max(env(safe-area-inset-top),24px) 20px max(env(safe-area-inset-bottom),24px);overflow:hidden;}
  .stage{width:100%;max-width:420px;text-align:center;animation:rise .6s cubic-bezier(.2,.8,.2,1) both;}
  @keyframes rise{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:none;}}
  @media(prefers-reduced-motion:reduce){.stage{animation:none;}}
  .logo{width:96px;height:96px;border-radius:24px;margin:0 auto 22px;display:block;object-fit:cover;box-shadow:0 20px 50px -12px rgba(0,0,0,.55);}
  h1{font-size:26px;line-height:1.15;letter-spacing:-.02em;margin-bottom:10px;}
  .sub{color:var(--dim);font-size:15px;line-height:1.5;margin-bottom:28px;}
  .stores{display:flex;flex-direction:column;gap:12px;}
  .store-btn{display:flex;align-items:center;gap:14px;padding:14px 18px;border-radius:16px;background:var(--card);border:1px solid var(--cb);color:var(--text);text-decoration:none;transition:transform .15s,background .15s,border-color .15s;min-height:48px;}
  .store-btn:hover{transform:translateY(-2px);background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.24);}
  .store-btn .labels{text-align:left;line-height:1.2;}
  .store-btn .small{font-size:11px;color:var(--dim);text-transform:uppercase;letter-spacing:.08em;}
  .store-btn .big{font-size:17px;font-weight:600;}
  .note{margin-top:24px;font-size:13px;color:var(--dim);min-height:18px;}
  .spinner{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.25);border-top-color:#fff;display:inline-block;vertical-align:-3px;margin-right:8px;animation:spin .8s linear infinite;}
  @keyframes spin{to{transform:rotate(360deg);}}
  .qr{margin-top:22px;display:none;}
  .qr img{width:148px;height:148px;border-radius:14px;background:#fff;padding:8px;}
  .qr p{margin-top:10px;font-size:13px;color:var(--dim);}
  .footer{margin-top:30px;font-size:12px;color:rgba(255,255,255,.4);}
</style>
</head>
<body>
  <main class="stage">
    <img class="logo" src="<?php echo esc_url($icon); ?>" alt="<?php echo $name; ?>" />
    <h1>Descarga la app del<br><?php echo $name; ?></h1>
    <p class="sub">Entradas, line-up, horarios y mapa del recinto. Tu festival en el bolsillo.</p>
    <div class="stores">
      <a class="store-btn" id="btn-ios" href="#" rel="noopener">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M16.36 1.43c.07 1.02-.34 2.04-.98 2.77-.66.76-1.74 1.35-2.79 1.27-.09-1 .39-2.04 1-2.72.66-.75 1.81-1.32 2.77-1.32zM20.3 17.5c-.5 1.15-.74 1.66-1.39 2.68-.9 1.42-2.18 3.19-3.76 3.2-1.4.01-1.77-.92-3.68-.91-1.92.01-2.32.93-3.72.91-1.58-.01-2.79-1.6-3.69-3.02C1.04 16.46.78 11.78 2.34 9.3c1.1-1.76 2.85-2.79 4.48-2.79 1.66 0 2.71.92 4.08.92 1.33 0 2.14-.92 4.06-.92 1.45 0 2.99.79 4.08 2.16-3.59 1.97-3 7.1.26 8.83z"/></svg>
        <span class="labels"><span class="small">Descárgala en la</span><br><span class="big">App Store</span></span>
      </a>
      <a class="store-btn" id="btn-android" href="#" rel="noopener">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="#00d4ff" d="M3.6 1.8 13.4 12 3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1z"/><path fill="#00f076" d="M16.8 8.6 4.5 1.5 13.4 12z"/><path fill="#ff3a44" d="M13.4 12l-8.9 10.5 12.3-7.1z"/><path fill="#ffc400" d="M20.6 10.7c.8.5.8 1.7 0 2.2l-3.1 1.8L14 12l3.5-2.7z"/></svg>
        <span class="labels"><span class="small">Disponible en</span><br><span class="big">Google Play</span></span>
      </a>
    </div>
    <p class="note" id="note"></p>
    <div class="qr" id="qr"><img id="qr-img" alt="Código QR para descargar la app" /><p>Escanea con tu móvil para descargar la app</p></div>
    <p class="footer"><?php echo $name; ?> · App oficial</p>
  </main>
<script>
var CONFIG={ios:<?php echo $ios_js; ?>,android:<?php echo $android_js; ?>,autoRedirect:true,selfUrl:"<?php echo $self; ?>"};
(function(){
  var ua=navigator.userAgent||navigator.vendor||window.opera;
  var isAndroid=/android/i.test(ua);
  var isIOS=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  var isMobile=isAndroid||isIOS;
  var btnIos=document.getElementById('btn-ios'),btnAndroid=document.getElementById('btn-android'),note=document.getElementById('note');
  if(CONFIG.ios){btnIos.href=CONFIG.ios;}else{btnIos.style.display='none';}
  if(CONFIG.android){btnAndroid.href=CONFIG.android;}else{btnAndroid.style.display='none';}
  function go(u){if(!u)return;note.innerHTML='<span class="spinner"></span>Abriendo la tienda…';window.location.replace(u);}
  if(isMobile&&CONFIG.autoRedirect){
    var t=isAndroid?CONFIG.android:CONFIG.ios;
    if(t){go(t);}else{note.textContent='La app estará disponible muy pronto en tu tienda.';}
  }else if(!isMobile){
    var qr=document.getElementById('qr'),qrImg=document.getElementById('qr-img');
    qrImg.src='https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&data='+encodeURIComponent(CONFIG.selfUrl);
    qrImg.onerror=function(){qr.style.display='none';};
    qr.style.display='block';note.textContent='Elige tu tienda o escanea el código con el móvil.';
  }
})();
</script>
</body>
</html><?php
    return ob_get_clean();
}

/* ============================================================================
   PANEL DE AJUSTES (Ajustes -> CMF App Banner)
   ============================================================================ */
add_action('admin_menu', function () {
    add_options_page('CMF App Banner', 'CMF App Banner', 'manage_options', 'cmf-app-banner', 'cmf_banner_settings_page');
});

add_action('admin_init', function () {
    register_setting('cmf_banner_group', CMF_BANNER_OPTKEY, 'cmf_banner_sanitize');
});

function cmf_banner_sanitize($in) {
    $d = cmf_banner_defaults();
    $out = array();
    $out['enabled']         = isset($in['enabled']) ? 1 : 0;
    $out['ios_native']      = isset($in['ios_native']) ? 1 : 0;
    $out['ios_app_id']      = isset($in['ios_app_id']) ? preg_replace('/\D/', '', $in['ios_app_id']) : $d['ios_app_id'];
    $out['android_package'] = isset($in['android_package']) ? sanitize_text_field($in['android_package']) : $d['android_package'];
    $out['app_name']        = isset($in['app_name']) ? sanitize_text_field($in['app_name']) : $d['app_name'];
    $out['tagline']         = isset($in['tagline']) ? sanitize_text_field($in['tagline']) : $d['tagline'];
    $out['cta']             = isset($in['cta']) ? sanitize_text_field($in['cta']) : $d['cta'];
    $out['rating']          = isset($in['rating']) ? sanitize_text_field($in['rating']) : $d['rating'];
    $out['accent']          = isset($in['accent']) ? sanitize_hex_color($in['accent']) : $d['accent'];
    $out['accent2']         = isset($in['accent2']) ? sanitize_hex_color($in['accent2']) : $d['accent2'];
    $out['slug']            = isset($in['slug']) ? sanitize_title($in['slug']) : $d['slug'];
    $out['show_on']         = (isset($in['show_on']) && $in['show_on'] === 'mobile') ? 'mobile' : 'all';
    $out['dismiss_days']    = isset($in['dismiss_days']) ? max(0, intval($in['dismiss_days'])) : $d['dismiss_days'];
    // Las reglas de URL pueden haber cambiado de slug: refrescar
    cmf_banner_add_rewrite();
    flush_rewrite_rules();
    return $out;
}

function cmf_banner_settings_page() {
    if (!current_user_can('manage_options')) { return; }
    $o = cmf_banner_opts();
    $link = cmf_banner_link($o);
    ?>
    <div class="wrap">
      <h1>CMF App Banner</h1>
      <p>Banner "Descarga la app" + página smart link. La página de descarga está en:
         <a href="<?php echo esc_url($link); ?>" target="_blank"><strong><?php echo esc_html($link); ?></strong></a></p>
      <form method="post" action="options.php">
        <?php settings_fields('cmf_banner_group'); ?>
        <table class="form-table" role="presentation">
          <tr><th scope="row">Activar banner</th><td>
            <label><input type="checkbox" name="<?php echo CMF_BANNER_OPTKEY; ?>[enabled]" value="1" <?php checked($o['enabled'], 1); ?>> Mostrar el banner en la web</label></td></tr>
          <tr><th scope="row">Banner nativo iPhone</th><td>
            <label><input type="checkbox" name="<?php echo CMF_BANNER_OPTKEY; ?>[ios_native]" value="1" <?php checked($o['ios_native'], 1); ?>> Usar el banner nativo de Apple en iPhone Safari (recomendado)</label></td></tr>
          <tr><th scope="row">App Store ID (iOS)</th><td>
            <input type="text" name="<?php echo CMF_BANNER_OPTKEY; ?>[ios_app_id]" value="<?php echo esc_attr($o['ios_app_id']); ?>" class="regular-text" placeholder="6771517728">
            <p class="description">Solo el número del ID. URL: <?php echo esc_html(cmf_banner_ios_url($o) ?: '—'); ?></p></td></tr>
          <tr><th scope="row">Package Android</th><td>
            <input type="text" name="<?php echo CMF_BANNER_OPTKEY; ?>[android_package]" value="<?php echo esc_attr($o['android_package']); ?>" class="regular-text" placeholder="com.cmf.festival">
            <p class="description">URL: <?php echo esc_html(cmf_banner_android_url($o) ?: '—'); ?></p></td></tr>
          <tr><th scope="row">Nombre de la app</th><td>
            <input type="text" name="<?php echo CMF_BANNER_OPTKEY; ?>[app_name]" value="<?php echo esc_attr($o['app_name']); ?>" class="regular-text"></td></tr>
          <tr><th scope="row">Subtítulo</th><td>
            <input type="text" name="<?php echo CMF_BANNER_OPTKEY; ?>[tagline]" value="<?php echo esc_attr($o['tagline']); ?>" class="regular-text"></td></tr>
          <tr><th scope="row">Texto del botón</th><td>
            <input type="text" name="<?php echo CMF_BANNER_OPTKEY; ?>[cta]" value="<?php echo esc_attr($o['cta']); ?>" class="small-text"></td></tr>
          <tr><th scope="row">Valoración (estrellas)</th><td>
            <input type="text" name="<?php echo CMF_BANNER_OPTKEY; ?>[rating]" value="<?php echo esc_attr($o['rating']); ?>" class="small-text" placeholder="4.8">
            <p class="description">Vacío = ocultar estrellas.</p></td></tr>
          <tr><th scope="row">Color principal</th><td>
            <input type="text" name="<?php echo CMF_BANNER_OPTKEY; ?>[accent]" value="<?php echo esc_attr($o['accent']); ?>" class="small-text" placeholder="#3b3a8f"></td></tr>
          <tr><th scope="row">Color secundario</th><td>
            <input type="text" name="<?php echo CMF_BANNER_OPTKEY; ?>[accent2]" value="<?php echo esc_attr($o['accent2']); ?>" class="small-text" placeholder="#15153d"></td></tr>
          <tr><th scope="row">Slug de la página</th><td>
            <input type="text" name="<?php echo CMF_BANNER_OPTKEY; ?>[slug]" value="<?php echo esc_attr($o['slug']); ?>" class="small-text">
            <p class="description">La página de descarga será <?php echo esc_html(home_url('/')); ?><strong><?php echo esc_html(sanitize_title($o['slug'])); ?></strong>/</p></td></tr>
          <tr><th scope="row">Mostrar en</th><td>
            <select name="<?php echo CMF_BANNER_OPTKEY; ?>[show_on]">
              <option value="all" <?php selected($o['show_on'], 'all'); ?>>Todos los dispositivos</option>
              <option value="mobile" <?php selected($o['show_on'], 'mobile'); ?>>Solo móvil</option>
            </select></td></tr>
          <tr><th scope="row">Recordar cierre (días)</th><td>
            <input type="number" name="<?php echo CMF_BANNER_OPTKEY; ?>[dismiss_days]" value="<?php echo esc_attr($o['dismiss_days']); ?>" class="small-text" min="0"></td></tr>
        </table>
        <?php submit_button('Guardar cambios'); ?>
      </form>
    </div>
    <?php
}
