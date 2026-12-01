import { useBooking } from '../context/BookingContext.jsx';
import { formatStayDates } from '../lib/dates.js';
import { formatNaira, pluralize } from '../lib/format.js';
import { Panel } from './Layout.jsx';

export function StayCard() {
  const { room, stay, nights, total } = useBooking();
  return (
    <Panel className="stay-card">
      <p className="eyebrow">YOUR STAY</p>
      {room && <img className="stay-image" src={room.image} alt={room.imageAlt} />}
      <h3>{room?.name || 'Choose a room'}</h3>
      <p>{formatStayDates(stay.checkIn, stay.checkOut)} · {pluralize(nights, 'night')}</p>
      <p>1 room · {pluralize(stay.guests, 'guest')}</p>
      <div className="stay-total"><span>Stay total</span><strong>{formatNaira(total)}</strong></div>
    </Panel>
  );
}
