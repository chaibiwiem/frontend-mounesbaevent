import { GUEST_RANGES } from '../../utils/stay';

// Champ "invites" d'une reservation (hors sejour), aligne sur le formulaire
// de devis de la categorie (utils/guests.js) : tranche d'invites, ou nombre
// de personnes saisi (Spa et Hammams). Facultatif cote prestataire. Les
// categories sans invites n'affichent pas ce composant.
function BookingGuestsField({ value, onChange, personsMode = false, labelClass, inputClass }) {
  if (personsMode) {
    return (
      <div>
        <label className={labelClass}>
          Nombre de personnes <span className="font-normal text-gray-500">(optionnel)</span>
        </label>
        <input
          type="number"
          min="1"
          max="999"
          step="1"
          inputMode="numeric"
          name="guests"
          value={value}
          onChange={onChange}
          placeholder="ex : 2"
          className={inputClass}
        />
      </div>
    );
  }

  return (
    <div>
      <label className={labelClass}>
        Nombre d&apos;invités <span className="font-normal text-gray-500">(optionnel)</span>
      </label>
      <select name="guests" value={value} onChange={onChange} className={inputClass}>
        <option value="">Sélectionner...</option>
        {/* Valeur deja enregistree hors des tranches (ex. ancienne saisie). */}
        {value && !GUEST_RANGES.includes(value) && <option value={value}>{value}</option>}
        {GUEST_RANGES.map((range) => (
          <option key={range} value={range}>
            {range}
          </option>
        ))}
      </select>
    </div>
  );
}

export default BookingGuestsField;
