import { LoaderCircle, Sparkles } from 'lucide-react';

export function LoadingSpinner({ size = 18, label = 'Loading', className = '' }) {
  return (
    <span className={`loading-spinner ${className}`} role="status" aria-live="polite">
      <LoaderCircle size={size} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function PageLoader({ label = 'Preparing your workspace' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader-orb"><Sparkles size={24} /></div>
      <strong>{label}</strong>
      <span className="page-loader-track"><i /></span>
    </div>
  );
}
