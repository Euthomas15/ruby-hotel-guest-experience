import { useState } from 'react';
import { BookingActions } from '../components/BookingActions.jsx';
import { BackButton, PageTitle, Panel, SubmitButton } from '../components/Layout.jsx';
import { StayCard } from '../components/StayCard.jsx';
import { useBooking } from '../context/BookingContext.jsx';
import { useUi } from '../context/UiContext.jsx';
import { firstName, formatNaira, pluralize } from '../lib/format.js';

function StaySummary() {
  const { room, stay, nights } = useBooking();
  return <>{room?.name || 'Room not selected'} · {pluralize(stay.guests, 'guest')}<br />{stay.checkIn} to {stay.checkOut} · {pluralize(nights, 'night')}</>;
}

export function LookupPage() {
  const { booking, bookingReference, isPaid, lookupBooking } = useBooking();
  const [form, setForm] = useState({ bookingReference: booking?.bookingReference ?? '', email: '' });
  const setField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    lookupBooking(form);
  };

  return (
    <>
      <PageTitle eyebrow="07 / 09 · MY BOOKING" title="Everything for your stay.">Find your booking with its reference and booking email.</PageTitle>
      <div className="content-grid">
        <div>
          <Panel className="confirmation-card">
            <span className="status-chip status-success">{isPaid ? 'CONFIRMED · ' : 'BOOKING · '}{bookingReference}</span>
            <h2>Your stay</h2>
            <p><StaySummary /></p>
            <p>Payment · {isPaid ? 'Verified in test mode' : 'Pending'}</p>
          </Panel>
          <Panel>
            <h3>A little extra comfort.</h3>
            <p>Pre-arrival details, room access simulation, preferences, and service requests live here.</p>
            <BookingActions />
          </Panel>
        </div>
        <form className="form-panel" onSubmit={handleSubmit}>
          <h3>Find another booking</h3>
          <label className="field"><span>Booking reference</span><input value={form.bookingReference} onChange={setField('bookingReference')} required placeholder="RUB-260112" /></label>
          <label className="field"><span>Booking email</span><input type="email" value={form.email} onChange={setField('email')} required placeholder="you@example.com" /></label>
          <SubmitButton className="button button-outline full-width">Find booking</SubmitButton>
        </form>
      </div>
    </>
  );
}

export function BookingPage() {
  const { navigate } = useUi();
  const { guest, isPaid, total, bookingReference, requests } = useBooking();
  const name = firstName(guest.name);

  return (
    <>
      <BackButton to="search">Browse rooms</BackButton>
      <PageTitle eyebrow="07 / 09 · MY BOOKING" title="Everything for your stay.">Welcome back{name && `, ${name}`}. Your booking is {isPaid ? 'confirmed' : 'pending'}.</PageTitle>
      <div className="content-grid">
        <Panel className="confirmation-card">
          <span className={`status-chip ${isPaid ? 'status-success' : 'status-pending'}`}>{isPaid ? 'CONFIRMED · PAYMENT VERIFIED' : 'BOOKING · PAYMENT PENDING'}</span>
          <h2>{bookingReference}</h2>
          <p><StaySummary /></p>
          <p>{isPaid ? `Paid in test mode · ${formatNaira(total)}` : 'Payment is not confirmed.'}</p>
          <div className="button-stack">
            <button className="button button-primary" onClick={() => navigate('concierge')}>Request a service</button>
            <button className="button button-outline" onClick={() => navigate('tracking')}>View request tracking ({requests.length})</button>
          </div>
        </Panel>
        <aside className="booking-tools"><StayCard /><BookingActions /></aside>
      </div>
    </>
  );
}
