import { useState } from 'react';
import { useStore } from '../store';
import { useChildCtx } from '../components/Layout';
import { Empty, Modal } from '../components/ui';
import { LogForm } from '../components/LogForm';
import { SUBJECTS } from '../data/curriculum';
import { addDays, fmtDate, fmtMin, toISO, today } from '../utils';

export function Journal() {
  const { child } = useChildCtx();
  const { data, removeItem } = useStore();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const logs = data.logs.filter((l) => l.childId === child.id);
  const shown = logs.filter((l) => !filter || l.subjectId === filter).sort((a, b) => b.date.localeCompare(a.date));
  const byDate = shown.reduce<Record<string, typeof shown>>((acc, l) => ((acc[l.date] ??= []).push(l), acc), {});
  const usedSubjects = [...new Set(logs.map((l) => l.subjectId))];

  // Son 12 haftanın ısı haritası
  const end = today();
  const startD = new Date(addDays(end, -83) + 'T12:00:00');
  startD.setDate(startD.getDate() - ((startD.getDay() + 6) % 7)); // pazartesiye hizala
  const start = toISO(startD);
  const perDay: Record<string, number> = {};
  logs.forEach((l) => (perDay[l.date] = (perDay[l.date] ?? 0) + l.minutes));
  const cells: string[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) cells.push(d);
  const level = (m: number) => (m === 0 ? 0 : m < child.dailyGoalMin / 2 ? 1 : m < child.dailyGoalMin ? 2 : m < child.dailyGoalMin * 1.5 ? 3 : 4);

  return (
    <div className="page">
      <div className="page-head">
        <h1>📝 Çalışma Günlüğü</h1>
        <button className="btn primary" onClick={() => setOpen(true)}>+ Yeni kayıt</button>
      </div>

      <div className="card">
        <div className="card-head"><h3>Son 12 hafta</h3><span className="muted small">Koyu kare = hedefe ulaşılan gün</span></div>
        <div className="heatmap">
          {cells.map((d) => (
            <div key={d} className={`hm l${level(perDay[d] ?? 0)}`} title={`${fmtDate(d)}: ${perDay[d] ?? 0} dk`} />
          ))}
        </div>
      </div>

      <div className="chips">
        <button className={'chip' + (!filter ? ' on' : '')} onClick={() => setFilter('')}>Tümü</button>
        {usedSubjects.map((s) => (
          <button key={s} className={'chip' + (filter === s ? ' on' : '')} onClick={() => setFilter(s)}>{SUBJECTS[s]?.emoji} {SUBJECTS[s]?.name}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <Empty emoji="🛣️" text="Günlük boş. Her gün çalıştığın dersi ve notlarını buraya yaz.">
          <button className="btn primary" onClick={() => setOpen(true)}>İlk kaydı ekle</button>
        </Empty>
      ) : (
        Object.entries(byDate).map(([date, items]) => (
          <div key={date} className="day-group">
            <div className="day-title">
              <b>{fmtDate(date)}</b>
              <span className="muted">{fmtMin(items.reduce((s, l) => s + l.minutes, 0))}</span>
            </div>
            {items.map((l) => {
              const sub = SUBJECTS[l.subjectId];
              return (
                <div key={l.id} className="card log" style={{ ['--c' as string]: sub?.color }}>
                  <div className="log-emoji">{sub?.emoji}</div>
                  <div className="grow">
                    <div className="note-head">
                      <b>{sub?.name}</b>
                      <span className="muted small">{l.grade}. sınıf · {l.minutes} dk · {l.mood}</span>
                      <button className="icon-btn small" onClick={() => confirm('Silinsin mi?') && removeItem('logs', l.id)} aria-label="Sil">🗑️</button>
                    </div>
                    {l.topic && <div className="tag">{l.topic}</div>}
                    {l.note && <p className="pre">{l.note}</p>}
                    {l.stickers.length > 0 && <div className="sticker-line">{l.stickers.join(' ')}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        ))
      )}

      {open && (
        <Modal title="Yeni çalışma kaydı" onClose={() => setOpen(false)}>
          <LogForm child={child} onDone={() => setOpen(false)} />
        </Modal>
      )}
    </div>
  );
}
