import { useState } from 'react';
import type { Child, Grade } from '../types';
import { AVATARS } from '../data/emojis';
import { THEMES } from '../data/themes';

export type ChildDraft = Omit<Child, 'id' | 'createdAt'>;

export const blankChild = (name = ''): ChildDraft => ({
  name,
  grade: 1,
  avatar: '🏎️',
  themeId: 'yaris',
  dailyGoalMin: 45,
  birthDate: '',
  school: '',
});

export function ChildForm({ initial, onSubmit, submitLabel }: { initial: ChildDraft; onSubmit: (c: ChildDraft) => void; submitLabel: string }) {
  const [c, setC] = useState<ChildDraft>(initial);
  const set = <K extends keyof ChildDraft>(k: K, v: ChildDraft[K]) => setC((p) => ({ ...p, [k]: v }));
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        if (c.name.trim()) onSubmit({ ...c, name: c.name.trim() });
      }}
    >
      <label>
        Ad Soyad
        <input value={c.name} onChange={(e) => set('name', e.target.value)} placeholder="Örn. Ali Kerem Akgün" required />
      </label>
      <div className="row">
        <label>
          Sınıfı
          <select value={c.grade} onChange={(e) => set('grade', Number(e.target.value) as Grade)}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
              <option key={g} value={g}>{g}. sınıf</option>
            ))}
          </select>
        </label>
        <label>
          Doğum tarihi
          <input type="date" value={c.birthDate} onChange={(e) => set('birthDate', e.target.value)} />
        </label>
      </div>
      <div className="row">
        <label>
          Okulu
          <input value={c.school} onChange={(e) => set('school', e.target.value)} placeholder="Okul adı" />
        </label>
        <label>
          Günlük hedef (dk)
          <input type="number" min={10} max={600} step={5} value={c.dailyGoalMin} onChange={(e) => set('dailyGoalMin', Number(e.target.value))} />
        </label>
      </div>
      <div className="field-label">Avatar</div>
      <div className="chips">
        {AVATARS.map((a) => (
          <button type="button" key={a} className={'chip big' + (c.avatar === a ? ' on' : '')} onClick={() => set('avatar', a)}>{a}</button>
        ))}
      </div>
      <div className="field-label">Tema</div>
      <div className="theme-grid">
        {THEMES.map((t) => (
          <button
            type="button"
            key={t.id}
            className={'theme-swatch' + (c.themeId === t.id ? ' on' : '')}
            style={{ background: `linear-gradient(135deg, ${t.vars.bg2}, ${t.vars.bg})`, color: t.vars.text, borderColor: c.themeId === t.id ? t.vars.primary : 'transparent' }}
            onClick={() => set('themeId', t.id)}
          >
            <span className="theme-emoji">{t.emoji}</span>
            <span>{t.name}</span>
            <span className="theme-dots">
              <i style={{ background: t.vars.primary }} />
              <i style={{ background: t.vars.accent }} />
            </span>
          </button>
        ))}
      </div>
      <button className="btn primary wide" type="submit">{submitLabel}</button>
    </form>
  );
}
