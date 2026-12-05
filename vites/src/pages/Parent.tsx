import { Link } from 'react-router-dom';
import { useStore, subjectKey, childSubjects, subjectOf, topicsOf } from '../store';
import { themeOf, THEMES } from '../data/themes';
import { themeStyle } from '../components/Layout';
import { Bars, Empty, Progress } from '../components/ui';
import { HeroPhotoCard } from '../components/HeroPhotoCard';
import { templateOf } from '../data/curriculum';
import { addDays, dayName, fmtDate, fmtMin, gearFor, minutesBetween, streak, today, totalNet } from '../utils';

// Aile paneli: ebeveynler tüm çocukların gelişimini tek ekranda izler.
export function Parent() {
  const { data } = useStore();
  const t = today();

  return (
    <div className="landing parent" style={themeStyle(THEMES[0])}>
      <div className="page wide">
        <div className="page-head">
          <div>
            <Link to="/" className="link-btn">← Profiller</Link>
            <h1>👨‍👩‍👦 Aile Paneli</h1>
            <p className="muted">Tüm çocukların haftalık çalışma, konu ilerlemesi ve deneme sonuçları.</p>
          </div>
          <Link to="/yeni" className="btn primary">+ Çocuk ekle</Link>
        </div>
        <HeroPhotoCard />
        {data.children.length === 0 && <Empty emoji="🚗" text="Henüz profil yok." />}
        {data.children.map((c) => {
          const th = themeOf(c.themeId);
          const logs = data.logs.filter((l) => l.childId === c.id);
          const week = minutesBetween(logs, addDays(t, -6), t);
          const lastWeek = minutesBetween(logs, addDays(t, -13), addDays(t, -7));
          const subj = childSubjects(data, c.id, c.grade);
          const perSubject = subj.map((s) => ({
            label: s.emoji,
            value: logs.filter((l) => l.grade === c.grade && l.subjectId === s.id && l.date >= addDays(t, -29)).reduce((a, l) => a + l.minutes, 0),
            color: s.color,
          }));
          let all = 0, done = 0;
          subj.forEach((s) => {
            const key = subjectKey(c.id, c.grade, s.id);
            const tops = topicsOf(data, c.id, c.grade, s.id);
            all += tops.length;
            done += tops.filter((tp) => data.topicStatus[key]?.[tp] === 'done').length;
          });
          const exams = data.exams.filter((e) => e.childId === c.id).sort((a, b) => b.date.localeCompare(a.date));
          const lastExam = exams[0];
          const lastNote = data.devNotes.filter((n) => n.childId === c.id).sort((a, b) => b.date.localeCompare(a.date))[0];
          const days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)).map((d) => ({ label: dayName(d), value: minutesBetween(logs, d, d), color: th.vars.primary }));
          return (
            <div key={c.id} className="card parent-card" style={{ borderTop: `6px solid ${th.vars.primary}` }}>
              <div className="card-head">
                <div className="me">
                  <div className="me-avatar" style={{ background: th.vars.bg2 }}>{c.avatar}</div>
                  <div>
                    <div className="me-name">{c.name}</div>
                    <div className="me-sub">{c.grade}. sınıf {c.school && `· ${c.school}`} · Tema: {th.emoji} {th.name}</div>
                  </div>
                </div>
                <Link to={`/c/${c.id}`} className="btn">Profile git →</Link>
              </div>
              <div className="stats">
                <div className="mini"><b>{fmtMin(week)}</b><span>Bu hafta {lastWeek > 0 && <em className={week >= lastWeek ? 'up' : 'down'}>{week >= lastWeek ? '▲' : '▼'}</em>}</span></div>
                <div className="mini"><b>{streak(logs)} gün</b><span>Seri 🔥</span></div>
                <div className="mini"><b>{gearFor(week).label}</b><span>Vites</span></div>
                <div className="mini"><b>{lastExam ? totalNet(lastExam.results, templateOf(lastExam.type).wrongPenalty) : '—'}</b><span>Son deneme neti</span></div>
              </div>
              <div className="grid-2">
                <div>
                  <div className="field-label">Son 7 gün (dk)</div>
                  <Bars data={days} />
                </div>
                <div>
                  <div className="field-label">Son 30 gün ders dağılımı (dk)</div>
                  <Bars data={perSubject} />
                </div>
              </div>
              <div className="field-label">{c.grade}. sınıf konu ilerlemesi: {done}/{all}</div>
              <Progress value={all ? (done / all) * 100 : 0} color={th.vars.primary} />
              {lastNote && (
                <p className="muted small">📒 Son gelişim notu ({fmtDate(lastNote.date)}): {lastNote.text.slice(0, 140)}{lastNote.text.length > 140 && '…'}</p>
              )}
              {logs.length > 0 && (() => {
                const l = [...logs].sort((a, b) => b.date.localeCompare(a.date))[0];
                return <p className="muted small">📝 Son çalışma: {fmtDate(l.date)} · {subjectOf(data, l.subjectId)?.emoji} {subjectOf(data, l.subjectId)?.name} · {l.minutes} dk</p>;
              })()}
            </div>
          );
        })}
      </div>
    </div>
  );
}
