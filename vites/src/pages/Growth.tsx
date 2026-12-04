import { useState } from 'react';
import { useStore } from '../store';
import { useChildCtx } from '../components/Layout';
import { Empty, Modal } from '../components/ui';
import { INTEREST_AREAS } from '../data/emojis';
import type { DevCategory } from '../types';
import { fmtDate, today } from '../utils';

const CATS: { key: DevCategory; label: string; emoji: string }[] = [
  { key: 'akademik', label: 'Akademik', emoji: '📘' },
  { key: 'sosyal', label: 'Sosyal', emoji: '🤝' },
  { key: 'duygusal', label: 'Duygusal', emoji: '💛' },
  { key: 'fiziksel', label: 'Fiziksel', emoji: '🏃' },
  { key: 'öğretmen', label: 'Öğretmen görüşü', emoji: '👩‍🏫' },
];

export function Growth() {
  const { child } = useChildCtx();
  const { data, removeItem } = useStore();
  const [noteOpen, setNoteOpen] = useState(false);
  const [intOpen, setIntOpen] = useState(false);
  const [cat, setCat] = useState<DevCategory | ''>('');
  const notes = data.devNotes.filter((n) => n.childId === child.id && (!cat || n.category === cat)).sort((a, b) => b.date.localeCompare(a.date));
  const evals = data.interests.filter((i) => i.childId === child.id);
  // her alan için en güncel değerlendirme
  const latest = Object.values(
    evals.reduce<Record<string, (typeof evals)[number]>>((acc, e) => {
      if (!acc[e.area] || acc[e.area].date <= e.date) acc[e.area] = e;
      return acc;
    }, {}),
  ).sort((a, b) => b.level - a.level);

  return (
    <div className="page">
      <h1>🌱 Gelişim & İlgi Alanları</h1>
      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>⭐ İlgi alanı değerlendirmesi</h3><button className="link-btn" onClick={() => setIntOpen(true)}>+ Değerlendir</button></div>
          {latest.length === 0 ? (
            <Empty emoji="🧭" text="Çocuğunuzun ilgi alanlarını dönem dönem değerlendirin; zamanla eğilimleri göreceksiniz." />
          ) : (
            <div className="interests">
              {latest.map((e) => (
                <div key={e.area} className="interest">
                  <span className="interest-emoji">{e.emoji}</span>
                  <div className="grow">
                    <div className="interest-head"><b>{e.area}</b><span className="muted small">{fmtDate(e.date)}</span></div>
                    <div className="level">{[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= e.level ? 'on' : ''}>🚗</span>)}</div>
                    {e.note && <p className="muted small">{e.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card">
          <div className="card-head"><h3>📈 Değerlendirme geçmişi</h3></div>
          {evals.length === 0 ? <p className="muted">Kayıt yok.</p> : (
            <ul className="list">
              {[...evals].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
                <li key={e.id}>
                  <span className="list-emoji">{e.emoji}</span>
                  <div className="grow"><b>{e.area}</b> <span className="muted">· {e.level}/5</span><div className="muted small">{fmtDate(e.date)}</div></div>
                  <button className="icon-btn small" onClick={() => confirm('Silinsin mi?') && removeItem('interests', e.id)}>🗑️</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="page-head">
        <h2>Eğitim gelişim notları</h2>
        <button className="btn primary" onClick={() => setNoteOpen(true)}>+ Not ekle</button>
      </div>
      <div className="chips">
        <button className={'chip' + (!cat ? ' on' : '')} onClick={() => setCat('')}>Tümü</button>
        {CATS.map((c) => <button key={c.key} className={'chip' + (cat === c.key ? ' on' : '')} onClick={() => setCat(c.key)}>{c.emoji} {c.label}</button>)}
      </div>
      {notes.length === 0 ? <Empty emoji="📒" text="Öğretmen görüşmeleri, gözlemler, güçlü yönler ve gelişim alanları burada birikir." /> : (
        <div className="timeline">
          {notes.map((n) => {
            const c = CATS.find((x) => x.key === n.category)!;
            return (
              <div key={n.id} className="tl-item">
                <div className="tl-dot">{c.emoji}</div>
                <div className="card">
                  <div className="note-head">
                    <b>{c.label}</b>
                    <span className="muted small">{fmtDate(n.date)} · {n.author}</span>
                    <button className="icon-btn small" onClick={() => confirm('Silinsin mi?') && removeItem('devNotes', n.id)}>🗑️</button>
                  </div>
                  <p className="pre">{n.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {noteOpen && <Modal title="Gelişim notu" onClose={() => setNoteOpen(false)}><DevNoteForm onDone={() => setNoteOpen(false)} /></Modal>}
      {intOpen && <Modal title="İlgi alanı değerlendirmesi" onClose={() => setIntOpen(false)}><InterestForm onDone={() => setIntOpen(false)} /></Modal>}
    </div>
  );
}

function DevNoteForm({ onDone }: { onDone: () => void }) {
  const { child } = useChildCtx();
  const { addDevNote } = useStore();
  const [category, setCategory] = useState<DevCategory>('akademik');
  const [author, setAuthor] = useState('Anne / Baba');
  const [date, setDate] = useState(today());
  const [text, setText] = useState('');
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { addDevNote({ childId: child.id, category, author, date, text }); onDone(); } }}>
      <div className="chips">{CATS.map((c) => <button type="button" key={c.key} className={'chip' + (category === c.key ? ' on' : '')} onClick={() => setCategory(c.key)}>{c.emoji} {c.label}</button>)}</div>
      <div className="row">
        <label>Yazan<input value={author} onChange={(e) => setAuthor(e.target.value)} /></label>
        <label>Tarih<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </div>
      <label>Not<textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Gözlem, öğretmen görüşmesi, güçlü yönler, hedefler…" required /></label>
      <button className="btn primary wide" type="submit">Kaydet</button>
    </form>
  );
}

function InterestForm({ onDone }: { onDone: () => void }) {
  const { child } = useChildCtx();
  const { addInterest } = useStore();
  const [area, setArea] = useState(INTEREST_AREAS[0]);
  const [custom, setCustom] = useState('');
  const [level, setLevel] = useState(4);
  const [note, setNote] = useState('');
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); addInterest({ childId: child.id, date: today(), area: custom.trim() || area.area, emoji: custom.trim() ? '⭐' : area.emoji, level, note }); onDone(); }}>
      <div className="chips">{INTEREST_AREAS.map((a) => <button type="button" key={a.area} className={'chip' + (area.area === a.area && !custom ? ' on' : '')} onClick={() => { setArea(a); setCustom(''); }}>{a.emoji} {a.area}</button>)}</div>
      <label>…veya başka bir alan<input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Örn. Lego, Formula 1, Uçak modelleri" /></label>
      <div className="field-label">İlgi düzeyi</div>
      <div className="level big">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className={n <= level ? 'on' : ''} onClick={() => setLevel(n)}>🚗</button>)}</div>
      <label>Gözlem<textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Neler yapıyor, neyi seviyor, nasıl destekleyebiliriz?" /></label>
      <button className="btn primary wide" type="submit">Kaydet</button>
    </form>
  );
}
