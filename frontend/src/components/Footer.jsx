import { Link } from 'react-router';
import { ROUTES } from '../lib/routes.js';

export function Footer() {
  return (
    <footer className="site-footer">
      <span className="brand">Ruby<span>Hotel</span><i>.</i></span>
      <p>© {new Date().getFullYear()} Ruby Hotel · Abuja, Nigeria</p>
      <Link to={ROUTES.staff}>Staff demo view</Link>
    </footer>
  );
}
