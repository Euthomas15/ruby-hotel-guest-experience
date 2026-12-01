import { ArrowRight, ConciergeBell, DoorOpen, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { ROUTES } from '../lib/routes.js';

const ACTIONS = [
  { page: 'arrival', label: 'Pre-arrival details', Icon: ArrowRight, primary: true },
  { page: 'access', label: 'Room access demo', Icon: DoorOpen },
  { page: 'recommendations', label: 'Your preferences', Icon: Sparkles },
  { page: 'concierge', label: 'Request a service', Icon: ConciergeBell },
];

export function BookingActions() {
  return (
    <div className="button-stack">
      {ACTIONS.map(({ page, label, Icon, primary }) => (
        <Link key={page} className={`button ${primary ? 'button-primary' : 'button-outline'}`} to={ROUTES[page]}>
          {label} <Icon size={15} />
        </Link>
      ))}
    </div>
  );
}
