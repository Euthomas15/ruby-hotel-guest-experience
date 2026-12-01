import { useState } from 'react';
import { staffApi, tokenStores } from '../api/index.js';
import { PageTitle, Panel, SubmitButton } from '../components/Layout.jsx';
import { useBooking } from '../context/BookingContext.jsx';
import { useUi } from '../context/UiContext.jsx';
import { REQUEST_STATUS, REQUEST_STATUS_LABEL } from '../lib/mappers.js';

const NEXT_ACTION = {
  [REQUEST_STATUS.received]: { status: REQUEST_STATUS.inProgress, label: 'Mark in progress' },
  [REQUEST_STATUS.inProgress]: { status: REQUEST_STATUS.completed, label: 'Mark completed' },
};

function StaffLogin({ onLogin }) {
  const { run } = useUi();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const setField = (field) => (event) => setCredentials((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = await run(() => staffApi.login(credentials));
    if (!result) return;
    tokenStores.staff.set(result.token);
    onLogin();
  };

  return (
    <form className="form-panel narrow-column" onSubmit={handleSubmit}>
      <h3>Staff sign in</h3>
      <label className="field"><span>Email</span><input type="email" autoComplete="username" value={credentials.email} onChange={setField('email')} required /></label>
      <label className="field"><span>Password</span><input type="password" autoComplete="current-password" value={credentials.password} onChange={setField('password')} required /></label>
      <SubmitButton>Sign in</SubmitButton>
    </form>
  );
}

function RequestTable() {
  const { busy } = useUi();
  const { requests, guest, room, bookingReference, updateRequestStatus } = useBooking();

  return (
    <Panel className="staff-table">
      <div className="staff-table-head"><span>REQUEST / GUEST</span><span>SERVICE / NOTE</span><span>STATUS / NEXT ACTION</span></div>
      {requests.length === 0 ? <p>No requests to display. Submit a guest request first.</p> : requests.map((request) => {
        const next = NEXT_ACTION[request.status];
        return (
          <div className="staff-row" key={request.id}>
            <div><strong>{request.id} · {bookingReference}</strong><small>{guest.name || 'Guest'} · {room?.name || 'Room not selected'}</small></div>
            <div><strong>{request.service}</strong><small>{request.note || 'No additional note.'}</small></div>
            <div>
              <strong>{REQUEST_STATUS_LABEL[request.status]}</strong>
              {next && <button className="button button-outline" disabled={busy} onClick={() => updateRequestStatus(request.id, next.status)}>{next.label}</button>}
            </div>
          </div>
        );
      })}
    </Panel>
  );
}

export function StaffPage() {
  const { requests, arrivalSubmitted, checkInApproved, approveCheckIn } = useBooking();
  const [signedIn, setSignedIn] = useState(() => Boolean(tokenStores.staff.get()));
  const countBy = (status) => requests.filter((item) => item.status === status).length;

  return (
    <>
      <PageTitle eyebrow="SUPPORTING CORE · STAFF-ONLY VIEW" title="Guest requests, in one place.">Reception and service teams.</PageTitle>
      <div className="staff-summary">
        {Object.entries(REQUEST_STATUS_LABEL).map(([status, label]) => (
          <Panel key={status}><span className="eyebrow">{label.toUpperCase()}</span><strong>{countBy(status)}</strong></Panel>
        ))}
      </div>
      {signedIn ? <RequestTable /> : <StaffLogin onLogin={() => setSignedIn(true)} />}
      <Panel className="staff-approval">
        <h3>Pre-arrival review</h3>
        <p>{arrivalSubmitted ? 'Guest arrival details are waiting for staff approval.' : 'No pre-arrival details have been submitted yet.'}</p>
        <button className="button button-primary" disabled={!arrivalSubmitted} onClick={approveCheckIn}>Approve check-in (demo)</button>
        {checkInApproved && <span className="success-message"> Approved in demo. No identity check was performed.</span>}
      </Panel>
    </>
  );
}
