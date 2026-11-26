'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { api, formatDate } from '@/services/api';

const STATUSES = ['pendiente', 'confirmada', 'completada', 'cancelada'];

function MyAppointments() {
  const [items, setItems] = useState<any[]>([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  function load() {
    const qs = status ? '?status=' + status : '';
    api('/appointments' + qs).then(setItems).catch((e) => setError(e.message));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function cancel(id: string) {
    if (!confirm('¿Seguro que deseas cancelar esta cita?')) return;
    try {
      await api('/appointments/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status: 'cancelada' }) });
      load();
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <>
      <h1>Mis citas</h1>
      <div className="sort-row">
        <select style={{ maxWidth: 220 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos los estados</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <Link className="btn btn-sm" href="/citas/nueva">+ Nueva cita</Link>
      </div>
      {error && <div className="err">{error}</div>}

      <div className="card">
        <table>
          <thead>
            <tr><th>Servicio</th><th>Fecha</th><th>Hora</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a._id}>
                <td>{a.service ? a.service.name : ''}</td>
                <td>{formatDate(a.date)}</td>
                <td>{a.time}</td>
                <td><span className={'badge b-' + a.status}>{a.status}</span></td>
                <td className="row-actions">
                  <Link className="btn btn-sm btn-ghost" href={'/mis-citas/' + a._id}>Ver detalle</Link>
                  {(a.status === 'pendiente' || a.status === 'confirmada') && (
                    <button className="btn btn-sm btn-danger" onClick={() => cancel(a._id)}>Cancelar</button>
                  )}
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5} className="muted">Aún no tienes citas</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function MisCitasPage() {
  return (
    <ProtectedRoute>
      <MyAppointments />
    </ProtectedRoute>
  );
}