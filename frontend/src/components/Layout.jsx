import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useUi } from '../context/UiContext.jsx';
import { ROUTES } from '../lib/routes.js';

export function PageTitle({ eyebrow, title, children }) {
  return (
    <div className="page-title">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {children && <p className="page-subtitle">{children}</p>}
    </div>
  );
}

export function BackButton({ to, children = 'Back' }) {
  return <Link className="text-button back-button" to={ROUTES[to] ?? to}><ArrowLeft size={15} /> {children}</Link>;
}

export function Panel({ children, className = '' }) {
  return <section className={`panel ${className}`}>{children}</section>;
}

export function Notice() {
  const { notice } = useUi();
  return notice ? <p className="form-message" role="alert">{notice}</p> : null;
}

export function SubmitButton({ children, className = 'button button-primary full-width', ...props }) {
  const { busy } = useUi();
  return <button className={className} type="submit" disabled={busy} {...props}>{children}</button>;
}

export function FeatureList({ features = [] }) {
  return <div className="feature-list">{features.map((feature) => <span key={feature}>{feature}</span>)}</div>;
}
