import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import AuthModal from './AuthModal';
import { createLead } from '../services/leadService';
import { getVehicleReservedPeriods } from '../services/vehicleService';
import { hasPositivePrice } from '../utils/rentalPricing';
import { formatTunisianPhone, stripPhoneSpaces } from '../utils/phone';
import DecorationPickerModal from './DecorationPickerModal';
import AvailabilityDatePicker from './AvailabilityDatePicker';
import { IconFlower, IconUsers, IconTrash, IconPlus, IconChevronDown, IconMapPin } from './icons';

const DEFAULT_ROOM = { adults: 2, children: 0, babies: 0 };

const GUEST_RANGES = ['1-50', '50-100', '100-150', '150-200', '200-300', '300-400', '400-500', '500+'];
const VEHICLE_TYPE_LABELS = { voiture: 'Voiture', bus: 'Bus', minibus: 'Minibus' };

const formatDateTime = (value) =>
  new Date(value).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });


const nowLocalDatetime = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};


const overlapsReservedPeriod = (departureDatetime, returnDatetime, reservedPeriods) => {
  if (!departureDatetime || !returnDatetime) return false;
  const departure = new Date(departureDatetime).getTime();
  const ret = new Date(returnDatetime).getTime();
  return reservedPeriods.some((period) => {
    const periodStart = new Date(period.departureDatetime).getTime();
    const periodEnd = new Date(period.returnDatetime).getTime();
    return departure < periodEnd && ret > periodStart;
  });
};

const inputClass =
  'mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500';

const initialState = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  eventDate: '',
  dateFlexible: false,
  guests: '',
  message: '',
 
  checkInDate: '',
  checkOutDate: '',
  destination: '',
  rooms: [DEFAULT_ROOM],
  // Champs specifiques a une demande de location de vehicule (prestataires
  // de categorie Transport uniquement, cf. variant==='transport') 
  departureDatetime: '',
  returnDatetime: '',
  passengers: '',
  vehicleId: '',
  withDriver: '',
  decorationId: '',
  pickupLocation: '',
  
  optionQuantities: {},
  // Champs specifiques a une commande produit (prestataires "Parfums &
  // Soins" uniquement, cf. variant==='product') 
  packageId: '',
  quantity: '',
  deliveryDate: '',
  deliveryMode: '',
  deliveryAddress: '',
  customization: '',
};

function ContactForm({
  listingId,
  initialMessage,
  // 'transport' (location de vehicule) | 'product' (commande produit,
  // "Parfums & Soins") | 'standard' (demande d'evenement classique, defaut).
 
  variant = 'standard',
  vehicles,
  products,
  initialVehicleId,
  initialDecorationId,
 
  initialPackageId,
  onClose,
 
  inline = false,
 
  hideGuests = false,

  guestsAsPersons = false,

  travelDates = false,
  
  travelDestinations = null,

  stayShowsAvailability = true,
}) {
  const hasTravelDestinations =
    (travelDestinations?.national?.length || 0) + (travelDestinations?.international?.length || 0) > 0;
  const isTransport = variant === 'transport';
  const isProduct = variant === 'product';
  const isAccommodation = variant === 'accommodation';

  const { user } = useAuth();

  const [form, setForm] = useState({
    ...initialState,
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone ? formatTunisianPhone(user.phone) : '',
    message: initialMessage || '',
    vehicleId: initialVehicleId ? String(initialVehicleId) : '',
    decorationId: initialDecorationId ? String(initialDecorationId) : '',
    packageId: initialPackageId ? String(initialPackageId) : '',
  });

  
  useEffect(() => {
    if (!inline) return;
    setForm((prev) => ({ ...prev, message: initialMessage || '' }));
  }, [inline, initialMessage]);

  useEffect(() => {
    if (variant === 'product') return;
    setForm((prev) => ({ ...prev, packageId: initialPackageId ? String(initialPackageId) : '' }));
  }, [variant, initialPackageId]);

  useEffect(() => {
    if (!inline) return;
    setForm((prev) => ({
      ...prev,
      vehicleId: initialVehicleId ? String(initialVehicleId) : '',
      decorationId: initialDecorationId ? String(initialDecorationId) : '',
      optionQuantities: {},
    }));
    
  }, [inline, initialVehicleId, initialDecorationId]);
  const [showDecorationPicker, setShowDecorationPicker] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [authMode, setAuthMode] = useState(null);
  const [reservedPeriods, setReservedPeriods] = useState([]);


  const conflictingPeriods =
    form.departureDatetime && form.returnDatetime
      ? reservedPeriods.filter(
          (period) =>
            new Date(period.returnDatetime).getTime() > Date.now() &&
            overlapsReservedPeriod(form.departureDatetime, form.returnDatetime, [period])
        )
      : [];

  const selectedVehicle = vehicles?.find((v) => String(v.id) === form.vehicleId);
  const availableDecorations = selectedVehicle?.hasDecoration ? selectedVehicle.decorations || [] : [];
  const selectedDecoration = availableDecorations.find((d) => String(d.id) === form.decorationId);
  const availableOptions = selectedVehicle?.options || [];


  useEffect(() => {
    if (!isTransport || !form.vehicleId) {
      setReservedPeriods([]);
      return;
    }
    let cancelled = false;
    getVehicleReservedPeriods(form.vehicleId)
      .then((periods) => {
        if (!cancelled) setReservedPeriods(periods);
      })
      .catch(() => {
        if (!cancelled) setReservedPeriods([]);
      });
    return () => {
      cancelled = true;
    };
  }, [isTransport, form.vehicleId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => {
      
      const nextValue = name === 'phone' ? formatTunisianPhone(value) : type === 'checkbox' ? checked : value;
      const next = { ...prev, [name]: nextValue };

      if (name === 'vehicleId') {
        next.decorationId = '';
        next.optionQuantities = {};
      }
      return next;
    });
  };

  const handleOptionQuantityChange = (optionId, quantity) => {
    setForm((prev) => {
      const nextQuantities = { ...prev.optionQuantities };
      if (quantity > 0) nextQuantities[optionId] = quantity;
      else delete nextQuantities[optionId];
      return { ...prev, optionQuantities: nextQuantities };
    });
  };


  const [roomsSpecified, setRoomsSpecified] = useState(false);
  const roomsOptional = travelDates;

  const handleRoomFieldChange = (roomIndex, field, value) => {
    setRoomsSpecified(true);
    setForm((prev) => ({
      ...prev,
      rooms: prev.rooms.map((room, i) =>
        i === roomIndex ? { ...room, [field]: Math.max(0, Number(value) || 0) } : room
      ),
    }));
  };

  const handleAddRoom = () => {
    setRoomsSpecified(true);
    setForm((prev) => ({ ...prev, rooms: [...prev.rooms, { ...DEFAULT_ROOM }] }));
  };

  const handleRemoveRoom = (roomIndex) => {
    setRoomsSpecified(true);
    setForm((prev) => ({ ...prev, rooms: prev.rooms.filter((_, i) => i !== roomIndex) }));
  };

  const clearRooms = () => {
    setForm((prev) => ({ ...prev, rooms: [{ ...DEFAULT_ROOM }] }));
    setRoomsSpecified(false);
    setShowRoomPicker(false);
  };

  const roomsSummary = roomsOptional && !roomsSpecified
    ? 'Non précisé'
    : isAccommodation || travelDates
    ? `${form.rooms.length} chambre${form.rooms.length > 1 ? 's' : ''}, ${form.rooms.reduce(
        (sum, room) => sum + Number(room.adults || 0),
        0
      )} adulte${form.rooms.reduce((sum, room) => sum + Number(room.adults || 0), 0) > 1 ? 's' : ''}`
    : '';

  const validate = () => {
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = 'Prénom requis.';
    if (!form.lastName.trim()) nextErrors.lastName = 'Nom requis.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Email invalide.';
    if (!/^\+?\d{8,15}$/.test(stripPhoneSpaces(form.phone))) nextErrors.phone = 'Téléphone invalide.';

    if (isTransport) {
      if (!form.departureDatetime) nextErrors.departureDatetime = 'Date et heure de départ requises.';
      else if (new Date(form.departureDatetime).getTime() < Date.now()) {
        nextErrors.departureDatetime = 'La date de départ est déjà passée.';
      }
      if (!form.returnDatetime) nextErrors.returnDatetime = 'Date et heure de retour requises.';
      if (
        form.departureDatetime &&
        form.returnDatetime &&
        new Date(form.returnDatetime) <= new Date(form.departureDatetime)
      ) {
        nextErrors.returnDatetime = 'La date de retour doit être postérieure à la date de départ.';
      }
      if (!form.passengers || Number(form.passengers) < 1) {
        nextErrors.passengers = 'Nombre de passagers requis.';
      }
      if (
        !nextErrors.returnDatetime &&
        overlapsReservedPeriod(form.departureDatetime, form.returnDatetime, reservedPeriods)
      ) {
        nextErrors.returnDatetime = 'Ce véhicule est déjà réservé sur cette période. Choisissez d’autres dates.';
      }
    } else if (isProduct) {
      if (!form.quantity || Number(form.quantity) < 1) {
        nextErrors.quantity = 'Quantité requise (au moins 1).';
      }
      if (!form.deliveryDate) {
        nextErrors.deliveryDate = 'Date de livraison souhaitée requise.';
      } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (new Date(form.deliveryDate) < today) {
          nextErrors.deliveryDate = 'La date de livraison ne peut pas être dans le passé.';
        }
      }
      if (!form.deliveryMode) {
        nextErrors.deliveryMode = 'Mode requis (retrait ou livraison).';
      }
      if (form.deliveryMode === 'livraison' && !form.deliveryAddress.trim()) {
        nextErrors.deliveryAddress = 'Adresse de livraison requise.';
      }
    } else if (isAccommodation) {
      if (!form.checkInDate) nextErrors.checkInDate = "Date d'arrivée requise.";
      if (!form.checkOutDate) nextErrors.checkOutDate = 'Date de départ requise.';
      if (
        form.checkInDate &&
        form.checkOutDate &&
        new Date(form.checkOutDate) <= new Date(form.checkInDate)
      ) {
        nextErrors.checkOutDate = "La date de départ doit être postérieure à la date d'arrivée.";
      }
      if (form.rooms.some((room) => Number(room.adults) < 1)) {
        nextErrors.rooms = 'Chaque chambre doit avoir au moins un adulte.';
      }
    } else {
      if (travelDates) {
        if (!form.checkInDate) nextErrors.checkInDate = "Date d'arrivée requise.";
        else if (!form.checkOutDate) nextErrors.checkOutDate = 'Date de départ requise.';
        else if (new Date(form.checkOutDate) <= new Date(form.checkInDate)) {
          nextErrors.checkOutDate = "La date de départ doit être postérieure à la date d'arrivée.";
        }
      } else if (!form.dateFlexible && !form.eventDate) {
        nextErrors.eventDate = "Date requise (ou cochez 'ma date est flexible').";
      }
      if (travelDates) {
        if (roomsSpecified && form.rooms.some((room) => Number(room.adults) < 1)) {
          nextErrors.rooms = 'Chaque chambre doit avoir au moins un adulte.';
        }
      } else if (guestsAsPersons) {
        const persons = Number(form.guests);
        if (!form.guests) nextErrors.guests = 'Nombre de personnes requis.';
        else if (!Number.isInteger(persons) || persons < 1 || persons > 999) {
          nextErrors.guests = 'Nombre de personnes invalide (1 à 999).';
        }
      } else if (!hideGuests && !form.guests) {
        nextErrors.guests = "Nombre d'invités requis.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = isTransport
        ? {
            listingId,
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
            departureDatetime: form.departureDatetime,
            returnDatetime: form.returnDatetime,
            passengers: form.passengers,
            vehicleId: form.vehicleId || undefined,
            withDriver: form.withDriver === '' ? undefined : form.withDriver === 'true',
            decorationId: form.decorationId || undefined,
            pickupLocation: form.pickupLocation || undefined,
            packageId: form.packageId || undefined,
            options:
              Object.keys(form.optionQuantities).length > 0
                ? Object.entries(form.optionQuantities).map(([vehicleOptionId, quantity]) => ({
                    vehicleOptionId: Number(vehicleOptionId),
                    quantity,
                  }))
                : undefined,
            message: form.message,
          }
        : isProduct
        ? {
            listingId,
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
            packageId: form.packageId || undefined,
            quantity: form.quantity,
            deliveryDate: form.deliveryDate,
            deliveryMode: form.deliveryMode,
            deliveryAddress: form.deliveryMode === 'livraison' ? form.deliveryAddress : undefined,
            customization: form.customization || undefined,
            message: form.message,
          }
        : isAccommodation
        ? {
            listingId,
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
            checkInDate: form.checkInDate,
            checkOutDate: form.checkOutDate,
            rooms: form.rooms.map((room) => ({
              adults: Number(room.adults) || 1,
              children: Number(room.children) || 0,
              babies: Number(room.babies) || 0,
            })),
            guests: form.guests || undefined,
            packageId: form.packageId || undefined,
            message: form.message,
          }
        : travelDates
        ? {
            listingId,
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
            checkInDate: form.checkInDate,
            checkOutDate: form.checkOutDate,
            destination: form.destination.trim() || undefined,
            rooms: roomsSpecified
              ? form.rooms.map((room) => ({
                  adults: Number(room.adults) || 1,
                  children: Number(room.children) || 0,
                  babies: Number(room.babies) || 0,
                }))
              : undefined,
            packageId: form.packageId || undefined,
            message: form.message,
          }
        : { ...form, listingId };

      
      payload.phone = stripPhoneSpaces(form.phone);

      await createLead(payload);
      setSuccess(true);
      
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          'Une erreur est survenue. Vos informations ont été conservées, veuillez réessayer.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForInline = () => {
    setForm({
      ...initialState,
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone ? formatTunisianPhone(user.phone) : '',
      message: initialMessage || '',
      vehicleId: initialVehicleId ? String(initialVehicleId) : '',
      decorationId: initialDecorationId ? String(initialDecorationId) : '',
      packageId: variant !== 'product' && initialPackageId ? String(initialPackageId) : '',
    });
    setRoomsSpecified(false);
    setErrors({});
    setSubmitError('');
    setSuccess(false);
  };

  
  const roomPicker = (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700">
        Chambre et occupation
        {roomsOptional && <span className="font-normal text-gray-500"> (optionnel)</span>}
      </label>
      <button
        type="button"
        onClick={() => setShowRoomPicker((v) => !v)}
        className={`${inputClass} flex items-center justify-between gap-2 text-left`}
      >
        <span
          className={`flex items-center gap-2 ${roomsOptional && !roomsSpecified ? 'text-gray-500' : 'text-gray-900'}`}
        >
          <IconUsers className="h-4 w-4 text-gray-500" />
          {roomsSummary}
        </span>
        <IconChevronDown
          className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${
            showRoomPicker ? 'rotate-180' : ''
          }`}
        />
      </button>
      {errors.rooms && <p className="mt-1 text-xs text-red-600">{errors.rooms}</p>}

      {showRoomPicker && (
        <div className="absolute left-1/2 z-20 mt-1 w-72 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">
              Sélection des chambres et des passagers
            </p>
            <button
              type="button"
              onClick={() => setShowRoomPicker(false)}
              className="text-gray-500 hover:text-gray-600"
              aria-label="Fermer"
            >
              ✕
            </button>
          </div>

          <div className="mt-3 space-y-4">
            {form.rooms.map((room, index) => (
              <div key={index} className="border-t border-gray-100 pt-3 first:border-t-0 first:pt-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-rose-600">Chambre {index + 1}</p>
                  {form.rooms.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRoom(index)}
                      className="text-red-500 hover:text-red-700"
                      aria-label={`Supprimer la chambre ${index + 1}`}
                    >
                      <IconTrash className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {/* Libelle + precision d'age toujours sur 2 lignes fixes, */}
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {[
                    { field: 'adults', label: 'Adultes', hint: '12 ans et +', min: 1 },
                    { field: 'children', label: 'Enfants', hint: '2-11 ans', min: 0 },
                    { field: 'babies', label: 'Lit(s) bébé', hint: '- de 2 ans', min: 0 },
                  ].map(({ field, label, hint, min }) => (
                    <div key={field} className="min-w-0">
                      <label className="block truncate text-xs font-medium text-gray-700">{label}</label>
                      <span className="block truncate text-[11px] text-gray-500">{hint}</span>
                      <input
                        type="number"
                        min={min}
                        value={room[field]}
                        onChange={(e) => handleRoomFieldChange(index, field, e.target.value)}
                        className={`${inputClass} mt-1 px-2 text-center`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={handleAddRoom}
              className="flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:underline"
            >
              <IconPlus className="h-4 w-4" />
              Ajouter une chambre
            </button>
            <div className="flex items-center gap-3">
              {roomsOptional && roomsSpecified && (
                <button
                  type="button"
                  onClick={clearRooms}
                  className="text-sm font-semibold text-gray-500 hover:text-gray-700 hover:underline"
                >
                  Retirer
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setRoomsSpecified(true);
                  setShowRoomPicker(false);
                }}
                className="rounded-lg bg-[#306391] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#264E73]"
              >
                Valider
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const content = (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">
          {success
            ? 'Demande envoyée'
            : isTransport
            ? 'Demande de location'
            : isProduct
            ? 'Commande de produits'
            : isAccommodation
            ? 'Demande de réservation'
            : inline
            ? 'Demander un devis'
            : 'Contacter le prestataire'}
        </h2>
        {!inline && (
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-600"
            aria-label="Fermer"
          >
            ✕
          </button>
        )}
      </div>

      {success ? (
        <div className="mt-6 text-center">
          <p className="text-gray-700">
            Votre demande a bien été transmise. Le prestataire va vous recontacter directement.
            Un accusé de réception vous a été envoyé par email.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            Cette mise en relation est gratuite : aucun paiement n'est traité par la plateforme.
          </p>
          {/* Visiteur sans compte : invitation (facultative) a creer un compte
              client, pre-rempli avec les coordonnees de la demande. A la
              verification de l'email (ou a la connexion d'un compte existant),
              la demande est rattachee au compte (authController.attachGuestLeads). */}
          {!user && (
            <div className="mt-5 rounded-xl border border-rose-100 bg-rose-50 p-4 text-left">
              <p className="font-semibold text-gray-900">Suivez votre demande depuis votre espace</p>
              <p className="mt-1 text-sm text-gray-600">
                Créez gratuitement votre compte client avec l&apos;adresse {form.email} :
                vous y retrouverez cette demande, vos réservations et vos favoris, et pourrez laisser un avis
                après votre événement.
              </p>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className="mt-3 block w-full rounded-lg bg-rose-600 px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-rose-700"
              >
                Créer mon compte
              </button>
              <p className="mt-2 text-center text-xs text-gray-500">
                Déjà inscrit ?{' '}
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="font-semibold text-rose-600 hover:underline"
                >
                  Se connecter
                </button>
              </p>
            </div>
          )}
          {/* Popup connexion / inscription (pre-remplie avec les coordonnees
              de la demande) : le client reste sur la fiche. */}
          {authMode && (
            <AuthModal
              initialMode={authMode}
              prefill={{
                firstName: form.firstName,
                lastName: form.lastName,
                email: form.email,
                phone: stripPhoneSpaces(form.phone),
              }}
              onClose={() => setAuthMode(null)}
              onLoggedIn={() => setAuthMode(null)}
            />
          )}
          <button
            type="button"
            onClick={inline ? resetForInline : onClose}
            className="mt-6 rounded-lg bg-rose-600 px-5 py-2 text-sm font-bold text-white hover:bg-rose-700"
          >
            {inline ? 'Envoyer une nouvelle demande' : 'Fermer'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Prénom *</label>
                <input required name="firstName" value={form.firstName} onChange={handleChange} className={inputClass} />
                {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Nom *</label>
                <input required name="lastName" value={form.lastName} onChange={handleChange} className={inputClass} />
                {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Email *</label>
              <input required type="email" name="email" value={form.email} onChange={handleChange} className={inputClass} />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Téléphone (+216) *</label>
              <input required
                type="tel"
                pattern="[+]216 [0-9]{2} [0-9]{3} [0-9]{3}"
                inputMode="tel"
                autoComplete="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+216 20 123 456"
                className={inputClass}
              />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>

            {isTransport ? (
              <>
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Départ *</label>
                    <input required
                      type="datetime-local"
                      name="departureDatetime"
                      min={nowLocalDatetime()}
                      value={form.departureDatetime}
                      onChange={handleChange}
                      className={inputClass}
                    />
                    {errors.departureDatetime && (
                      <p className="mt-1 text-xs text-red-600">{errors.departureDatetime}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Retour *</label>
                    <input required
                      type="datetime-local"
                      name="returnDatetime"
                      min={form.departureDatetime || nowLocalDatetime()}
                      value={form.returnDatetime}
                      onChange={handleChange}
                      className={inputClass}
                    />
                    {errors.returnDatetime && (
                      <p className="mt-1 text-xs text-red-600">{errors.returnDatetime}</p>
                    )}
                  </div>
                </div>

                {conflictingPeriods.length > 0 && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    <p className="font-semibold">Ce véhicule n&apos;est pas disponible sur les dates choisies :</p>
                    <ul className="mt-1 space-y-0.5">
                      {conflictingPeriods.map((period, index) => (
                        <li key={index}>
                          Déjà réservé du {formatDateTime(period.departureDatetime)} au{' '}
                          {formatDateTime(period.returnDatetime)}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-1">Choisissez d&apos;autres dates ou un autre véhicule.</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700">Nombre de passagers *</label>
                  <input required
                    type="number"
                    min="1"
                    name="passengers"
                    value={form.passengers}
                    onChange={handleChange}
                    className={inputClass}
                  />
                  {errors.passengers && <p className="mt-1 text-xs text-red-600">{errors.passengers}</p>}
                </div>

                {vehicles?.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Véhicule souhaité</label>
                    <select name="vehicleId" value={form.vehicleId} onChange={handleChange} className={inputClass}>
                      <option value="">Peu importe / à discuter</option>
                      {vehicles.map((v) => {
                        const priceParts = [];
                        if (hasPositivePrice(v.pricePerDay)) priceParts.push(`${v.pricePerDay} DT/j`);
                        if (hasPositivePrice(v.pricePerHour)) priceParts.push(`${v.pricePerHour} DT/h`);
                        return (
                          <option key={v.id} value={v.id}>
                            {[v.brand, v.model].filter(Boolean).join(' ') || VEHICLE_TYPE_LABELS[v.type]} (
                            {VEHICLE_TYPE_LABELS[v.type]}
                            {priceParts.length > 0 ? ` · ${priceParts.join(' · ')}` : ''})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Chauffeur</label>
                    <select name="withDriver" value={form.withDriver} onChange={handleChange} className={inputClass}>
                      <option value="">Sélectionner...</option>
                      <option value="true">Avec chauffeur</option>
                      <option value="false">Sans chauffeur</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Lieu de prise en charge</label>
                    <input
                      name="pickupLocation"
                      value={form.pickupLocation}
                      onChange={handleChange}
                      placeholder="ex : Aéroport Tunis-Carthage"
                      className={inputClass}
                    />
                  </div>
                </div>

                {availableDecorations.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Décoration</label>
                    <button
                      type="button"
                      onClick={() => setShowDecorationPicker(true)}
                      className={`${inputClass} flex items-center justify-between gap-2 text-left`}
                    >
                      <span className="flex items-center gap-2">
                        <IconFlower className="h-4 w-4 text-rose-600" />
                        {selectedDecoration ? selectedDecoration.name : 'Aucune décoration sélectionnée'}
                        {selectedDecoration && hasPositivePrice(selectedDecoration.price)
                          ? ` (${selectedDecoration.price} DT)`
                          : ''}
                      </span>
                      <span className="text-xs font-semibold text-rose-600">
                        {selectedDecoration ? 'Modifier' : 'Choisir'}
                      </span>
                    </button>
                  </div>
                )}

                {availableOptions.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Options supplémentaires</label>
                    <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {availableOptions.map((option) => {
                        const quantity = form.optionQuantities[option.id] || 0;
                        const priceLabel = `${option.price} DT${option.pricingType === 'flat' ? '' : ' / Jour'}`;

                        if (option.maxQuantity <= 1) {
                          return (
                            <label
                              key={option.id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                            >
                              <span className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={quantity > 0}
                                  onChange={(e) => handleOptionQuantityChange(option.id, e.target.checked ? 1 : 0)}
                                  className="h-4 w-4 rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                                />
                                {option.name}
                              </span>
                              <span className="text-xs text-gray-500">{priceLabel}</span>
                            </label>
                          );
                        }

                        return (
                          <div
                            key={option.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                          >
                            <div>
                              <p>{option.name}</p>
                              <p className="text-xs text-gray-500">{priceLabel}</p>
                            </div>
                            <select
                              value={quantity}
                              onChange={(e) => handleOptionQuantityChange(option.id, Number(e.target.value))}
                              className="rounded-lg border border-gray-300 px-2 py-1 text-sm focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
                            >
                              {Array.from({ length: option.maxQuantity + 1 }, (_, n) => n).map((n) => (
                                <option key={n} value={n}>
                                  {n}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : isProduct ? (
              <>
                {products?.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Produit souhaité</label>
                    <select name="packageId" value={form.packageId} onChange={handleChange} className={inputClass}>
                      <option value="">Autre / à définir</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                          {hasPositivePrice(p.price) ? ` (${p.price} DT)` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Quantité *</label>
                    <input required
                      type="number"
                      min="1"
                      name="quantity"
                      value={form.quantity}
                      onChange={handleChange}
                      className={inputClass}
                    />
                    {errors.quantity && <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Livraison souhaitée *</label>
                    <input required
                      type="date"
                      name="deliveryDate"
                      value={form.deliveryDate}
                      onChange={handleChange}
                      className={inputClass}
                    />
                    {errors.deliveryDate && <p className="mt-1 text-xs text-red-600">{errors.deliveryDate}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Mode *</label>
                  <select required name="deliveryMode" value={form.deliveryMode} onChange={handleChange} className={inputClass}>
                    <option value="">Sélectionner...</option>
                    <option value="retrait">Retrait</option>
                    <option value="livraison">Livraison</option>
                  </select>
                  {errors.deliveryMode && <p className="mt-1 text-xs text-red-600">{errors.deliveryMode}</p>}
                </div>

                {form.deliveryMode === 'livraison' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Adresse de livraison *</label>
                    <input required
                      name="deliveryAddress"
                      value={form.deliveryAddress}
                      onChange={handleChange}
                      placeholder="ex : 12 rue de la Liberté, Sfax"
                      className={inputClass}
                    />
                    {errors.deliveryAddress && (
                      <p className="mt-1 text-xs text-red-600">{errors.deliveryAddress}</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700">Personnalisation</label>
                  <textarea
                    name="customization"
                    value={form.customization}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Couleurs, étiquette, nom des mariés..."
                    className={inputClass}
                  />
                </div>
              </>
            ) : isAccommodation ? (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <AvailabilityDatePicker
                    listingId={listingId}
                    showAvailability={stayShowsAvailability}
                    label="Arrivée *"
                    value={form.checkInDate}
                    onChange={(dateStr) =>
                      setForm((prev) => ({
                        ...prev,
                        checkInDate: dateStr,
                        // Un Depart deja choisi avant/egal a la nouvelle Arrivee
                        // n'a plus de sens : on l'efface pour forcer un nouveau choix.
                        checkOutDate:
                          prev.checkOutDate && prev.checkOutDate > dateStr ? prev.checkOutDate : '',
                      }))
                    }
                  />
                  <AvailabilityDatePicker
                    listingId={listingId}
                    showAvailability={stayShowsAvailability}
                    label="Départ *"
                    align="right"
                    value={form.checkOutDate}
                    minDate={form.checkInDate || undefined}
                    onChange={(dateStr) => setForm((prev) => ({ ...prev, checkOutDate: dateStr }))}
                  />
                </div>
                {(errors.checkInDate || errors.checkOutDate) && (
                  <p className="text-xs text-red-600">{errors.checkInDate || errors.checkOutDate}</p>
                )}

                {roomPicker}

                {/* Invites de l'evenement (mariage, fete...) : distinct des
                    personnes hebergees dans les chambres, et facultatif ici
                    contrairement au formulaire standard. */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nombre d&apos;invités <span className="font-normal text-gray-500">(optionnel)</span>
                  </label>
                  <select name="guests" value={form.guests} onChange={handleChange} className={inputClass}>
                    <option value="">Sélectionner...</option>
                    {GUEST_RANGES.map((range) => (
                      <option key={range} value={range}>
                        {range}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                {travelDates ? (
                  // Voyages et Lune de miel : Destination, Arrivee / Depart (meme
                  // selecteur que les maisons d'hote) puis chambres et occupation.
                  <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Destination</label>
                    <div className="relative">
                      <IconMapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                      {hasTravelDestinations ? (
                        // Destinations proposees par le prestataire (onglet
                        // "Destinations" de son espace).
                        <select
                          name="destination"
                          value={form.destination}
                          onChange={handleChange}
                          className={`${inputClass} pl-9 ${form.destination ? '' : 'text-gray-500'}`}
                        >
                          <option value="">Où allez-vous ?</option>
                          {[
                            ['Destinations nationales', travelDestinations.national],
                            ['Destinations internationales', travelDestinations.international],
                          ]
                            .filter(([, names]) => names?.length > 0)
                            .map(([label, names]) => (
                              <optgroup key={label} label={label}>
                                {names.map((name) => (
                                  <option key={name} value={name} className="text-gray-900">
                                    {name}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                        </select>
                      ) : (
                        <input
                          name="destination"
                          value={form.destination}
                          onChange={handleChange}
                          maxLength={160}
                          placeholder="Où allez-vous ?"
                          className={`${inputClass} pl-9`}
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <AvailabilityDatePicker
                        listingId={listingId}
                        showAvailability={false}
                        label="Arrivée *"
                        value={form.checkInDate}
                        onChange={(dateStr) =>
                          setForm((prev) => ({
                            ...prev,
                            checkInDate: dateStr,
                            checkOutDate:
                              prev.checkOutDate && prev.checkOutDate > dateStr ? prev.checkOutDate : '',
                          }))
                        }
                      />
                      <AvailabilityDatePicker
                        listingId={listingId}
                        showAvailability={false}
                        label="Départ *"
                        align="right"
                        value={form.checkOutDate}
                        minDate={form.checkInDate || undefined}
                        onChange={(dateStr) => setForm((prev) => ({ ...prev, checkOutDate: dateStr }))}
                      />
                    </div>
                    {(errors.checkInDate || errors.checkOutDate) && (
                      <p className="mt-1 text-xs text-red-600">{errors.checkInDate || errors.checkOutDate}</p>
                    )}
                  </div>
                  {roomPicker}
                  </>
                ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date de l&apos;événement</label>
                  <input
                    type="date"
                    name="eventDate"
                    value={form.eventDate}
                    onChange={handleChange}
                    disabled={form.dateFlexible}
                    className={`${inputClass} disabled:bg-gray-100`}
                  />
                  {errors.eventDate && <p className="mt-1 text-xs text-red-600">{errors.eventDate}</p>}
                  <label className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                    <input
                      type="checkbox"
                      name="dateFlexible"
                      checked={form.dateFlexible}
                      onChange={handleChange}
                    />
                    Ma date est flexible
                  </label>
                </div>
                )}

                {guestsAsPersons ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nombre de personnes *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="999"
                      step="1"
                      inputMode="numeric"
                      name="guests"
                      value={form.guests}
                      onChange={handleChange}
                      placeholder="ex : 2"
                      className={inputClass}
                    />
                    {errors.guests && <p className="mt-1 text-xs text-red-600">{errors.guests}</p>}
                  </div>
                ) : !hideGuests && !travelDates && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Nombre d&apos;invités *
                    </label>
                    <select required name="guests" value={form.guests} onChange={handleChange} className={inputClass}>
                      <option value="">Sélectionner...</option>
                      {GUEST_RANGES.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                    {errors.guests && <p className="mt-1 text-xs text-red-600">{errors.guests}</p>}
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700">Message</label>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={3}
                className={inputClass}
              />
            </div>

            {submitError && <p className="text-sm text-red-600">{submitError}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-rose-600 py-2 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
            >
              {submitting ? 'Envoi...' : 'Envoyer la demande'}
            </button>
          </form>
        )}
    </>
  );

  const decorationPicker = showDecorationPicker && (
    <DecorationPickerModal
      decorations={availableDecorations}
      selectedId={selectedDecoration?.id ?? null}
      vehicleLabel={`${selectedVehicle?.brand || ''} ${selectedVehicle?.model || ''}`.trim()}
      onClose={() => setShowDecorationPicker(false)}
      onConfirm={(decorationId) => {
        setForm((prev) => ({ ...prev, decorationId: decorationId ? String(decorationId) : '' }));
        setShowDecorationPicker(false);
      }}
    />
  );

  if (inline) {
    return (
      <div>
        {content}
        {decorationPicker}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-4 py-6">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        {content}
      </div>
      {decorationPicker}
    </div>
  );
}

export default ContactForm;
