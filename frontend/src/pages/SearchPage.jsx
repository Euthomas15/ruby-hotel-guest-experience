import { useRef } from 'react';
import { Wifi } from 'lucide-react';
import { BookingSearch } from '../components/BookingSearch.jsx';
import { Notice } from '../components/Layout.jsx';
import { RoomCard } from '../components/RoomCard.jsx';
import { useBooking } from '../context/BookingContext.jsx';

export function SearchPage() {
  const { availableRooms, roomsLoading } = useBooking();
  const roomsRef = useRef(null);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-image" src="/images/rubyhotel.jpg" alt="" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <span className="hero-kicker">A WARM WELCOME TO ABUJA</span>
          <h1 id="hero-title">Your perfect stay,<br />without the wait.</h1>
          <p>Thoughtful comfort in the heart of the city. Book in minutes, no account needed.</p>
        </div>
      </section>
      <section className="search-panel" aria-label="Find available rooms">
        <div className="search-heading">
          <div><p className="eyebrow">PLAN YOUR STAY</p><h2>When can we welcome you?</h2></div>
          <span className="search-note"><Wifi size={15} /> Free Wi-Fi in every room</span>
        </div>
        <BookingSearch onSearched={() => roomsRef.current?.scrollIntoView({ behavior: 'smooth' })} />
        <Notice />
      </section>
      <section className="rooms-section" id="rooms-list" ref={roomsRef}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">MADE FOR YOUR KIND OF REST</p>
            <h2>Find a room to love</h2>
            <p className="section-intro">Explore spaces designed to make every moment feel easy.</p>
          </div>
          <span className="room-count">{String(availableRooms.length).padStart(2, '0')} <span>{availableRooms.length === 1 ? 'ROOM TYPE' : 'ROOM TYPES'}</span></span>
        </div>
        {roomsLoading && availableRooms.length === 0 ? (
          <div className="room-grid" aria-busy="true">{[0, 1, 2].map((key) => <div key={key} className="skeleton skeleton-card" />)}</div>
        ) : availableRooms.length === 0 ? (
          <div className="panel empty-rooms"><h3>No rooms available for these dates</h3><p>Try different dates or fewer guests.</p></div>
        ) : (
          <div className="room-grid">{availableRooms.map((room) => <RoomCard key={room.id} room={room} />)}</div>
        )}
        <p className="rate-note">Room availability and rates are returned by the hotel backend.</p>
      </section>
    </>
  );
}
