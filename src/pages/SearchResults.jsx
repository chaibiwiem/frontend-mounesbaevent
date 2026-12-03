import { useSearchParams } from 'react-router-dom';
import CategoryResultsPanel from '../components/CategoryResultsPanel';
import useDocumentMeta from '../hooks/useDocumentMeta';

function SearchResults() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const city = searchParams.get('city') || '';
  const about = [q && `« ${q} »`, city && `à ${city}`].filter(Boolean).join(' ');

 
  useDocumentMeta(
    about ? `Prestataires ${about} | Mounesba` : 'Rechercher un prestataire en Tunisie | Mounesba',
    'Recherchez parmi les prestataires de mariage et d’événements en Tunisie par ville, catégorie, prix et avis, puis demandez un devis gratuit.',
    { noindex: true }
  );

  return (
    <div>
      <CategoryResultsPanel showHeader />
    </div>
  );
}

export default SearchResults;
