import { Link } from 'react-router-dom';
import useDocumentMeta from '../hooks/useDocumentMeta';


function NotFound() {
  useDocumentMeta('Page introuvable | Mounesba', "Cette page n'existe pas ou n'est plus disponible sur Mounesba.", {
    noindex: true,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">Page introuvable</h1>
      <p className="mt-3 text-gray-600">Cette page n&apos;existe pas ou n&apos;est plus disponible.</p>
      <div className="mt-6 flex justify-center gap-6">
        <Link to="/" className="text-rose-600 hover:underline">
          Retour à l&apos;accueil
        </Link>
        <Link to="/prestataires" className="text-rose-600 hover:underline">
          Voir les prestataires
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
