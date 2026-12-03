import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconInstagram, IconFacebook, IconTikTok } from './icons';
import { getCategories } from '../services/listingService';
import { PLATFORM_EMAIL, PLATFORM_PHONE, PLATFORM_PHONE_DISPLAY } from '../utils/platformContact';


function FooterSection({ title, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="py-4 lg:py-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left lg:pointer-events-none lg:cursor-default"
      >
        <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        <span className="text-lg leading-none text-gray-500 lg:hidden">{open ? '−' : '+'}</span>
      </button>
      <div className={`${open ? 'mt-4 block' : 'hidden'} lg:mt-4 lg:block`}>{children}</div>
    </div>
  );
}


function Footer() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data.slice(0, 4)))
      .catch(() => setCategories([]));
  }, []);

  return (
    <footer className="bg-[#EFEFEF]">
      <div className="w-full !px-[50px] py-12">
        <div className="flex flex-col lg:grid lg:grid-cols-5 lg:gap-8">
          <FooterSection title="Informations">
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-gray-600 hover:text-rose-600">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/prestataires" className="text-gray-600 hover:text-rose-600">
                  Prestataires
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-600 hover:text-rose-600">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/centre-aide" className="text-gray-600 hover:text-rose-600">
                  Centre d&apos;aide
                </Link>
              </li>
            </ul>
          </FooterSection>

          <FooterSection title="Catégories">
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/categorie/${cat.slug}`} className="text-gray-600 hover:text-rose-600">
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/search" className="font-medium text-gray-900 hover:text-rose-600">
                  Toutes les catégories →
                </Link>
              </li>
            </ul>
          </FooterSection>

          <FooterSection title="Espace prestataire">
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="text-gray-600 hover:text-rose-600">
                  Connexion prestataire
                </Link>
              </li>
              <li>
                <Link to="/prestataires" className="text-gray-600 hover:text-rose-600">
                  Devenir prestataire
                </Link>
              </li>
            </ul>
          </FooterSection>

          <FooterSection title="Mon compte">
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="text-gray-600 hover:text-rose-600">
                  Connexion
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-gray-600 hover:text-rose-600">
                  Inscription
                </Link>
              </li>
              <li>
                <Link to="/client/dashboard" className="text-gray-600 hover:text-rose-600">
                  Mes réservations
                </Link>
              </li>
            </ul>
          </FooterSection>

          <FooterSection title="Réseaux sociaux">
            {/* Instagram, Facebook et TikTok ont tous de vrais comptes Mounesba. */}
            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/mounesbaevent/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mounesba sur Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:bg-rose-100 hover:text-rose-600"
              >
                <IconInstagram className="h-4 w-4" />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61594699323909"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mounesba sur Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:bg-rose-100 hover:text-rose-600"
              >
                <IconFacebook className="h-4 w-4" />
              </a>
              <a
                href="https://www.tiktok.com/@mounesba.tn"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mounesba sur TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:bg-rose-100 hover:text-rose-600"
              >
                <IconTikTok className="h-4 w-4" />
              </a>
            </div>
            {/* Coordonnees Mounesba (utils/platformContact.js). */}
            <ul className="mt-4 space-y-1.5 text-sm text-gray-600">
              <li>
                <a href={`tel:${PLATFORM_PHONE}`} className="hover:text-rose-600" dir="ltr">
                  {PLATFORM_PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a href={`mailto:${PLATFORM_EMAIL}`} className="hover:text-rose-600">
                  {PLATFORM_EMAIL}
                </a>
              </li>
            </ul>
          </FooterSection>
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 pt-6 text-center text-sm text-gray-600 sm:flex-row sm:justify-between sm:text-left">
          <p>© {new Date().getFullYear()} Mounesba. Tous droits réservés.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link to="/politique-de-confidentialite" className="hover:text-rose-600">
              Politique de confidentialité
            </Link>
            <Link to="/politique-de-cookies" className="hover:text-rose-600">
              Politique de cookies
            </Link>
            <Link to="/centre-legal" className="hover:text-rose-600">
              Centre légal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
