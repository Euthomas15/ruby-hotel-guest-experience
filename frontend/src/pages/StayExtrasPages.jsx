import { useState } from 'react';
import { BackButton, PageTitle, Panel } from '../components/Layout.jsx';
import { useBooking } from '../context/BookingContext.jsx';

const ARRIVAL_TIMES = ['2:00 pm', '3:00 pm', '4:00 pm', '5:00 pm', '6:00 pm'];
const PREFERENCES = ['Quiet stay · Relaxation', 'Explore Abuja · Local experiences', 'Fitness · Gym and wellness'];

export function ArrivalPage() {
  const { guest, bookingReference, arrivalSubmitted, submitArrival } = useBooking();
  const [arrival, setArrival] = useState({ time: '3:00 pm', note: '', phone: '' });
  const setField = (field) => (event) => setArrival((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    submitArrival(arrival);
  };

  return (
    <>
      <BackButton to="booking">Back to my booking</BackButton>
      <PageTitle eyebrow="P1 · STRETCH 10 · AFTER CORE" title="Arrive a little more relaxed.">Pre-arrival check-in · {bookingReference}</PageTitle>
      <div className="content-grid">
        <form className="form-panel" onSubmit={handleSubmit}>
          <p className="eyebrow">YOUR ARRIVAL</p>
          <label className="field"><span>Expected arrival</span><select value={arrival.time} onChange={setField('time')}>{ARRIVAL_TIMES.map((time) => <option key={time}>{time}</option>)}</select></label>
          <label className="field"><span>Special requests (optional)</span><textarea rows="3" value={arrival.note} onChange={setField('note')} placeholder="A quiet room, if available." /></label>
          <label className="field"><span>Contact number</span><input type="tel" value={arrival.phone} onChange={setField('phone')} placeholder={guest.phone || '+234 800 000 0000'} /></label>
          <button className="button button-primary full-width" type="submit">Submit pre-arrival details</button>
          {arrivalSubmitted && <p className="success-message" role="status">Details submitted for staff review. Your booking remains confirmed.</p>}
          <p className="fine-print">Reception reviews your details before check-in is approved.</p>
        </form>
        <aside>
          <Panel>
            <h3>Check-in status</h3>
            <strong className="status-text">{arrivalSubmitted ? 'Submitted · Awaiting reception review' : 'Not submitted'}</strong>
            <p>Next: submit details → staff review → approved.</p>
          </Panel>
          <Panel>
            <h3>Identity status · Not verified</h3>
            <p>Bring a valid ID to reception. This demo does not upload documents or verify identity.</p>
          </Panel>
        </aside>
      </div>
    </>
  );
}

export function AccessPage() {
  const { room, stay, checkInApproved } = useBooking();
  const [message, setMessage] = useState('');

  return (
    <>
      <BackButton to="booking">Back to my booking</BackButton>
      <PageTitle eyebrow="P1 · STRETCH 11 · SIMULATED ACCESS" title="Your room, ready for you.">Access is shown only after staff approval.</PageTitle>
      <div className="narrow-column">
        <Panel className="access-card">
          <p className="eyebrow">DEMO KEY · NOT A REAL DOOR LOCK</p>
          {checkInApproved ? (
            <>
              <h2>Room 120</h2>
              <p>Floor 5 · {room?.name || 'Room not selected'}</p>
              <p>Check-in · Approved by reception (demo)<br />Identity · Checked at reception (demo)<br />Valid until {stay.checkOut}, 12:00 pm</p>
              <div className="access-code">482 619</div>
              <button className="button button-primary full-width" onClick={() => setMessage('Demo access simulated. No real lock was contacted.')}>Simulate room access</button>
            </>
          ) : (
            <>
              <h2>Access available after approval</h2>
              <p>Before check-in approval, no room number or code is shown.</p>
              <p>For real access, collect your key at reception.</p>
            </>
          )}
        </Panel>
        <p className="fine-print">The access control is a prototype only. It does not connect to or unlock a real door.</p>
        {message && <p className="success-message">{message}</p>}
      </div>
    </>
  );
}

export function RecommendationsPage() {
  const { total } = useBooking();
  const [preference, setPreference] = useState(PREFERENCES[0]);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <>
      <BackButton to="booking">Back to my booking</BackButton>
      <PageTitle eyebrow="P2 · STRETCH 12 · CURATED, NOT MACHINE LEARNING" title="A stay that feels like you.">Optional recommendations and simple example points.</PageTitle>
      <div className="content-grid">
        <form className="form-panel" onSubmit={handleSubmit}>
          <label className="field"><span>Your preference</span><select value={preference} onChange={(event) => setPreference(event.target.value)}>{PREFERENCES.map((item) => <option key={item}>{item}</option>)}</select></label>
          <h3>A slower start to your day.</h3>
          <p>Ask reception about breakfast in your room and available spa times.</p>
          <p className="fine-print">Curated from your selected preference. Availability and prices are confirmed by the hotel.</p>
          <button className="button button-primary full-width" type="submit">Save preference</button>
          {saved && <p className="success-message">Preference saved in this demo.</p>}
        </form>
        <aside>
          <Panel>
            <p className="eyebrow">YOUR POINTS · EXAMPLE BALANCE</p>
            <strong className="big-total">180 points</strong>
            <p>Pending from this stay · {Math.floor(total / 1000)} points (example only)</p>
            <p className="fine-print">Points shown for the demo. No loyalty account or redemption is connected.</p>
          </Panel>
        </aside>
      </div>
    </>
  );
}
