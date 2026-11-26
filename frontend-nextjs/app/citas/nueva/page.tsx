'use client';
import { Suspense, useEffect, useState, FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { api, formatDate } from '@/services/api';

const SLOTS: string[] = [];
for (let h = 8; h <= 18; h++) {
  ['00', '30'].forEach((m) => {
    if (h === 18 && m === '30') return;
    SLOTS.push(String(h).padStart(2, '0') + ':' + m);
  });
}

function NewAppointment() {
  const router = useRouter();
  const params = useSearchParams();
  const [services, setServices] = useState<any[]>([]);
  const [service, setService] = useState(params.get('service') || '');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const today = new Date().toLocaleDateString('en-CA');
  const selected = services.find((s) => s._id === service);

  useEffect(() => {
    api('/services')
      .then((r) => setServices(r.filter((s: any) => s.active !== false)))
      .catch((e) => setError(e.message));
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!service || !date || !time) return setError('Selecciona servicio, fecha y hora');
    setLoading(true);
    try {
      await api('/appointments', { method: 'POST', body: JSON.stringify({ service, date, time, notes }) });
      router.push('/mis-citas');
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div className="narrow">
      <h1>Agendar cita</h1>
      <form className="card" onSubmit={submit}>
        <label>Servicio *</label>
        <select value={service} onChange={(e) => setService(e.target.value)}>
          <option value="">Selecciona un servicio...</option>
          {services.map((s) => (
            <option key={s._id} value={s._id}>{s.name} (S/ {s.price})</option>
          ))}
        </select>

        <div className="two-cols">
          <div>
            <label>Fecha *</label>
            <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label>Hora *</label>
            <select value={time} onChange={(e) => setTime(e.target.value)}>
              <option value="">Selecciona...</option>
              {SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <label>Notas (opcional)</label>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Algo que debamos saber" />

        {selected && (
          <div className="summary">
            <strong>Resumen</strong>
            <span>{selected.name} · {selected.durationMin} min</span>
            <span>{date ? formatDate(date) : 'Fecha pendiente'} {time}</span>
            <span className="price">Total: S/ {selected.price}</span>
          </div>
        )}

        {error && <div className="err">{error}</div>}
        <button className="btn btn-block" type="submit" disabled={loading}>
          {loading ? 'Reservando...' : 'Confirmar cita'}
        </button>
      </form>
    </div>
  );
}

export default function NuevaCitaPage() {
  return (
    <ProtectedRoute>
      <Suspense fallback={<p className="muted">Cargando...</p>}>
        <NewAppointment />
      </Suspense>
    </ProtectedRoute>
  );
}