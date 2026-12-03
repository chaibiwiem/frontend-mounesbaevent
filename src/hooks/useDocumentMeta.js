import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Cree (ou reutilise) une balise <meta>/<link> du <head> et renvoie une
// fonction de nettoyage qui la retire si c'est ce hook qui l'a creee - evite
// qu'une balise propre a une page (canonical, noindex, og:image...) reste en
// place apres navigation vers une autre page de la SPA.
function upsertHeadTag(selector, create, setValue) {
  let tag = document.head.querySelector(selector);
  let created = false;
  if (!tag) {
    tag = create();
    document.head.appendChild(tag);
    created = true;
  }
  setValue(tag);
  return () => {
    if (created) tag.remove();
  };
}

// Retire une balise deja presente (ecrite par le serveur dans le HTML de
// depart, ex. canonical d'une page publique ou noindex d'une page privee)
// le temps de la page courante, et la remet a la navigation suivante.
function suspendHeadTag(selector) {
  const tag = document.head.querySelector(selector);
  if (!tag) return () => {};
  const { nextSibling } = tag;
  tag.remove();
  return () => document.head.insertBefore(tag, nextSibling && nextSibling.parentNode ? nextSibling : null);
}

function upsertMeta(attr, key, content) {
  return upsertHeadTag(
    `meta[${attr}="${key}"]`,
    () => {
      const meta = document.createElement('meta');
      meta.setAttribute(attr, key);
      return meta;
    },
    (meta) => meta.setAttribute('content', content)
  );
}

// Adresse absolue sur le domaine courant (www.mounesba.tn en production,
// localhost en developpement) : jamais de domaine ecrit en dur.
const absoluteUrl = (pathOrUrl) => new URL(pathOrUrl, window.location.origin).href;

// Image d'apercu par defaut (partage d'un lien sans photo propre a la page) :
// 1200x630 en JPEG (backend/scripts/optimizePublicImages.js).
const DEFAULT_SHARE_IMAGE = '/share.jpg';

// Titre + meta description de la page courante (SEO), plus :
// - URL canonique (path de la page, sans les parametres ?...) ;
// - balises de partage Open Graph (og:title, og:description, og:url, og:image) ;
// - noindex : page a ne pas indexer (espaces prives, connexion, page
//   introuvable...) - "noindex, follow" retire a la navigation suivante.
// - keywords : meta keywords (page d'accueil seulement) - retiree sur les
//   autres pages.
// options : { ogTitle, ogDescription, path, image, noindex, keywords }
function useDocumentMeta(title, description, options = {}) {
  const { ogTitle, ogDescription, image, noindex = false, keywords } = options;
  const location = useLocation();
  const path = options.path || location.pathname;

  useEffect(() => {
    if (!title) return undefined;
    document.title = title;
    const canonical = absoluteUrl(path);

    // La meta description est partagee par toutes les pages (index.html) :
    // jamais retiree, seulement mise a jour. Les autres balises sont propres
    // a la page et retirees a la navigation.
    if (description) upsertMeta('name', 'description', description);
    const cleanups = [
      upsertMeta('property', 'og:type', 'website'),
      upsertMeta('property', 'og:site_name', 'Mounesba'),
      upsertMeta('property', 'og:title', ogTitle || title),
      upsertMeta('property', 'og:url', canonical),
    ];
    if (ogDescription || description) cleanups.push(upsertMeta('property', 'og:description', ogDescription || description));
    cleanups.push(upsertMeta('property', 'og:image', absoluteUrl(image || DEFAULT_SHARE_IMAGE)));
    cleanups.push(keywords ? upsertMeta('name', 'keywords', keywords) : suspendHeadTag('meta[name="keywords"]'));
    if (noindex) {
      cleanups.push(suspendHeadTag('link[rel="canonical"]'));
      cleanups.push(upsertMeta('name', 'robots', 'noindex, follow'));
    } else {
      cleanups.push(suspendHeadTag('meta[name="robots"]'));
      cleanups.push(
        upsertHeadTag(
          'link[rel="canonical"]',
          () => {
            const link = document.createElement('link');
            link.setAttribute('rel', 'canonical');
            return link;
          },
          (link) => link.setAttribute('href', canonical)
        )
      );
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [title, description, ogTitle, ogDescription, image, noindex, keywords, path]);
}

// Coupe un texte a ~`max` caracteres sur une limite de mot (descriptions
// Google : ~155-160 caracteres affiches).
export function truncateText(text, max = 155) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 60 ? cut.lastIndexOf(' ') : cut.length).replace(/[\s,;:.–-]+$/, '')}…`;
}

export default useDocumentMeta;
