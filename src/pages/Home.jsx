import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories, searchListings } from '../services/listingService';
import useDocumentMeta from '../hooks/useDocumentMeta';
import ListingCarousel from '../components/ListingCarousel';
import CategoryCarousel from '../components/CategoryCarousel';
import CategorySearchBar from '../components/CategorySearchBar';
import CityZonesSection from '../components/CityZonesSection';
import { publicSrcSet } from '../utils/imageUrl';
import { IconChevronRight, IconHeart } from '../components/icons';


function PromoImage({ src, className = '', sizes = '(min-width: 1024px) 34vw, 100vw' }) {
  const [failed, setFailed] = useState(false);
  // Versions reduites (public/<nom>-480.webp...) : abandonnees si l'une manque.
  const [variantsFailed, setVariantsFailed] = useState(false);

  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-rose-100 to-rose-200 ${className}`}>
        <IconHeart className="h-10 w-10 text-rose-400" />
      </div>
    );
  }

  return (
    <img
      loading="lazy"
      decoding="async"
      src={src}
      srcSet={variantsFailed ? undefined : publicSrcSet(src)}
      sizes={sizes}
      alt=""
      onError={() => (variantsFailed ? setFailed(true) : setVariantsFailed(true))}
      className={`object-cover ${className}`}
    />
  );
}

// Pictos du bloc "A propos" (trait fin, couleur heritee via currentColor).
const aboutIconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

function AboutIconDiamond(props) {
  return (
    <svg {...aboutIconProps} {...props}>
      <path d="M6 3h12l4 6-10 12L2 9l4-6Z" />
      <path d="M2 9h20M12 21 8 9l4-6 4 6-4 12" />
    </svg>
  );
}

function AboutIconBolt(props) {
  return (
    <svg {...aboutIconProps} {...props}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  );
}

function AboutIconHeartHand(props) {
  return (
    <svg {...aboutIconProps} {...props}>
      <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.1a5 5 0 1 1 7.5 6.5Z" />
      <path d="m8.5 12 2.2 2.2a1.5 1.5 0 0 0 2.1 0L16 11" />
    </svg>
  );
}

function AboutIconArrow(props) {
  return (
    <svg {...aboutIconProps} strokeWidth={2} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

// Carte promo (titre + description + lien a gauche, photo a droite avec un
// grand rayon en haut-a-gauche qui "mord" sur le texte) - meme design que la
// reference fournie, adaptee aux deux points d'entree reels de Mounesba
// (une categorie phare, puis le catalogue complet des prestataires). Empilee
// (photo en haut, texte en dessous) sur mobile/tablette, cote a cote a partir
// de lg (texte | photo), et deux cartes par ligne seulement a partir de xl -
// entre 1024 et 1279 px (tablettes en paysage, iPad Pro) deux colonnes
// ecrasaient le texte. Hauteur minimale (jamais fixe) : le texte n'est
// jamais coupe, la photo (absolute) remplit toute la hauteur de la carte.
function PromoCard({ title, description, linkTo, linkLabel, imageSrc }) {
  return (
    <Link
      to={linkTo}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg transition hover:shadow-xl lg:min-h-[280px] lg:flex-row"
    >
      <div className="order-2 flex w-full shrink-0 flex-col justify-center p-6 sm:p-8 lg:order-1 lg:w-1/2">
        <h3 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          {title}
        </h3>
        <p className="mt-3 text-sm text-gray-600">{description}</p>
        <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-rose-600 group-hover:underline">
          {linkLabel}
          <IconChevronRight className="h-4 w-4" />
        </span>
      </div>
      {/* Mobile/tablette : photo au ratio 16:9 (hauteur proportionnelle a la
          largeur, jamais une bande fixe ecrasee). Grand rayon en haut-a-gauche uniquement en ligne (>=lg) : cree
          l'effet de "morsure" organique sur le panneau de texte, comme la
          reference. Sur mobile/tablette l'arrondi de la carte suffit. */}
      <div className="relative order-1 aspect-[16/9] w-full shrink-0 overflow-hidden lg:order-2 lg:aspect-auto lg:h-auto lg:w-1/2 lg:self-stretch lg:rounded-tl-[100px]">
        <PromoImage
          src={imageSrc}
          className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105"
        />
      </div>
    </Link>
  );
}

function Home() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [popular, setPopular] = useState([]);

  useDocumentMeta(
    'Prestataires mariage et événements en Tunisie | Mounesba',
    'Trouvez et comparez les prestataires de vos occasions en Tunisie : salles de fêtes, traiteurs, photographes, décoration. Devis gratuit, sans engagement.',
    {
      keywords:
        'prestataires mariage Tunisie, organisation mariage Tunisie, salle de fête Tunisie, traiteur mariage, photographe mariage Tunisie, décoration mariage, henné, thour, devis mariage',
    }
  );

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
    searchListings({ sort: 'popularity', limit: 12 })
      .then((data) => setPopular(data.results))
      .catch(() => setPopular([]));
  }, []);

  return (
    <div>
      {/* Banniere : meme rendu que la maquette fournie (titre bleu nuit +
          "Mounesba" en rose, sous-titre bleu fonce).
          - Tablette et ordinateur (md+) : photo en arriere-plan sur toute la
            largeur, texte et recherche par-dessus a gauche, voile blanc a
            gauche qui s'efface vers la droite. Ordinateur (xl+) : proportions
            de la maquette (1983x793), tailles de texte proportionnelles a la
            largeur.
          - Telephone et tablette en portrait : trop etroit pour du texte sur la photo (illisible sur
            les fleurs et les maries) - photo en haut (maries et arche
            entiers) qui se fond dans le blanc, titre, texte et recherche
            centres juste en dessous, sur fond clair.
          srcSet complete par l'original (1983 px) : affichee en grand (pleine
          largeur sur ordinateur, ~1500 px de large une fois recadree sur
          tablette), les versions reduites (960 px max) seraient floues.
          Pas d'overflow-hidden : il couperait le mega-menu de la barre de
          recherche, qui s'ouvre sous la banniere. Pas de bouton "Telecharger
          l'app" : plateforme web uniquement (CLAUDE.md regle 4). */}
      <div className="relative w-full bg-white lg:flex lg:min-h-[600px] lg:items-center xl:min-h-[max(560px,40vw)]">
        <img
          src="/banner.webp"
          srcSet={`${publicSrcSet('/banner.webp')}, /banner.webp 1983w`}
          sizes="(min-width: 1280px) 100vw, (min-width: 1024px) 1500px, (min-width: 640px) 1200px, 960px"
          alt=""
          className="absolute inset-x-0 top-0 h-[300px] w-full object-cover sm:h-[440px] object-[62%_35%] lg:inset-0 lg:h-full lg:object-[72%_center] xl:object-[65%_center]"
        />
        {/* Telephone / tablette portrait : fondu de la photo vers le blanc. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[300px] bg-gradient-to-b sm:h-[440px] from-transparent from-45% via-white/70 via-80% to-white lg:hidden"
        />
        {/* Tablette / ordinateur : voile blanc a gauche, sous le texte. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden bg-gradient-to-r from-white/70 from-0% via-white/45 via-45% to-transparent to-80% lg:block xl:from-white/55 xl:via-white/35 xl:via-30% xl:to-transparent xl:to-50%"
        />
        <div className="relative z-10 w-full px-5 pb-10 pt-[260px] text-center sm:px-10 sm:pt-[390px] lg:max-w-[820px] lg:px-10 lg:py-20 lg:text-left xl:max-w-[max(50vw,820px)] xl:py-16 xl:pl-[7.8vw] xl:pr-6">
          <h1
            className="text-[clamp(30px,8.4vw,48px)] leading-[1.1] text-black lg:text-[clamp(40px,6.4vw,52px)] lg:leading-[1.08] xl:text-[clamp(44px,3.9vw,76px)] xl:leading-[1.05]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700 }}
          >
            <span className="whitespace-nowrap">Organisez votre</span>
            <br />
            <span className="whitespace-nowrap">événement idéal avec</span>
            <br />
            <span className="whitespace-nowrap text-rose-600">Mounesba</span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[15px] sm:max-w-lg sm:text-base leading-[1.55] !text-[#21273E] lg:mx-0 lg:max-w-xl lg:text-base lg:leading-[1.45] xl:mt-6 xl:max-w-[max(36vw,540px)] xl:text-[clamp(16px,1.1vw,22px)]">
            Trouvez les meilleurs lieux de réception et prestataires pour célébrer vos plus beaux moments partout en Tunisie.
          </p>
          {/* Recherche alignee sur le texte (centree par defaut dans
              CategorySearchBar) ; champs a gauche dans la barre. */}
          <div className="mt-8 text-left">
            <CategorySearchBar categories={categories} containerClassName="max-w-2xl" />
          </div>
        </div>
      </div>

      <div className="w-full !px-[50px]">
      <div className="pt-4 pb-6 sm:py-14">
        <h2 className="text-center text-2xl font-bold text-gray-900">
          Découvrez nos catégories de prestataires
        </h2>
        <div className="mt-10">
          <CategoryCarousel
            categories={categories}
            onSelect={(cat) => navigate(`/categorie/${cat.slug}`)}
          />
        </div>
      </div>

      <div className="pb-16">
        <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          Organisez votre événement en toute simplicité
        </h2>
        <p className="mt-1 text-gray-600">
          Découvrez les meilleurs lieux et prestataires en Tunisie pour donner vie à vos envies.
          <br />
          Recherchez, comparez et contactez gratuitement les professionnels qui vous correspondent.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
          <PromoCard
            title="Lieux de réception"
            description="Découvrez des lieux d'exception pour votre mariage et vos événements. Explorez les photos, consultez les informations et contactez directement les établissements qui vous séduisent."
            linkTo="/categorie/lieux-de-mariage"
            linkLabel="Découvrir les lieux"
            imageSrc="/lieux-de-reception.webp"
          />
          <PromoCard
            title="Prestataires"
            description="Traiteurs, photographes, décorateurs, DJ et bien d'autres professionnels : trouvez les prestataires adaptés à vos envies, à votre budget et à votre région, partout en Tunisie."
            linkTo="/prestataires"
            linkLabel="Découvrir les prestataires"
            imageSrc="/prestataires.webp"
          />
        </div>
      </div>

      {popular.length > 0 && (
        <div className="pb-16">
          <h2 className="text-2xl font-bold text-gray-900">Nos prestataires à la une</h2>
          <p className="mt-1 text-gray-600">
            Découvrez des professionnels sélectionnés pour vous inspirer et donner vie à vos événements.
          </p>
          <div className="mt-4">
            <ListingCarousel
              listings={popular}
              hideContactButton
              cardWidthClass="w-[80%] sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]"
            />
          </div>
        </div>
      )}

      <CityZonesSection />

      {/* Bloc "A propos" - meme design que la maquette fournie : photo a
          gauche (grands coins arrondis, ombre douce), a droite sur-titre rose avec trait, titre bleu nuit, texte,
          3 atouts avec pastilles roses et bouton rose arrondi ; sans fond. */}
      <section className="pb-16" aria-labelledby="a-propos">
        <div className="relative py-4 lg:py-8">
          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            <div className="relative">
              <div className="relative overflow-hidden rounded-[2.5rem] shadow-[0_20px_50px_-20px_rgba(241,89,134,0.35)] ring-4 ring-white">
                <PromoImage
                  src="/about.webp"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="aspect-[1672/941] w-full"
                />
              </div>
            </div>
            <div>
              <p className="flex items-center gap-3 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.18em] !text-[#F15986] sm:gap-4 sm:text-sm sm:tracking-[0.2em]">
                À propos de Mounesba
              </p>
              <h2
                id="a-propos"
                className="mt-4 text-2xl font-bold text-[#101E39]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                La plateforme qui simplifie l&apos;organisation de vos événements
              </h2>
              <p className="mt-5 text-base leading-relaxed !text-[#21273E]">
                Mounesba est votre allié pour trouver les meilleurs lieux de réception et prestataires en
                Tunisie. Que vous organisiez un mariage, un événement professionnel ou une célébration
                spéciale, notre plateforme vous accompagne à chaque étape.
              </p>
              <ul className="mt-7 space-y-4">
                {[
                  { icon: AboutIconDiamond, text: 'Des lieux et prestataires sélectionnés avec soin' },
                  { icon: AboutIconBolt, text: 'Une recherche simple et rapide' },
                  { icon: AboutIconHeartHand, text: 'Une expérience fiable et sécurisée' },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-4 text-base text-[#21273E]">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFE4EE] text-[#F15986]">
                      <Icon className="h-5 w-5" />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
              <Link
                to="/prestataires"
                className="mt-9 inline-flex items-center gap-3 whitespace-nowrap rounded-lg bg-rose-600 px-8 py-4 text-sm font-bold text-white transition hover:bg-rose-700"
              >
                Découvrir les prestataires
                <AboutIconArrow className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}

export default Home;
