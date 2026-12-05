import { useEffect, useState, type ReactNode } from 'react';
import { STICKER_PACKS } from '../data/emojis';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Kapat">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function EmojiPicker({ onPick, packs = STICKER_PACKS }: { onPick: (e: string) => void; packs?: typeof STICKER_PACKS }) {
  const [tab, setTab] = useState(0);
  return (
    <div className="emoji-picker">
      <div className="tabs">
        {packs.map((p, i) => (
          <button key={p.name} className={'tab' + (i === tab ? ' active' : '')} onClick={() => setTab(i)} type="button">
            {p.emojis[0]} {p.name}
          </button>
        ))}
      </div>
      <div className="emoji-grid">
        {packs[tab].emojis.map((e) => (
          <button key={e} type="button" className="emoji-btn" onClick={() => onPick(e)}>{e}</button>
        ))}
      </div>
    </div>
  );
}

export function Empty({ emoji, text, children }: { emoji: string; text: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-emoji">{emoji}</div>
      <p>{text}</p>
      {children}
    </div>
  );
}

export function Stat({ label, value, emoji, hint }: { label: string; value: ReactNode; emoji: string; hint?: string }) {
  return (
    <div className="card stat">
      <div className="stat-emoji">{emoji}</div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
    </div>
  );
}

export function Bars({ data, unit = '' }: { data: { label: string; value: number; color?: string }[]; unit?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="bars">
      {data.map((d, i) => (
        <div key={i} className="bar-col" title={`${d.label}: ${d.value}${unit}`}>
          <div className="bar-val">{d.value ? d.value : ''}</div>
          <div className="bar-track">
            <div className="bar" style={{ height: `${(d.value / max) * 100}%`, background: d.color }} />
          </div>
          <div className="bar-label">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export function LineChart({ points, height = 180 }: { points: { label: string; value: number }[]; height?: number }) {
  if (points.length === 0) return null;
  const w = 600;
  const pad = 32;
  const max = Math.max(...points.map((p) => p.value), 1);
  const min = Math.min(0, ...points.map((p) => p.value));
  const x = (i: number) => (points.length === 1 ? w / 2 : pad + (i * (w - pad * 2)) / (points.length - 1));
  const y = (v: number) => height - pad - ((v - min) / (max - min || 1)) * (height - pad * 2);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(' ');
  const area = `${path} L${x(points.length - 1)},${height - pad} L${x(0)},${height - pad} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="line-chart" role="img" aria-label="Net gelişim grafiği">
      <defs>
        <linearGradient id="lc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--primary)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1={pad} x2={w - pad} y1={height - pad} y2={height - pad} stroke="var(--border)" />
      <path d={area} fill="url(#lc)" />
      <path d={path} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p.value)} r="5" fill="var(--surface)" stroke="var(--primary)" strokeWidth="3" />
          <text x={x(i)} y={y(p.value) - 10} textAnchor="middle" className="lc-val">{p.value}</text>
          <text x={x(i)} y={height - 10} textAnchor="middle" className="lc-label">{p.label}</text>
        </g>
      ))}
    </svg>
  );
}

export function Progress({ value, color }: { value: number; color?: string }) {
  return (
    <div className="progress">
      <div className="progress-fill" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  );
}

// Tarayıcı onay pencereleri (confirm) bazı ortamlarda engellendiği için
// iki adımlı onay: ilk tıklama "Emin misin?" gösterir, ikinci tıklama uygular.
export function ConfirmButton({ onConfirm, children, ask = 'Sil?', className = 'icon-btn small', title }: { onConfirm: () => void; children: ReactNode; ask?: ReactNode; className?: string; title?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      title={title}
      className={className + (armed ? ' armed' : '')}
      onClick={() => (armed ? (setArmed(false), onConfirm()) : setArmed(true))}
    >
      {armed ? ask : children}
    </button>
  );
}
