'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { api, formatDate } from '@/services/api';

function Detail() {
  const params = useParams();
  const id = String(params.id);
  const [appt, setAppt] = useState<any>(null);
  const [error, setError] = useState('');

  function load() {
    api('/appointments/' + id).then(setAppt).catch((e) => setError(e.message));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function cancel() {
    if (!confirm('¿Seguro que deseas cancelar esta cita?')) return;
    try {
      await api('/appointments/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status: 'cancelada' }) });
      load();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <div className="narrow">
      <Link href="/mis-citas" className="muted">← Volver a mis citas</Link>
      <h1>Detalle de la cita</h1>
      {error && <div className="err">{error}</div>}
      {appt && (
        <div className="card detail">
          <div><span>Servicio</span><strong>{appt.service ? appt.service.name : ''}</strong></div>
          <div><span>Duración</span><strong>{appt.service ? appt.service.durationMin : ''} min</strong></div>
          <div><span>Precio</span><strong>S/ {appt.service ? appt.service.price : 0}</strong></div>
          <div><span>Fecha</span><strong>{formatDate(appt.date)}</strong></div>
          <div><span>Hora</span><strong>{appt.time}</strong></div>
          <div><span>Estado</span><span className={'badge b-' + appt.status}>{appt.status}</span></div>
          <div><span>Notas</span><strong>{appt.notes || '—'}</strong></div>
          {(appt.status === 'pendiente' || appt.status === 'confirmada') && (
            <button className="btn btn-danger" onClick={cancel}>Cancelar cita</button>
          )}
        </div>
      )}
    </div>
  );
}

export default function DetallePage() {
  return (
    <ProtectedRoute>
      <Detail />
    </ProtectedRoute>
  );
}