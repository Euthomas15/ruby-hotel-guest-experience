import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { MapPin, Menu } from 'lucide-react';
import { ROUTES } from '../lib/routes.js';

const NAV_ITEMS = [
  { to: ROUTES.search, label: 'Rooms & suites', end: true },
  { to: ROUTES.lookup, label: 'My booking' },
  { to: ROUTES.concierge, label: 'Concierge' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  const links = NAV_ITEMS.map(({ to, label, end }) => (
    <NavLink key={to} to={to} end={end} onClick={close}>{label}</NavLink>
  ));

  return (
    <header className="site-header">
      <Link className="brand brand-button" to={ROUTES.search} onClick={close} aria-label="Ruby Hotel home">Ruby<span>Hotel</span><i>.</i></Link>
      <nav className="desktop-nav" aria-label="Main navigation">{links}</nav>
      <span className="header-location"><MapPin size={15} /> Abuja, Nigeria</span>
      <button className="mobile-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><Menu size={22} /></button>
      {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation">{links}</nav>}
    </header>
  );
}
