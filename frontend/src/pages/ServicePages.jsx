import { useEffect, useState } from 'react';
import { ArrowRight, ConciergeBell } from 'lucide-react';
import { BackButton, PageTitle, Panel, SubmitButton } from '../components/Layout.jsx';
import { StayCard } from '../components/StayCard.jsx';
import { useBooking } from '../context/BookingContext.jsx';
import { useUi } from '../context/UiContext.jsx';
import { pluralize } from '../lib/format.js';
import { REQUEST_STATUS, REQUEST_STATUS_LABEL } from '../lib/mappers.js';

const SERVICES = {
  'Extra towels': 'Fresh towels delivered to your room.',
  'Room cleaning': 'Refresh your room during your stay.',
  'Airport pickup': 'Share your flight details in the note.',
  'Food and drinks': 'Ask the team about available options.',
};

export function ConciergePage() {
  const { room, bookingReference, submitServiceRequest } = useBooking();
  const [service, setService] = useState('Extra towels');
  const [note, setNote] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    submitServiceRequest({ category: service, description: note.trim() || `Please arrange: ${service}` });
  };

  return (
    <>
      <BackButton to="booking">Back to my booking</BackButton>
      <PageTitle eyebrow="08 / 09 · CONCIERGE REQUEST" title="What can we help with?">For booking {bookingReference} · {room?.name || 'Room not selected'}</PageTitle>
      <div className="content-grid">
        <form className="form-panel" onSubmit={handleSubmit}>
          <label className="field">
            <span>Choose a service</span>
            <select value={service} onChange={(event) => setService(event.target.value)}>
              {Object.keys(SERVICES).map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <div className="service-hint"><ConciergeBell size={18} /><span>{SERVICES[service]}</span></div>
          <label className="field"><span>Note (optional)</span><textarea rows="4" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Anything else the team should know?" /></label>
          <p className="fine-print">Any service charges will be agreed with reception. No extra payment is collected here.</p>
          <SubmitButton>Submit request <ArrowRight size={15} /></SubmitButton>
        </form>
        <aside>
          <StayCard />
          <Panel>
            <h3>What happens next?</h3>
            <p>Received → In progress → Completed</p>
            <p className="fine-print">Check the latest status from your booking.</p>
          </Panel>
        </aside>
      </div>
    </>
  );
}

const TIMELINE = [REQUEST_STATUS.received, REQUEST_STATUS.inProgress, REQUEST_STATUS.completed];

function RequestCard({ request }) {
  const label = REQUEST_STATUS_LABEL[request.status];
  const completed = request.status === REQUEST_STATUS.completed;
  const reached = TIMELINE.indexOf(request.status);

  return (
    <Panel className="request-card">
      <span className={`status-chip ${completed ? 'status-success' : 'status-pending'}`}>{request.service.toUpperCase()} · {label.toUpperCase()}</span>
      <h3>Your request is with {completed ? 'the team' : 'housekeeping'}.</h3>
      <p>{request.id} · {request.time}</p>
      <p>{request.note || 'Your request was sent to the hotel.'}</p>
      <div className="request-timeline">
        {TIMELINE.map((status, index) => (
          <span key={status} className={index <= reached ? 'done' : ''}>{index + 1} · {REQUEST_STATUS_LABEL[status]}</span>
        ))}
      </div>
    </Panel>
  );
}

export function TrackingPage() {
  const { navigate } = useUi();
  const { requests, bookingReference, refreshRequests } = useBooking();

  useEffect(() => {
    refreshRequests();
  }, [refreshRequests]);

  return (
    <>
      <BackButton to="booking">Back to my booking</BackButton>
      <PageTitle eyebrow="09 / 09 · SERVICE TRACKING" title="We're taking care of it.">Request · {requests[0]?.id || 'No request yet'} · Booking {bookingReference}</PageTitle>
      <div className="content-grid">
        <div className="request-list">
          {requests.length === 0 ? (
            <Panel>
              <h3>No service requests yet</h3>
              <p>When you submit a concierge request, its status will appear here.</p>
              <button className="button button-primary" onClick={() => navigate('concierge')}>Request a service</button>
            </Panel>
          ) : requests.map((request) => <RequestCard key={request.id} request={request} />)}
        </div>
        <aside>
          <Panel>
            <h3>Your requests</h3>
            <p>{pluralize(requests.length, 'request')} for this stay</p>
            <button className="button button-primary full-width" onClick={() => navigate('concierge')}>Request another service</button>
            <button className="text-button centered" onClick={refreshRequests}>Refresh status</button>
          </Panel>
        </aside>
      </div>
    </>
  );
}
