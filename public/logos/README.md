# Logos

Esta carpeta contiene copias locales de los logos verificados del catálogo.
La procedencia de cada archivo está registrada en `src/data/brand-logo-assets.ts`
y expuesta como `logoSource` en cada marca.

Las marcas sin una fuente suficientemente confiable no tienen un archivo
asignado y figuran en `brandLogoReviewIds`. No se usan URLs externas para
renderizar el juego.

Ejecutá `npm run validate:logos` para comprobar paths, archivos vacíos o
ilegibles, metadatos y pendientes.
