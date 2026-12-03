import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories, searchListings, getListingsByCategories } from '../services/listingService';
import useDocumentMeta from '../hooks/useDocumentMeta';
import { CategoryIcon } from '../utils/categoryIcons';
import { IconChevronLeft, IconChevronRight } from '../components/icons';
import CategoryCarousel from '../components/CategoryCarousel';
import CategorySearchBar from '../components/CategorySearchBar';
import ListingCarousel from '../components/ListingCarousel';
import CityZonesSection from '../components/CityZonesSection';
import { publicSrcSet } from '../utils/imageUrl';


const HERO_IMAGE_EXTENSIONS = ['webp', 'jpg', 'jpeg', 'png'];

function StaticCategoryImage({ basePath, category, className = '' }) {
  const [extIndex, setExtIndex] = useState(0);
 
  const [variantsFailed, setVariantsFailed] = useState(false);
  const failed = extIndex >= HERO_IMAGE_EXTENSIONS.length;

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-rose-100 to-rose-200 ${className}`}
      >
        <CategoryIcon category={category} className="h-10 w-10 text-rose-500" />
      </div>
    );
  }

  return (
    <img
      loading="lazy"
      decoding="async"
      src={`${basePath}.${HERO_IMAGE_EXTENSIONS[extIndex]}`}
      srcSet={!variantsFailed && extIndex === 0 ? publicSrcSet(`${basePath}.webp`) : undefined}
      sizes="(min-width: 640px) 34vw, 100vw"
      alt=""
      onError={() => (!variantsFailed && extIndex === 0 ? setVariantsFailed(true) : setExtIndex((i) => i + 1))}
      className={`object-cover ${className}`}
    />
  );
}

// Description + libelle du bouton du bandeau de chaque categorie principale
// (par slug reel, voir la table categories en base) - categories sans entree

const CATEGORY_COPY = {
  'lieux-de-mariage': {
    title: 'Lieux de mariage',
    description:
      "Découvrez des salles de réception, des domaines et des lieux d'exception pour célébrer votre grand jour.",
    cta: 'Découvrir les lieux',
  },
  traiteurs: {
    title: 'Traiteurs et restauration',
    description:
      'Trouvez des traiteurs pour régaler vos invités avec des menus adaptés à votre événement et à vos préférences.',
    cta: 'Découvrir les traiteurs',
  },
  'patisseries-douceurs': {
    title: 'Pâtisserie et gâteaux',
    description:
      'Découvrez des pâtissiers et des créateurs de gâteaux pour apporter une touche gourmande à vos célébrations.',
    cta: 'Découvrir les pâtissiers',
  },
  'photo-video': {
    title: 'Photographie et vidéo',
    description:
      'Immortalisez les plus beaux moments de votre événement grâce à des photographes et vidéastes professionnels.',
    cta: 'Découvrir les photographes',
  },
  beaute: {
    title: 'Beauté et bien-être',
    description:
      'Préparez-vous pour votre grand jour avec des professionnels de la coiffure, du maquillage et des soins esthétiques.',
    cta: 'Découvrir les professionnels',
  },
  'spa-bien-etre': {
    description: 'Rituels hammam, massages et soins traditionnels. Offrez-vous un moment de détente avant le grand jour.',
    cta: 'Voir les spas',
  },
  'mode-et-accessoires': {
    title: 'Tenues et accessoires',
    description:
      'Trouvez la tenue idéale et les accessoires qui reflètent votre style pour les moments importants de votre vie.',
    cta: 'Découvrir les collections',
  },
  decoration: {
    title: 'Décoration événementielle',
    description:
      'Donnez vie à votre vision grâce à des décorateurs et fleuristes qui créent des ambiances uniques.',
    cta: 'Découvrir les décorateurs',
  },
  transport: {
    title: 'Transport événementiel',
    description:
      'Découvrez des solutions de transport pour vos mariés, vos invités et vos déplacements lors de vos événements.',
    cta: 'Découvrir les solutions de transport',
  },
  animation: {
    description: 'DJ, orchestres, troupes traditionnelles, zaffa et animation enfants. Faites vibrer votre soirée.',
    cta: 'Voir les animateurs',
  },
  'parfums-soins': {
    description:
      'Musc, bakhour, huiles naturelles et coffrets personnalisés. Des attentions parfumées pour vous et vos invités.',
    cta: 'Voir les prestataires',
  },
  'cartes-invitation': {
    description:
      'Faire-part imprimés, invitations digitales, menus et marque-places. Annoncez votre occasion avec élégance.',
    cta: 'Voir les créateurs',
  },
  'cadeaux-invites-mariage': {
    description: 'Dragées, coffrets et souvenirs personnalisés. Remerciez vos invités avec une attention qui leur ressemble.',
    cta: 'Voir les prestataires',
  },
  'voyages-lune-de-miel': {
    description:
      "Agences de voyage, séjours et lunes de miel sur mesure. Prolongez la fête par un voyage à votre image, en Tunisie ou à l'étranger.",
    cta: 'Voir les agences',
  },
  'evenements-professionnels': {
    description:
      "Séminaires, conférences, salons et soirées d'entreprise. Trouvez les professionnels qui donneront du souffle à vos événements corporate.",
    cta: 'Voir les prestataires',
  },
  'bijoux-mariage': {
    description:
      'Alliances, parures et bijoux traditionnels. Découvrez les créateurs et joailliers qui accompagneront votre plus beau jour.',
    cta: 'Voir les joailliers',
  },
  fleuriste: {
    description:
      'Bouquets de mariée, compositions florales et décoration végétale. Confiez vos fleurs à des artisans qui subliment chaque détail.',
    cta: 'Voir les fleuristes',
  },
};


function PrestatairesLanding() {
  const navigate = useNavigate();
  const [allCategories, setAllCategories] = useState([]);
  
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const heroRef = useRef(null);

  useDocumentMeta(
    'Tous les prestataires événementiels en Tunisie | Mounesba',
    'Lieux de réception, traiteurs, photographes, décoration, beauté, animation. Comparez les professionnels de votre région et demandez vos devis gratuitement.',
    {
      path: '/prestataires',
      keywords:
        'prestataires événementiels Tunisie, annuaire prestataires mariage, traiteur Tunis, photographe événement, décorateur mariage Tunisie, salle de fête Sfax, animation mariage',
    }
  );

  useEffect(() => {
    getCategories()
      .then(setAllCategories)
      .catch(() => setAllCategories([]))
      .finally(() => setCategoriesLoading(false));
  }, []);

  const categories = allCategories;

  const [categoryListings, setCategoryListings] = useState({});


  useEffect(() => {
    if (categories.length === 0) return;
    getListingsByCategories(
      categories.map((cat) => cat.slug),
      8
    )
      .then((data) => {
        const byId = {};
        categories.forEach((cat) => {
          byId[cat.id] = data[cat.slug] || [];
        });
        setCategoryListings(byId);
      })
      .catch(() => setCategoryListings({}));
  }, [categories]);

 
  const [popularListings, setPopularListings] = useState([]);

  useEffect(() => {
    searchListings({ sort: 'popularity', limit: 8 })
      .then((data) => setPopularListings(data.results))
      .catch(() => setPopularListings([]));
  }, []);

 
  const getSlideWidth = () => heroRef.current?.firstElementChild?.offsetWidth || heroRef.current?.clientWidth || 0;

  const scrollHero = (direction) => {
    heroRef.current?.scrollBy({ left: direction * getSlideWidth(), behavior: 'smooth' });
  };

 
  useEffect(() => {
    if (categories.length <= 1) return undefined;
    const interval = setInterval(() => {
      const el = heroRef.current;
      if (!el) return;
      const slideWidth = getSlideWidth();
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - slideWidth / 2;
      el.scrollTo({
        left: atEnd ? 0 : el.scrollLeft + slideWidth,
        behavior: 'smooth',
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [categories.length]);

  return (
    <div>
      <div className="w-full !px-[50px] py-6">
        <p className="text-sm text-gray-500">
          <Link to="/" className="hover:text-rose-600">
            Accueil
          </Link>{' '}
          / Prestataires
        </p>
      </div>

      {/* Bandeau plein ecran (edge-to-edge), volontairement hors du conteneur
          max-w/padding du reste de la page - comme la reference. */}
      {categoriesLoading && (
        <div className="mt-4 h-[280px] w-full animate-pulse bg-gray-100 sm:h-[420px]" aria-hidden="true" />
      )}
      {categories.length > 0 && (
        <div className="relative mt-4 w-full">
          <button
            type="button"
            onClick={() => scrollHero(-1)}
            aria-label="Précédent"
            className="absolute left-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-2 text-gray-700 shadow-md transition hover:bg-white"
          >
            <IconChevronLeft className="h-5 w-5" />
          </button>

          <div
            ref={heroRef}
            className="flex snap-x scroll-smooth gap-0.5 overflow-x-auto [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/categorie/${cat.slug}`}
                className="group relative h-[280px] w-full shrink-0 snap-start overflow-hidden sm:h-[420px] sm:w-1/3"
              >
                <StaticCategoryImage
                  basePath={`/prestataires/hero/${cat.slug}`}
                  category={cat}
                  className="h-full w-full transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <h2 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                    {cat.name}
                  </h2>
                  <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-white/90 group-hover:underline">
                    Découvrir <IconChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollHero(1)}
            aria-label="Suivant"
            className="absolute right-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-2 text-gray-700 shadow-md transition hover:bg-white"
          >
            <IconChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* En-tete sous les sliders : titre principal (h1 de la page) +
          recherche a droite sur ordinateur, puis description pleine largeur -
          reference fournie */}
      <div className="w-full !px-[50px] pt-10 pb-4">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <h1
            className="max-w-2xl text-2xl font-bold leading-tight text-gray-900 sm:text-3xl lg:text-4xl"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Nos prestataires événementiels
          </h1>
          <CategorySearchBar categories={allCategories} containerClassName="w-full max-w-2xl xl:w-[600px] xl:shrink-0" />
        </div>
        <p className="mt-6 max-w-5xl text-base leading-relaxed text-gray-700">
          Explorez les professionnels de l&apos;événementiel en Tunisie et trouvez les partenaires idéaux pour
          faire de votre événement un moment inoubliable.
        </p>
      </div>

      <div className="w-full !px-[50px]">
        {categories.map((cat) => (
          <div key={cat.id} className="py-[15px]">
            {/* Carrousel de sous-categories (tuiles circulaires + libelle,
                meme composant que Home/CategoryLanding) pour laisser le
                visiteur affiner avant de voir des prestataires */}
            {cat.children?.length > 0 && (
              <div className="rounded-3xl bg-gray-50 px-4 pb-6 pt-[30px] sm:px-10">
                <h2
                  className="text-center text-2xl font-bold text-gray-900"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {cat.name}
                </h2>
                <div className="mt-8">
                  <CategoryCarousel
                    categories={cat.children}
                    onSelect={(sub) => navigate(`/search?category=${sub.slug}`)}
                  />
                </div>
              </div>
            )}

            {/* Bandeau (titre + description + CTA + image). */}
            <div
              className={`grid grid-cols-1 overflow-hidden rounded-3xl sm:grid-cols-2 sm:h-[400px] ${
                cat.children?.length > 0 ? 'mt-3' : 'mt-[30px]'
              }`}
            >
                <div className="flex flex-col justify-center bg-gray-50 p-8 sm:p-10">
                  <h2
                    className="line-clamp-2 text-2xl font-bold text-gray-900 sm:text-3xl"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {/* title : titre du bandeau propre a la page (le nom de la
                        categorie reste inchange ailleurs : menu, recherche...). */}
                    {CATEGORY_COPY[cat.slug]?.title || cat.name}
                  </h2>
                  <p className="mt-3 line-clamp-3 text-sm text-gray-600">
                    {CATEGORY_COPY[cat.slug]?.description ||
                      `Consultez les professionnels de la catégorie « ${cat.name} » et trouvez celui qui sera idéal pour votre événement.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/categorie/${cat.slug}`)}
                    className="mt-5 w-fit shrink-0 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700"
                  >
                    {CATEGORY_COPY[cat.slug]?.cta || `Voir ${cat.name.toLowerCase()}`}
                  </button>
                </div>
                <StaticCategoryImage
                  basePath={`/prestataires/hero/${cat.slug}`}
                  category={cat}
                  className="h-56 w-full sm:h-full"
                />
              </div>

            {/* Prestataires de la categorie (et de ses sous-categories),
                affiches sous le bandeau. */}
            <div className="mt-6">
              <ListingCarousel listings={categoryListings[cat.id]} />
            </div>
          </div>
        ))}

        {/* Bandeau de cloture : les categories principales en puces, puis
            les prestataires les plus populaires. */}
        {categories.length > 0 && (
          <div className="py-8">
            <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Tous les prestataires de vos événements
            </h2>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/search?category=${cat.slug}`)}
                  className="rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-rose-600 hover:text-rose-600"
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="mt-8">
              <ListingCarousel listings={popularListings} />
            </div>
          </div>
        )}

        {/* Meme section que l'accueil : prestataires par ville/region. */}
        <CityZonesSection className="py-8" />
      </div>
    </div>
  );
}

export default PrestatairesLanding;
