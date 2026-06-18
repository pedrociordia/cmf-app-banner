=== CMF App Banner ===
Contributors: Polargate
Tags: app, banner, smart app banner, ios, android, app store, google play
Requires at least: 5.5
Tested up to: 6.6
Requires PHP: 7.2
Stable tag: 1.0.0
License: GPLv2 or later

Banner "Descarga la app" estilo Apple + página smart link que envía a App Store o Google Play según el dispositivo. Hecho para Concert Music Festival.

== Qué hace ==

1. Muestra una barra fina arriba en la web ("Descarga la app") con el icono, valoración y botón, estilo banner de instalación de Apple.
2. En iPhone con Safari usa el BANNER NATIVO de Apple (la barra negra con "Obtener"), añadiendo automáticamente la etiqueta `apple-itunes-app` en la cabecera.
3. Crea la página /descargar/ (configurable) que detecta iPhone / Android / ordenador y redirige a la tienda correcta. En ordenador muestra un QR.
4. El banner NO se muestra dentro de la propia app del festival (PWA instalada o app nativa): solo en la web.

== Instalación ==

1. Entra en WordPress: Plugins -> Añadir nuevo -> Subir plugin.
2. Sube el archivo cmf-app-banner.zip y pulsa "Instalar ahora".
3. Activa el plugin.
4. Listo. Funciona con los datos del festival ya configurados.
   Para ajustar algo: Ajustes -> CMF App Banner.

== Datos por defecto ==

- App Store ID: 6771517728
- Package Android: com.cmf.festival
- Página de descarga: /descargar/

== Changelog ==

= 1.0.0 =
* Versión inicial: banner HTML + banner nativo iOS + página smart link /descargar/.
