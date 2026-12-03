// Categories sans "nombre d'invites" (Fleuristes, Bijoux de mariage,
// Photographie et video, Salon de beaute, Tenues et Accessoires) : le champ
// est retire du formulaire de devis (ListingDetail/ContactForm) et, dans
// l'espace prestataire, des tableaux Demandes / Reservations et des
// formulaires de reservation. Une categorie principale couvre aussi toutes
// ses sous-categories.
export const NO_GUESTS_CATEGORY_SLUGS = [
  'fleuriste',
  'bijoux-mariage',
  'photo-video',
  'salon-beaute',
  'mode-et-accessoires',
];

// Categories ou le champ "Nombre d'invites" est retire du seul formulaire de
// devis de la fiche (Animation evenementielle et ses sous-categories : DJs,
// chanteurs...). L'espace prestataire garde la colonne "Invites" et le champ
// dans ses formulaires de reservation (saisie manuelle possible).
export const QUOTE_NO_GUESTS_CATEGORY_SLUGS = ['animation'];

// Categories ou l'on demande un "Nombre de personnes" (saisie libre d'un
// nombre) au lieu d'une tranche d'invites (Spa et Hammams : Spa, Hammams,
// Massage). Meme champ `guests` en base ; tableaux Demandes / Reservations :
// colonne "Personnes".
export const PERSONS_CATEGORY_SLUGS = ['spa-bien-etre'];

// Categories dont la demande porte une Destination, des dates Arrivee /
// Depart et "Chambre et occupation" (comme une maison d'hote) au lieu d'une
// date d'evenement et d'invites (Voyages et Lune de miel) - meme regle que
// backend/src/services/accommodationService.js (isTravelListing).
export const TRAVEL_CATEGORY_SLUGS = ['voyages-lune-de-miel'];

// Sous-categories avec le formulaire sejour (Arrivee/Depart + chambres et
// occupation + prix par chambre) : Maisons d'hotes et Hotels - meme liste que
// backend/src/services/accommodationService.js (ACCOMMODATION_SLUGS).
// Correspondance exacte (pas les autres sous-categories de Lieux de mariage).
export const ACCOMMODATION_CATEGORY_SLUGS = ['maisons-hotes', 'hotels'];

// Parmi elles, seules les maisons d'hotes affichent (et bloquent) leurs jours
// indisponibles dans le calendrier Arrivee / Depart - un hotel a plusieurs
// chambres (backend : AVAILABILITY_BLOCKING_SLUGS).
export const STAY_AVAILABILITY_CATEGORY_SLUGS = ['maisons-hotes'];

export function showsStayAvailability(category) {
  return STAY_AVAILABILITY_CATEGORY_SLUGS.includes(category?.slug);
}

const matchesCategory = (category, slugs) =>
  [category?.slug, category?.parent?.slug].some((slug) => slugs.includes(slug));

// `category` : objet categorie d'une fiche, avec son `parent` eventuel.
export function isNoGuestsCategory(category) {
  return matchesCategory(category, NO_GUESTS_CATEGORY_SLUGS);
}

// Formulaire de devis d'une fiche : pas de "Nombre d'invites" pour ces
// categories ni pour celles sans invites du tout.
export function hidesGuestsInQuoteForm(category) {
  return isNoGuestsCategory(category) || matchesCategory(category, QUOTE_NO_GUESTS_CATEGORY_SLUGS);
}

export function isPersonsCategory(category) {
  return matchesCategory(category, PERSONS_CATEGORY_SLUGS);
}

export function isTravelCategory(category) {
  return matchesCategory(category, TRAVEL_CATEGORY_SLUGS);
}

// Retrouve, dans l'arbre GET /categories (principales + children), la
// categorie d'une fiche avec son parent - pour appliquer les regles ci-dessus
// a partir du seul categoryId (espace prestataire).
export function findCategoryWithParent(categories, categoryId) {
  for (const main of categories || []) {
    if (main.id === categoryId) return main;
    const child = main.children?.find((c) => c.id === categoryId);
    if (child) return { ...child, parent: main };
  }
  return null;
}

export function isNoGuestsCategoryId(categories, categoryId) {
  return isNoGuestsCategory(findCategoryWithParent(categories, categoryId));
}

export function isPersonsCategoryId(categories, categoryId) {
  return isPersonsCategory(findCategoryWithParent(categories, categoryId));
}

export function isAccommodationCategoryId(categories, categoryId) {
  return ACCOMMODATION_CATEGORY_SLUGS.includes(findCategoryWithParent(categories, categoryId)?.slug);
}

export function isTravelCategoryId(categories, categoryId) {
  return isTravelCategory(findCategoryWithParent(categories, categoryId));
}
