import { ArrowRight, CalendarDays, ChevronDown } from 'lucide-react';
import { useBooking } from '../context/BookingContext.jsx';
import { SubmitButton } from './Layout.jsx';

const GUEST_OPTIONS = [1, 2, 3, 4];

export function BookingSearch({ onSearched }) {
  const { stay, updateStay, searchRooms } = useBooking();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (await searchRooms()) onSearched?.();
  };

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <label className="field"><span>Check-in</span><span className="input-line"><CalendarDays size={16} /><input aria-label="Check-in date" type="date" value={stay.checkIn} onChange={(event) => updateStay('checkIn', event.target.value)} required /></span></label>
      <label className="field"><span>Check-out</span><span className="input-line"><CalendarDays size={16} /><input aria-label="Check-out date" type="date" value={stay.checkOut} onChange={(event) => updateStay('checkOut', event.target.value)} required /></span></label>
      <label className="field">
        <span>Guests</span>
        <span className="input-line">
          <select aria-label="Number of guests" value={stay.guests} onChange={(event) => updateStay('guests', Number(event.target.value))}>
            {GUEST_OPTIONS.map((count) => <option key={count} value={count}>{count} {count === 1 ? 'guest' : 'guests'}</option>)}
          </select>
          <ChevronDown size={15} />
        </span>
      </label>
      <SubmitButton className="button button-primary search-button">Search rooms <ArrowRight size={15} /></SubmitButton>
    </form>
  );
}
