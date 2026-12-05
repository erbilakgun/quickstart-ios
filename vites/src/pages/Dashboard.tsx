import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore, subjectKey, childSubjects, subjectOf } from '../store';
import { useChildCtx } from '../components/Layout';
import { Bars, Empty, Modal, Progress, Stat } from '../components/ui';
import { LogForm } from '../components/LogForm';
import { stageOf } from '../data/curriculum';
import { GEARS } from '../data/emojis';
import { addDays, dayName, fmtMin, fmtShort, gearFor, minutesBetween, streak, today } from '../utils';

export function Dashboard() {
  const { child } = useChildCtx();
  const { data } = useStore();
  const [open, setOpen] = useState(false);
  const logs = data.logs.filter((l) => l.childId === child.id);
  const t = today();
  const todayMin = minutesBetween(logs, t, t);
  const weekMin = minutesBetween(logs, addDays(t, -6), t);
  const gear = gearFor(weekMin);
  const gearIdx = GEARS.findIndex((g) => g.gear === gear.gear);
  const s = streak(logs);
  const week = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)).map((d) => ({
    label: dayName(d),
    value: minutesBetween(logs, d, d),
  }));
  const recent = [...logs].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id)).slice(0, 5);
  const exams = data.exams.filter((e) => e.childId === child.id);
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

  return (
    <div className="page">
      <section className="hero card">
        <div>
          <p className="muted">{hello},</p>
          <h1>{child.name.split(' ')[0]} {child.avatar}</h1>
          <p className="muted">{stageOf(child.grade).emoji} {stageOf(child.grade).name} · {child.grade}. sınıf</p>
          <button className="btn primary" onClick={() => setOpen(true)}>📝 Bugünkü çalışmamı yaz</button>
        </div>
        <div className="gauge" title="Haftalık çalışmaya göre vites">
          <div className="gauge-ring" style={{ ['--p' as string]: `${(gearIdx / (GEARS.length - 1)) * 100}` }}>
            <div className="gauge-inner">
              <div className="gauge-gear">{gear.gear}</div>
              <div className="gauge-label">{gear.label}</div>
            </div>
          </div>
          {gearIdx < GEARS.length - 1 && (
            <small className="muted">Sonraki vitese {fmtMin(GEARS[gearIdx + 1].min - weekMin)} kaldı</small>
          )}
        </div>
      </section>

      <section className="stats">
        <Stat emoji="⏱️" label="Bugün" value={fmtMin(todayMin)} hint={`Hedef ${child.dailyGoalMin} dk`} />
        <Stat emoji="🔥" label="Seri" value={`${s} gün`} hint="Üst üste çalışılan gün" />
        <Stat emoji="📅" label="Bu hafta" value={fmtMin(weekMin)} />
        <Stat emoji="🏁" label="Deneme" value={exams.length} hint="Toplam deneme sınavı" />
      </section>
      <div className="card">
        <div className="card-head"><h3>Günlük hedef</h3><span className="muted">{todayMin}/{child.dailyGoalMin} dk</span></div>
        <Progress value={(todayMin / child.dailyGoalMin) * 100} />
        {todayMin >= child.dailyGoalMin && <p className="win">🏆 Bugünkü hedef tamam! Harika sürüş!</p>}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>Son 7 gün</h3><span className="muted">dakika</span></div>
          <Bars data={week} unit=" dk" />
        </div>
        <div className="card">
          <div className="card-head"><h3>Son çalışmalar</h3><Link to="gunluk" className="link-btn">Tümü →</Link></div>
          {recent.length === 0 ? (
            <Empty emoji="🚗" text="Henüz kayıt yok. İlk çalışmanı yazarak motoru çalıştır!" />
          ) : (
            <ul className="list">
              {recent.map((l) => (
                <li key={l.id}>
                  <span className="list-emoji">{subjectOf(data, l.subjectId)?.emoji}</span>
                  <div className="grow">
                    <b>{subjectOf(data, l.subjectId)?.name}</b> {l.topic && <span className="muted">· {l.topic}</span>}
                    <div className="muted small">{fmtShort(l.date)} · {l.minutes} dk {l.mood} {l.stickers.join('')}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-head"><h3>{child.grade}. sınıf derslerim</h3><Link to="dersler" className="link-btn">Tüm sınıflar →</Link></div>
        <div className="subject-grid">
          {childSubjects(data, child.id, child.grade).map((sub) => {
            const stickers = data.subjectStickers[subjectKey(child.id, child.grade, sub.id)] ?? [];
            return (
              <Link key={sub.id} to={`ders/${child.grade}/${sub.id}`} className="subject-tile" style={{ ['--c' as string]: sub.color }}>
                <span className="subject-emoji">{sub.emoji}</span>
                <span className="subject-name">{sub.name}</span>
                {stickers.length > 0 && <span className="subject-stickers">{stickers.slice(0, 5).join('')}</span>}
              </Link>
            );
          })}
        </div>
      </div>

      {open && (
        <Modal title="Bugünkü çalışma" onClose={() => setOpen(false)}>
          <LogForm child={child} onDone={() => setOpen(false)} />
        </Modal>
      )}
    </div>
  );
}
