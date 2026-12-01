import { Link } from 'react-router';
import { ArrowRight, BedDouble, Users } from 'lucide-react';
import { useBooking } from '../context/BookingContext.jsx';
import { availabilityLabel, formatNaira, pluralize } from '../lib/format.js';
import { ROUTES } from '../lib/routes.js';
import { FeatureList } from './Layout.jsx';

export function RoomCard({ room }) {
  const { nights } = useBooking();
  return (
    <article className="room-card">
      <div className="room-photo-wrap">
        <img className="room-photo" src={room.image} alt={room.imageAlt} />
        {availabilityLabel(room) && <span className="photo-label"><BedDouble size={13} /> {availabilityLabel(room)}</span>}
      </div>
      <div className="room-card-content">
        <div className="room-title-row">
          <h3>{room.name}</h3>
          {room.capacity && <span className="room-capacity"><Users size={13} /> Sleeps {room.capacity}</span>}
        </div>
        <p className="room-description">{room.description}</p>
        <FeatureList features={room.features} />
        <div className="room-card-bottom">
          <div className="price">
            <strong>{formatNaira(room.pricePerNight)}</strong><span> / night</span>
            <small>{formatNaira(room.pricePerNight * nights)} before VAT · {pluralize(nights, 'night')}</small>
          </div>
          <Link className="button button-outline" to={ROUTES.room(room.slug)}>View room <ArrowRight size={15} /></Link>
        </div>
      </div>
    </article>
  );
}
