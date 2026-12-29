import type { ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  loading?: boolean;
  empty?: string;
  error?: string;
  children?: ReactNode;
};

export function CapabilityCard({ title, description, loading, empty, error, children }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading && <p role="status">Loading...</p>}
        {empty && <p>{empty}</p>}
        {error && <p role="alert">Unable to load: {error}</p>}
        {children}
      </div>
    </section>
  );
}
