'use client';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import ServiceCard from '@/components/ServiceCard';
import { api } from '@/services/api';

function Catalog() {
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [dur, setDur] = useState<string[]>([]);
  const [sort, setSort] = useState('name');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/services')
      .then((r) => setItems(r.filter((s: any) => s.active !== false)))
      .catch((e) => setError(e.message));
  }, []);

  function toggleDur(v: string) {
    setDur(dur.indexOf(v) >= 0 ? dur.filter((x) => x !== v) : [...dur, v]);
  }

  function matchDur(s: any): boolean {
    if (dur.length === 0) return true;
    if (dur.indexOf('short') >= 0 && s.durationMin <= 30) return true;
    if (dur.indexOf('mid') >= 0 && s.durationMin > 30 && s.durationMin <= 60) return true;
    if (dur.indexOf('long') >= 0 && s.durationMin > 60) return true;
    return false;
  }

  let list = items.filter((s) => {
    const text = (s.name + ' ' + (s.description || '')).toLowerCase();
    if (q && text.indexOf(q.toLowerCase()) === -1) return false;
    if (min !== '' && s.price < Number(min)) return false;
    if (max !== '' && s.price > Number(max)) return false;
    return matchDur(s);
  });

  list = [...list].sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    if (sort === 'duration') return a.durationMin - b.durationMin;
    return a.name.localeCompare(b.name);
  });

  function clear() {
    setQ(''); setMin(''); setMax(''); setDur([]); setSort('name');
  }

  return (
    <>
      <h1>Nuestros servicios</h1>
      <p className="muted">{list.length} servicios disponibles</p>
      {error && <div className="err">{error}</div>}

      <div className="catalog">
        <aside className="filters card">
          <h3>Filtros</h3>
          <label>Buscar</label>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar servicios..." />

          <label>Rango de precio (S/)</label>
          <div className="range">
            <input type="number" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Mín" />
            <span>—</span>
            <input type="number" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Máx" />
          </div>

          <label>Duración</label>
          <label className="check"><input type="checkbox" checked={dur.indexOf('short') >= 0} onChange={() => toggleDur('short')} /> Hasta 30 min</label>
          <label className="check"><input type="checkbox" checked={dur.indexOf('mid') >= 0} onChange={() => toggleDur('mid')} /> 31 a 60 min</label>
          <label className="check"><input type="checkbox" checked={dur.indexOf('long') >= 0} onChange={() => toggleDur('long')} /> Más de 60 min</label>

          <button className="btn btn-ghost btn-block" onClick={clear}>Limpiar filtros</button>
        </aside>

        <section>
          <div className="sort-row">
            <span className="muted">{list.length} resultados</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="name">Nombre</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
              <option value="duration">Duración</option>
            </select>
          </div>
          <div className="cards-grid">
            {list.map((s) => <ServiceCard key={s._id} s={s} />)}
          </div>
          {list.length === 0 && <p className="muted">No hay servicios con esos filtros.</p>}
        </section>
      </div>
    </>
  );
}

export default function ServiciosPage() {
  return (
    <ProtectedRoute>
      <Catalog />
    </ProtectedRoute>
  );
}