// Photo redimensionnee par le serveur (backend/src/middleware/resizedImages.js) :
// "/uploads/listings/abc.jpg" -> "/uploads/listings/abc.jpg?w=480" (copie WebP
// de 480 px). Ne touche qu'aux photos envoyees sur la plateforme (/uploads),
// jamais aux icones SVG, aux images du site (dossier public) ni aux liens
// externes. Largeurs servies : 160, 180, 320, 360, 480, 640, 720, 800, 960,
// 1200, 1600 (arrondi au-dessus).
//
// `ratio` (facultatif) recadre pour une vignette affichee en object-cover :
// 'card' = 4:3 (cartes de prestataires), 'square' = 1:1 (cercles), 'share' =
// 1200x630 en JPEG (apercu d'un lien partage, og:image).
const RESIZABLE = /^\/uploads\/[a-z0-9-]+\/[A-Za-z0-9_-]+\.(jpe?g|png|webp)$/i;

export function sizedImage(url, width, ratio) {
  if (!url || !RESIZABLE.test(url)) return url;
  return `${url}?w=${width}${ratio ? `&ratio=${ratio}` : ''}`;
}

// srcSet 1x / 2x (ecrans haute densite : telephones, Mac) pour une image
// affichee a environ `width` pixels CSS.
export function sizedSrcSet(url, width, ratio) {
  if (!url || !RESIZABLE.test(url)) return undefined;
  return `${sizedImage(url, width, ratio)} 1x, ${sizedImage(url, width * 2, ratio)} 2x`;
}

// Images du site (dossier public/) : versions reduites <nom>-360/-480/-720/-960.webp
// generees par backend/scripts/optimizePublicImages.js. srcSet en largeurs
// ("480w") + `sizes` : le navigateur choisit la plus petite suffisante selon
// l'ecran. Prevoir un repli sur l'original (onError) si une version manque.
const PUBLIC_IMAGE_WIDTHS = [360, 480, 720, 960];

export function publicSrcSet(src) {
  if (!src || !src.startsWith('/') || src.startsWith('/uploads/') || !/\.(webp|jpe?g|png)$/i.test(src)) return undefined;
  const base = src.replace(/\.(webp|jpe?g|png)$/i, '');
  return PUBLIC_IMAGE_WIDTHS.map((w) => `${base}-${w}.webp ${w}w`).join(', ');
}
