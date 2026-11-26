import Link from 'next/link';

export default function ServiceCard({ s }: { s: any }) {
  return (
    <div className="card service-card">
      <span className="tag">{s.durationMin} min</span>
      <h3>{s.name}</h3>
      <p className="muted">{s.description || 'Sin descripción'}</p>
      <div className="service-foot">
        <strong className="price">S/ {s.price}</strong>
        <Link className="btn btn-sm" href={'/citas/nueva?service=' + s._id}>Agendar</Link>
      </div>
    </div>
  );
}