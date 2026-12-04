import { useState } from 'react';
import type { Child, Grade } from '../types';
import { useStore, subjectKey } from '../store';
import { baseTopics, subjectsFor } from '../data/curriculum';
import { MOODS } from '../data/emojis';
import { today } from '../utils';
import { EmojiPicker } from './ui';

export function LogForm({ child, grade, subjectId, onDone }: { child: Child; grade?: Grade; subjectId?: string; onDone: () => void }) {
  const { data, addLog } = useStore();
  const g = grade ?? child.grade;
  const subjects = subjectsFor(g);
  const [subj, setSubj] = useState(subjectId ?? subjects[0]?.id);
  const [date, setDate] = useState(today());
  const [minutes, setMinutes] = useState(30);
  const [topic, setTopic] = useState('');
  const [note, setNote] = useState('');
  const [mood, setMood] = useState('😊');
  const [stickers, setStickers] = useState<string[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const topics = [...baseTopics(g, subj), ...(data.customTopics[subjectKey(child.id, g, subj)] ?? [])];

  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        addLog({ childId: child.id, date, grade: g, subjectId: subj, topic: topic || undefined, minutes, note, mood, stickers });
        onDone();
      }}
    >
      <div className="row">
        <label>
          Ders
          <select value={subj} onChange={(e) => { setSubj(e.target.value); setTopic(''); }} disabled={!!subjectId}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
          </select>
        </label>
        <label>
          Tarih
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      <label>
        Konu
        <select value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">— Konu seç (isteğe bağlı) —</option>
          {topics.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label>
        Süre: <b>{minutes} dk</b>
        <input type="range" min={5} max={180} step={5} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
      </label>
      <label>
        Bugün ne öğrendim? 📝
        <textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Çalıştığın konuyu, zorlandığın yerleri, öğrendiklerini yaz…" />
      </label>
      <div className="field-label">Nasıl hissettim?</div>
      <div className="chips">
        {MOODS.map((m) => (
          <button type="button" key={m.emoji} className={'chip' + (mood === m.emoji ? ' on' : '')} onClick={() => setMood(m.emoji)}>
            {m.emoji} {m.label}
          </button>
        ))}
      </div>
      <div className="field-label">
        Çıkartmalar {stickers.length > 0 && <span className="sticker-line">{stickers.join(' ')}</span>}
        <button type="button" className="link-btn" onClick={() => setShowPicker((s) => !s)}>{showPicker ? 'Kapat' : '+ Ekle'}</button>
        {stickers.length > 0 && <button type="button" className="link-btn" onClick={() => setStickers([])}>Temizle</button>}
      </div>
      {showPicker && <EmojiPicker onPick={(e) => setStickers((s) => (s.length < 12 ? [...s, e] : s))} />}
      <button className="btn primary wide" type="submit">🏁 Kaydet</button>
    </form>
  );
}
