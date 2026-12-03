import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyLeads } from '../../services/leadService';
import { getListingUrl } from '../../utils/listingUrl';
import { formatDateOnly, formatStay, formatRoomsSummary } from '../../utils/stay';
import { IconMapPin } from '../icons';
import { sizedImage, sizedSrcSet } from '../../utils/imageUrl';


const STATUS = {
  new: { label: 'En attente de réponse', className: 'bg-amber-100 text-amber-700' },
  late: { label: 'En attente de réponse', className: 'bg-amber-100 text-amber-700' },
  answered: { label: 'Le prestataire vous a répondu', className: 'bg-blue-100 text-blue-700' },
  converted: { label: 'Réservation confirmée', className: 'bg-green-100 text-green-700' },
  lost: { label: 'Non aboutie', className: 'bg-gray-100 text-gray-500' },
};

const formatSentAt = (value) =>
  value ? new Date(value).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';


function leadDetails(lead) {
  const details = [];
  if (lead.destination) details.push(`Destination : ${lead.destination}`);
  if (lead.checkInDate) details.push(formatStay(lead.checkInDate, lead.checkOutDate));
  else if (lead.departureDatetime) {
    details.push(
      `Du ${new Date(lead.departureDatetime).toLocaleString('fr-FR')} au ${new Date(lead.returnDatetime).toLocaleString('fr-FR')}`
    );
  } else if (lead.deliveryDate) details.push(`Livraison souhaitée le ${formatDateOnly(lead.deliveryDate)}`);
  else if (lead.eventDate) details.push(`Événement le ${formatDateOnly(lead.eventDate)}`);
  else if (lead.dateFlexible) details.push('Date flexible');

  if (Array.isArray(lead.rooms) && lead.rooms.length > 0) details.push(formatRoomsSummary(lead.rooms));
  if (lead.guests) details.push(/^\d+$/.test(String(lead.guests)) ? `${lead.guests} personne(s)` : `${lead.guests} invités`);
  if (lead.vehicle) details.push([lead.vehicle.brand, lead.vehicle.model].filter(Boolean).join(' '));
  if (lead.quantity) details.push(`Quantité : ${lead.quantity}`);
  if (lead.package) details.push(`Pack : ${lead.package.name}`);
  return details.filter(Boolean);
}

// Onglet "Mes demandes" de l'espace client : demandes de devis / location /
// reservation envoyees (connecte, ou sans compte puis rattachees au compte a
// la verification de l'email ou a la connexion - authController).
function ClientLeadsTab() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyLeads()
      .then(setLeads)
      .catch((err) => setError(err.response?.data?.message || 'Impossible de charger vos demandes.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-gray-500">Chargement...</p>;
  if (error) return <p className="text-sm text-red-600">{error}</p>;

  if (leads.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-100">
        <p className="font-semibold text-gray-900">Aucune demande pour le moment</p>
        <p className="mt-1 text-sm text-gray-500">
          Envoyez une demande de devis depuis la fiche d&apos;un prestataire : elle apparaîtra ici.
        </p>
        <Link
          to="/prestataires"
          className="mt-5 inline-block rounded-lg bg-rose-600 px-5 py-2 text-sm font-bold text-white hover:bg-rose-700"
        >
          Découvrir les prestataires
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {leads.map((lead) => {
        const status = STATUS[lead.status] || STATUS.new;
        const image = lead.listing?.images?.[0]?.url;
        const details = leadDetails(lead);
        return (
          <div key={lead.id} className="flex gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-rose-50">
              {image ? (
                <img src={sizedImage(image, 160)} srcSet={sizedSrcSet(image, 160)} alt="" loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xl font-bold text-rose-500">
                  {lead.listing?.title?.charAt(0) || '?'}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                {lead.listing ? (
                  <Link
                    to={getListingUrl(lead.listing)}
                    className="font-semibold text-gray-900 hover:text-rose-600 hover:underline"
                  >
                    {lead.listing.title}
                  </Link>
                ) : (
                  <span className="font-semibold text-gray-900">Prestataire</span>
                )}
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}>
                  {status.label}
                </span>
              </div>
              {lead.listing?.city && (
                <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                  <IconMapPin className="h-3.5 w-3.5" />
                  {lead.listing.city}
                </p>
              )}
              {details.length > 0 && <p className="mt-2 text-sm text-gray-700">{details.join(' · ')}</p>}
              {lead.message && (
                <p className="mt-1 line-clamp-2 text-sm italic text-gray-500" title={lead.message}>
                  « {lead.message} »
                </p>
              )}
              <p className="mt-2 text-xs text-gray-500">Envoyée le {formatSentAt(lead.createdAt)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ClientLeadsTab;
