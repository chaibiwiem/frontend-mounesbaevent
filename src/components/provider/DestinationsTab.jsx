import { useEffect, useState } from 'react';
import { getMyListing, getCities, updateMyDestinations } from '../../services/listingService';
import { IconPlus, IconMapPin, IconGlobe } from '../icons';

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500';

const MAX_PER_GROUP = 50;

const GROUPS = [
  {
    key: 'national',
    title: 'Destinations nationales',
    hint: 'Régions et villes de Tunisie que vous proposez (ex. Djerba, Tozeur, Hammamet).',
    placeholder: 'Ajouter une destination en Tunisie',
    icon: IconMapPin,
  },
  {
    key: 'international',
    title: 'Destinations internationales',
    hint: "Pays et villes à l'étranger (ex. Istanbul, Paris, Maldives).",
    placeholder: "Ajouter une destination à l'étranger",
    icon: IconGlobe,
  },
];

const normalize = (value) => value.replace(/\s+/g, ' ').trim();

// Onglet "Destinations" (prestataires Voyages et Lune de miel) : les deux
// listes alimentent le choix "Où allez-vous ?" du formulaire de devis de la
// fiche. Sans destination, le client saisit librement sa destination.
function DestinationsTab() {
  const [destinations, setDestinations] = useState({ national: [], international: [] });
  const [drafts, setDrafts] = useState({ national: '', international: '' });
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getMyListing()
      .then((listing) =>
        setDestinations({
          national: listing.travelDestinations?.national || [],
          international: listing.travelDestinations?.international || [],
        })
      )
      .catch(() => setError('Impossible de charger vos destinations.'))
      .finally(() => setLoading(false));
    // Villes / regions gerees par l'admin : suggestions rapides (nationales).
    getCities()
      .then((data) => setCities(data.map((c) => c.name)))
      .catch(() => setCities([]));
  }, []);

  const has = (group, name) => destinations[group].some((d) => d.toLowerCase() === name.toLowerCase());

  const add = (group, rawName) => {
    const name = normalize(rawName);
    setError('');
    setMessage('');
    if (!name) return;
    if (/[<>]/.test(name)) {
      setError('Les caractères < et > ne sont pas autorisés.');
      return;
    }
    if (name.length > 80) {
      setError('80 caractères maximum par destination.');
      return;
    }
    if (has(group, name)) {
      setError(`« ${name} » est déjà dans la liste.`);
      return;
    }
    if (destinations[group].length >= MAX_PER_GROUP) {
      setError(`${MAX_PER_GROUP} destinations maximum par liste.`);
      return;
    }
    setDestinations((prev) => ({ ...prev, [group]: [...prev[group], name] }));
    setDrafts((prev) => ({ ...prev, [group]: '' }));
    setDirty(true);
  };

  const remove = (group, name) => {
    setDestinations((prev) => ({ ...prev, [group]: prev[group].filter((d) => d !== name) }));
    setMessage('');
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const data = await updateMyDestinations(destinations);
      setDestinations(data.travelDestinations);
      setDirty(false);
      setMessage('Destinations enregistrées. Elles sont proposées dans le formulaire de devis de votre fiche.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          "Impossible d'enregistrer vos destinations."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-gray-500">Chargement...</p>;

  const citySuggestions = cities.filter((city) => !has('national', city));

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900">Destinations</h2>
      <p className="mt-1 text-sm text-gray-500">
        Les destinations que vous proposez apparaissent dans la liste « Où allez-vous ? » du formulaire de devis de
        votre fiche.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {GROUPS.map(({ key, title, hint, placeholder, icon: Icon }) => (
          <div key={key} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-semibold text-gray-900">
                <Icon className="h-5 w-5 text-rose-500" />
                {title}
              </h3>
              <span className="text-xs text-gray-500">
                {destinations[key].length} / {MAX_PER_GROUP}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">{hint}</p>

            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                add(key, drafts[key]);
              }}
            >
              <input
                value={drafts[key]}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [key]: e.target.value }))}
                maxLength={80}
                placeholder={placeholder}
                aria-label={placeholder}
                className={inputClass}
              />
              <button
                type="submit"
                className="flex shrink-0 items-center gap-1 rounded-lg bg-rose-600 px-3 py-2 text-sm font-bold text-white hover:bg-rose-700"
              >
                <IconPlus className="h-4 w-4" />
                Ajouter
              </button>
            </form>

            {destinations[key].length === 0 ? (
              <p className="mt-4 text-sm text-gray-500">Aucune destination pour le moment.</p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {destinations[key].map((name) => (
                  <span
                    key={name}
                    className="flex items-center gap-1.5 rounded-full bg-rose-50 py-1 pl-3 pr-1.5 text-sm font-medium text-rose-700"
                  >
                    {name}
                    <button
                      type="button"
                      onClick={() => remove(key, name)}
                      aria-label={`Retirer ${name}`}
                      className="flex h-5 w-5 items-center justify-center rounded-full text-rose-400 hover:bg-rose-100 hover:text-rose-700"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}

            {key === 'national' && citySuggestions.length > 0 && (
              <div className="mt-4 border-t border-gray-100 pt-3">
                <p className="text-xs font-medium text-gray-500">Ajout rapide :</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {citySuggestions.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => add('national', city)}
                      className="rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-600 hover:border-rose-300 hover:text-rose-600"
                    >
                      + {city}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {message && <p className="mt-4 text-sm text-green-700">{message}</p>}

      <button
        type="button"
        onClick={save}
        disabled={saving || !dirty}
        className="mt-6 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50"
      >
        {saving ? 'Enregistrement...' : 'Enregistrer les destinations'}
      </button>
    </div>
  );
}

export default DestinationsTab;
