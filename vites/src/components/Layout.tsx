import { useEffect, type CSSProperties } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { Child } from '../types';
import { NavLink, Outlet, useParams, Navigate, Link } from 'react-router-dom';
import { useChild } from '../store';
import { themeOf, type Theme } from '../data/themes';

export function themeStyle(t: Theme): CSSProperties {
  const v = t.vars;
  return {
    '--bg': v.bg, '--bg2': v.bg2, '--surface': v.surface, '--text': v.text, '--muted': v.muted,
    '--primary': v.primary, '--accent': v.accent, '--border': v.border,
    colorScheme: t.dark ? 'dark' : 'light',
  } as CSSProperties;
}

const NAV = [
  { to: '', label: 'Garaj', emoji: '🏠', end: true },
  { to: 'dersler', label: 'Dersler', emoji: '📚' },
  { to: 'gunluk', label: 'Günlük', emoji: '📝' },
  { to: 'denemeler', label: 'Denemeler', emoji: '🏁' },
  { to: 'notlar', label: 'Karne', emoji: '🎓' },
  { to: 'gelisim', label: 'Gelişim', emoji: '🌱' },
  { to: 'ayarlar', label: 'Ayarlar', emoji: '⚙️' },
];

export function ChildLayout() {
  const { childId } = useParams();
  const child = useChild(childId);
  const theme = themeOf(child?.themeId ?? 'yaris');

  useEffect(() => {
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.vars.primary);
  }, [theme]);

  if (!child) return <Navigate to="/" replace />;

  return (
    <div className="app" style={themeStyle(theme)}>
      <div className="bg-decor" aria-hidden>
        <span>{theme.emoji}</span><span>🏁</span><span>{child.avatar}</span>
      </div>
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-logo">⚙️</span>
          <span>Vites</span>
        </Link>
        <div className="me">
          <div className="me-avatar">{child.avatar}</div>
          <div>
            <div className="me-name">{child.name}</div>
            <div className="me-sub">{child.grade}. sınıf</div>
          </div>
        </div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
              <span className="nav-emoji">{n.emoji}</span>
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <Link to="/aile" className="nav-item parent-link">👨‍👩‍👦 <span>Aile Paneli</span></Link>
      </aside>
      <header className="mobile-top">
        <Link to="/" className="brand"><span className="brand-logo">⚙️</span><span>Vites</span></Link>
        <div className="mobile-actions">
          <Link to="/aile" className="icon-btn" aria-label="Aile Paneli">👨‍👩‍👦</Link>
          <NavLink to="ayarlar" className="icon-btn" aria-label="Ayarlar">⚙️</NavLink>
          <Link to="/" className="me-avatar small" aria-label="Profil değiştir">{child.avatar}</Link>
        </div>
      </header>
      <main className="main">
        <Outlet context={{ child, theme }} />
      </main>
      <nav className="bottom-nav">
        {NAV.slice(0, 6).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => 'bn-item' + (isActive ? ' active' : '')}>
            <span>{n.emoji}</span>
            <small>{n.label}</small>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export const useChildCtx = () => useOutletContext<{ child: Child; theme: Theme }>();
