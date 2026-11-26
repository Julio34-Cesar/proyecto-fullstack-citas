'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const path = usePathname();

  function cls(href: string) {
    return path.indexOf(href) === 0 ? 'active' : '';
  }

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link href="/servicios" className="logo">BookService</Link>
        {user && (
          <>
            <nav className="nav-links">
              <Link href="/servicios" className={cls('/servicios')}>Servicios</Link>
              <Link href="/citas/nueva" className={cls('/citas')}>Agendar cita</Link>
              <Link href="/mis-citas" className={cls('/mis-citas')}>Mis citas</Link>
            </nav>
            <div className="nav-user">
              <span>{user.name}</span>
              <button className="btn btn-ghost btn-sm" onClick={logout}>Cerrar sesión</button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}