import { Link } from 'react-router';
import { ArrowRight, RotateCw } from 'lucide-react';
import { useBooking } from '../context/BookingContext.jsx';
import { formatNaira } from '../lib/format.js';
import { ROUTES } from '../lib/routes.js';

function DoorIllustration() {
  return (
    <svg className="nf-art" viewBox="0 0 240 240" role="img" aria-label="A hotel door with a swinging sign">
      <circle className="nf-halo" cx="120" cy="124" r="104" />
      <ellipse className="nf-glow" cx="120" cy="214" rx="66" ry="7" />
      <rect className="nf-frame" x="62" y="34" width="116" height="182" rx="8" />
      <rect className="nf-door" x="70" y="42" width="100" height="174" rx="5" />
      <rect className="nf-panel" x="84" y="58" width="72" height="56" rx="3" />
      <rect className="nf-panel" x="84" y="128" width="72" height="72" rx="3" />
      <text className="nf-number" x="120" y="92" textAnchor="middle">404</text>
      <circle className="nf-knob" cx="150" cy="124" r="5" />
      <g className="nf-hanger">
        <path className="nf-hanger-card" d="M140 126 h20 a4 4 0 0 1 4 4 v62 a6 6 0 0 1 -6 6 h-16 a6 6 0 0 1 -6 -6 v-62 a4 4 0 0 1 4 -4 z" />
        <circle className="nf-hanger-hole" cx="150" cy="124" r="7.5" />
        <text className="nf-hanger-mark" x="150" y="172" textAnchor="middle">?</text>
      </g>
      <g className="nf-sparkles">
        <circle cx="44" cy="74" r="3" />
        <circle cx="198" cy="58" r="2.5" />
        <circle cx="206" cy="150" r="2" />
        <circle cx="36" cy="164" r="2" />
      </g>
    </svg>
  );
}

export function RoomNotFound({ error, onRetry }) {
  const { availableRooms } = useBooking();
  const suggestions = availableRooms.slice(0, 3);

  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <DoorIllustration />
      <div className="not-found-copy">
        <p className="eyebrow">{error ? 'CONNECTION ISSUE' : 'ROOM NOT FOUND'}</p>
        <h1 id="not-found-title">{error ? "We couldn't reach the front desk." : 'This door leads nowhere, yet.'}</h1>
        <p className="page-subtitle">
          {error ?? "The room you're looking for isn't available for your dates, or it no longer exists. Here are rooms ready for you."}
        </p>
        <div className="not-found-actions">
          <Link className="button button-primary" to={ROUTES.search}>Browse all rooms <ArrowRight size={15} /></Link>
          {error && <button className="button button-outline" onClick={onRetry}><RotateCw size={14} /> Try again</button>}
        </div>
      </div>
      {!error && suggestions.length > 0 && (
        <ul className="not-found-suggestions">
          {suggestions.map((room) => (
            <li key={room.id}>
              <Link to={ROUTES.room(room.slug)}>
                <img src={room.image} alt="" />
                <span><strong>{room.name}</strong><small>{formatNaira(room.pricePerNight)} / night</small></span>
                <ArrowRight size={15} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function RoomDetailsSkeleton() {
  return (
    <div className="content-grid" aria-busy="true" aria-label="Loading room details">
      <div>
        <div className="skeleton skeleton-image" />
        <div className="panel"><div className="skeleton skeleton-line short" /><div className="skeleton skeleton-title" /><div className="skeleton skeleton-line" /><div className="skeleton skeleton-line" /></div>
      </div>
      <aside><div className="panel"><div className="skeleton skeleton-thumb" /><div className="skeleton skeleton-title" /><div className="skeleton skeleton-line" /></div></aside>
    </div>
  );
}
