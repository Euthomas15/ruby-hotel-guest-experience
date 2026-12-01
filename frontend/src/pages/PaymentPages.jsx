import { ArrowRight, CheckCircle2, Clock3, ShieldCheck } from 'lucide-react';
import { BackButton, PageTitle, Panel } from '../components/Layout.jsx';
import { StayCard } from '../components/StayCard.jsx';
import { useBooking } from '../context/BookingContext.jsx';
import { useUi } from '../context/UiContext.jsx';
import { firstName, formatNaira, pluralize } from '../lib/format.js';

export function PaymentPage() {
  const { busy } = useUi();
  const { guest, total, startCheckout } = useBooking();

  return (
    <>
      <BackButton to="guest">Back to guest details</BackButton>
      <PageTitle eyebrow="04 / 09 · PAYSTACK TEST CHECKOUT" title="Complete your reservation.">Secure payment is handled by Paystack's hosted checkout.</PageTitle>
      <div className="content-grid">
        <Panel className="pay-panel">
          <div className="paystack-wordmark">paystack</div>
          <p className="eyebrow">TEST MODE · RUBY HOTEL</p>
          <strong className="big-total">{formatNaira(total)}</strong>
          <p>{guest.email}</p>
          <div className="payment-methods">Card <span>·</span> Bank transfer <span>·</span> USSD</div>
          <div className="demo-callout"><ShieldCheck size={17} /><span>Demo only. No real payment details are collected on this page.</span></div>
          <button className="button button-primary full-width" disabled={busy} onClick={startCheckout}>Open Paystack test checkout <ArrowRight size={15} /></button>
        </Panel>
        <aside><StayCard /></aside>
      </div>
    </>
  );
}

export function VerifyingPage() {
  const { busy, navigate } = useUi();
  const { bookingReference, verifyPayment } = useBooking();

  return (
    <>
      <PageTitle eyebrow="05 / 09 · SERVER VERIFICATION" title="We're confirming your payment.">Please don't pay again while we check.</PageTitle>
      <div className="narrow-column">
        <Panel className="status-panel">
          <span className="status-chip status-pending"><Clock3 size={13} /> PAYMENT · PROCESSING</span>
          <h2>Checkout received</h2>
          <p>We're checking the transaction with Paystack. Your booking remains pending until payment is verified.</p>
          <p>Booking · Pending<br />Payment · Verifying<br />Reference · {bookingReference}</p>
        </Panel>
        <div className="button-stack">
          <button className="button button-primary full-width" disabled={busy} onClick={verifyPayment}>Check payment status</button>
          <button className="text-button centered" onClick={() => navigate('booking')}>Return to my booking</button>
        </div>
      </div>
    </>
  );
}

export function FailedPage() {
  const { navigate } = useUi();
  const { bookingReference } = useBooking();

  return (
    <>
      <PageTitle eyebrow="04B · RECOVERY BRANCH" title="Payment didn't go through.">Your booking is not confirmed yet.</PageTitle>
      <div className="narrow-column">
        <Panel className="status-panel status-error">
          <span className="status-chip status-failed">PAYMENT · FAILED</span>
          <h2>You can safely try again.</h2>
          <p>We couldn't complete this test transaction. Your booking details are saved, but no stay is confirmed.</p>
          <p>Booking · Pending<br />Payment · Failed<br />Reference · {bookingReference}</p>
        </Panel>
        <div className="button-stack">
          <button className="button button-primary full-width" onClick={() => navigate('payment')}>Try payment again <ArrowRight size={15} /></button>
          <button className="text-button centered" onClick={() => navigate('guest')}>Back to guest details</button>
        </div>
        <p className="fine-print">If you see a debit, check payment status before retrying and contact reception with your reference.</p>
      </div>
    </>
  );
}

export function ConfirmedPage() {
  const { navigate } = useUi();
  const { guest, room, stay, nights, total, bookingReference } = useBooking();
  const name = firstName(guest.name);

  return (
    <>
      <PageTitle eyebrow="06 / 09 · VERIFIED SUCCESS" title="Your stay is confirmed.">We look forward to welcoming you{name && `, ${name}`}.</PageTitle>
      <div className="content-grid">
        <Panel className="confirmation-card">
          <span className="status-chip status-success"><CheckCircle2 size={14} /> CONFIRMED · PAYMENT VERIFIED</span>
          <h2>{bookingReference}</h2>
          <p>{room?.name} · {pluralize(stay.guests, 'guest')}<br />{stay.checkIn} to {stay.checkOut} · {pluralize(nights, 'night')}</p>
          <p>Paid in test mode · {formatNaira(total)}</p>
          <p className="fine-print">A confirmation will be sent to {guest.email}.</p>
          <button className="button button-primary" onClick={() => navigate('booking')}>Go to my booking <ArrowRight size={15} /></button>
        </Panel>
        <aside><StayCard /></aside>
      </div>
    </>
  );
}
