import { useEffect } from 'react';
import { useParams } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { BackButton, FeatureList, PageTitle, Panel, SubmitButton } from '../components/Layout.jsx';
import { RoomDetailsSkeleton, RoomNotFound } from '../components/RoomNotFound.jsx';
import { StayCard } from '../components/StayCard.jsx';
import { useBooking } from '../context/BookingContext.jsx';
import { useUi } from '../context/UiContext.jsx';
import { useRoomDetails } from '../hooks/useRoomDetails.js';
import { formatStayDates } from '../lib/dates.js';
import { availabilityLabel, formatNaira, pluralize } from '../lib/format.js';
import { ROUTES } from '../lib/routes.js';

export function RoomPage() {
  const { roomSlug } = useParams();
  const { navigate } = useUi();
  const { selectRoom, stay, nights } = useBooking();
  const { room, status, error, retry } = useRoomDetails(roomSlug);

  useEffect(() => {
    if (room) selectRoom(room);
  }, [room, selectRoom]);

  if (status === 'loading') {
    return (
      <>
        <BackButton to="search">Back to rooms</BackButton>
        <PageTitle eyebrow="ROOM DETAILS" title="Getting your room ready…" />
        <RoomDetailsSkeleton />
      </>
    );
  }

  if (!room) return <RoomNotFound error={status === 'error' ? error : null} onRetry={retry} />;

  const eyebrow = ['ROOM DETAILS', room.capacity && `SLEEPS ${room.capacity}`, availabilityLabel(room)]
    .filter(Boolean)
    .join(' · ')
    .toUpperCase();

  return (
    <>
      <title>{`${room.name} | Ruby Hotel`}</title>
      <BackButton to="search">Back to rooms</BackButton>
      <PageTitle eyebrow={eyebrow} title={room.name}>
        {formatNaira(room.pricePerNight)} per night · {formatStayDates(stay.checkIn, stay.checkOut)} · {pluralize(nights, 'night')}
      </PageTitle>
      <div className="content-grid">
        <div>
          <img className="detail-image" src={room.image} alt={room.imageAlt} />
          <Panel>
            <h3>About this room</h3>
            <p>{room.description}</p>
            <FeatureList features={room.features} />
            <dl className="room-facts">
              <div><dt>Nightly rate</dt><dd>{formatNaira(room.pricePerNight)}</dd></div>
              {room.capacity && <div><dt>Sleeps</dt><dd>{pluralize(room.capacity, 'guest')}</dd></div>}
              {availabilityLabel(room) && <div><dt>Availability</dt><dd>{availabilityLabel(room)}</dd></div>}
            </dl>
          </Panel>
          <Panel>
            <h3>Your dates</h3>
            <p>{formatStayDates(stay.checkIn, stay.checkOut)} · {pluralize(nights, 'night')} · {pluralize(stay.guests, 'guest')}</p>
            <button className="text-button" onClick={() => navigate('search')}>Change dates</button>
          </Panel>
        </div>
        <aside>
          <StayCard />
          <div className="button-stack">
            <button className="button button-primary" onClick={() => navigate('guest')}>Continue with this room <ArrowRight size={15} /></button>
            <p className="fine-print">No payment is taken until checkout. Rates include 7.5% VAT.</p>
          </div>
        </aside>
      </div>
    </>
  );
}

const GUEST_FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name', placeholder: 'Your full name' },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email', placeholder: 'you@example.com' },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel', placeholder: '+234 800 000 0000' },
];

export function GuestPage() {
  const { room, guest, updateGuest, createBooking } = useBooking();

  const handleSubmit = (event) => {
    event.preventDefault();
    createBooking();
  };

  return (
    <>
      <BackButton to={room ? ROUTES.room(room.slug) : 'search'}>Back to room details</BackButton>
      <PageTitle eyebrow="03 / 09 · GUEST DETAILS" title="A few details. Then you're set.">Book as a guest. No account needed.</PageTitle>
      <div className="content-grid">
        <form className="form-panel" onSubmit={handleSubmit}>
          {GUEST_FIELDS.map(({ name, label, ...input }) => (
            <label className="field" key={name}>
              <span>{label}</span>
              <input {...input} value={guest[name]} onChange={(event) => updateGuest(name, event.target.value)} required />
            </label>
          ))}
          <p className="fine-print">Booking updates and your confirmation will be sent to this email.</p>
          <SubmitButton>Continue to payment <ArrowRight size={15} /></SubmitButton>
          <p className="fine-print">By continuing, you agree to the hotel's booking terms and privacy policy.</p>
        </form>
        <aside><StayCard /></aside>
      </div>
    </>
  );
}
