import { useState } from 'react';
import { useStore } from '../store';
import { useChildCtx } from '../components/Layout';
import { Empty, LineChart, Modal } from '../components/ui';
import { EXAM_TEMPLATES, defaultExamType, templateOf } from '../data/curriculum';
import type { ExamResult, ExamType } from '../types';
import { fmtDate, fmtShort, net, today, totalNet } from '../utils';

export function Exams() {
  const { child } = useChildCtx();
  const { data, removeItem } = useStore();
  const [open, setOpen] = useState(false);
  const exams = data.exams.filter((e) => e.childId === child.id).sort((a, b) => a.date.localeCompare(b.date));
  const types = [...new Set(exams.map((e) => e.type))];
  const [type, setType] = useState<ExamType>(types[0] ?? defaultExamType(child.grade));
  const ofType = exams.filter((e) => e.type === type);
  const tpl = templateOf(type);
  const points = ofType.map((e) => ({ label: fmtShort(e.date), value: totalNet(e.results, tpl.wrongPenalty) }));
  const best = points.length ? Math.max(...points.map((p) => p.value)) : 0;
  const last = points.at(-1)?.value ?? 0;
  const prev = points.at(-2)?.value;

  // Ders bazında ortalama net
  const avgBySection = tpl.sections.map((s) => {
    const rs = ofType.map((e) => e.results.find((r) => r.label === s.label)).filter(Boolean) as ExamResult[];
    const avg = rs.length ? rs.reduce((a, r) => a + net(r, tpl.wrongPenalty), 0) / rs.length : 0;
    return { ...s, avg: Math.round(avg * 10) / 10 };
  });

  return (
    <div className="page">
      <div className="page-head">
        <h1>🏁 Deneme Sınavları</h1>
        <button className="btn primary" onClick={() => setOpen(true)}>+ Deneme ekle</button>
      </div>
      <p className="muted">Belirli dönemlerde haftada bir deneme önerilir (ör. LGS / YKS hazırlık yıllarında). Netler otomatik hesaplanır.</p>

      <div className="chips">
        {EXAM_TEMPLATES.map((t) => (
          <button key={t.type} className={'chip' + (type === t.type ? ' on' : '')} onClick={() => setType(t.type)}>{t.label}</button>
        ))}
      </div>

      {ofType.length === 0 ? (
        <Empty emoji="🏎️" text="Bu türde henüz deneme yok. İlk denemeyi ekleyince gelişim grafiği burada görünecek." />
      ) : (
        <>
          <section className="stats">
            <div className="card stat"><div className="stat-emoji">🏆</div><div><div className="stat-value">{best}</div><div className="stat-label">En iyi net</div></div></div>
            <div className="card stat"><div className="stat-emoji">🚀</div><div><div className="stat-value">{last}</div><div className="stat-label">Son net</div>{prev !== undefined && <div className={'stat-hint ' + (last >= prev ? 'up' : 'down')}>{last >= prev ? '▲' : '▼'} {Math.abs(Math.round((last - prev) * 100) / 100)}</div>}</div></div>
            <div className="card stat"><div className="stat-emoji">🏁</div><div><div className="stat-value">{ofType.length}</div><div className="stat-label">Deneme</div></div></div>
          </section>
          <div className="card">
            <div className="card-head"><h3>Toplam net gelişimi</h3></div>
            <LineChart points={points} />
          </div>
          <div className="card">
            <div className="card-head"><h3>Ders bazında ortalama net</h3></div>
            <div className="section-avgs">
              {avgBySection.map((s) => (
                <div key={s.label} className="section-avg">
                  <span>{s.label}</span>
                  <div className="progress"><div className="progress-fill" style={{ width: `${(s.avg / s.questions) * 100}%` }} /></div>
                  <b>{s.avg}/{s.questions}</b>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h3>Tüm denemeler</h3></div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Tarih</th><th>Deneme</th>{tpl.sections.map((s) => <th key={s.label}>{s.label}</th>)}<th>Toplam</th><th /></tr>
                </thead>
                <tbody>
                  {[...ofType].reverse().map((e) => (
                    <tr key={e.id}>
                      <td>{fmtDate(e.date)}</td>
                      <td>{e.name}{e.note && <div className="muted small">{e.note}</div>}</td>
                      {tpl.sections.map((s) => {
                        const r = e.results.find((x) => x.label === s.label);
                        return <td key={s.label}>{r ? <><b>{Math.round(net(r, tpl.wrongPenalty) * 100) / 100}</b><div className="muted small">{r.correct}D {r.wrong}Y {r.blank}B</div></> : '—'}</td>;
                      })}
                      <td><b>{totalNet(e.results, tpl.wrongPenalty)}</b></td>
                      <td><button className="icon-btn small" onClick={() => confirm('Silinsin mi?') && removeItem('exams', e.id)}>🗑️</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {open && (
        <Modal title="Yeni deneme sınavı" onClose={() => setOpen(false)}>
          <ExamForm initialType={type} onDone={(t) => { setType(t); setOpen(false); }} />
        </Modal>
      )}
    </div>
  );
}

function ExamForm({ initialType, onDone }: { initialType: ExamType; onDone: (t: ExamType) => void }) {
  const { child } = useChildCtx();
  const { addExam } = useStore();
  const [type, setType] = useState<ExamType>(initialType);
  const [name, setName] = useState('');
  const [date, setDate] = useState(today());
  const [note, setNote] = useState('');
  const tpl = templateOf(type);
  const [rows, setRows] = useState<ExamResult[]>(() => tpl.sections.map((s) => ({ subjectId: s.subjectId, label: s.label, correct: 0, wrong: 0, blank: s.questions })));

  const changeType = (t: ExamType) => {
    setType(t);
    setRows(templateOf(t).sections.map((s) => ({ subjectId: s.subjectId, label: s.label, correct: 0, wrong: 0, blank: s.questions })));
  };
  const upd = (i: number, k: 'correct' | 'wrong', v: number) =>
    setRows((rs) => rs.map((r, j) => {
      if (j !== i) return r;
      const q = tpl.sections[i].questions;
      const next = { ...r, [k]: Math.max(0, Math.min(q, v || 0)) };
      if (next.correct + next.wrong > q) next[k === 'correct' ? 'wrong' : 'correct'] = q - next[k];
      next.blank = q - next.correct - next.wrong;
      return next;
    }));

  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); addExam({ childId: child.id, date, name: name || `${type} Denemesi`, type, grade: child.grade, results: rows, note }); onDone(type); }}>
      <div className="row">
        <label>Tür
          <select value={type} onChange={(e) => changeType(e.target.value as ExamType)}>
            {EXAM_TEMPLATES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
          </select>
        </label>
        <label>Tarih<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </div>
      <label>Deneme adı<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Örn. Yayınevi X — 3. Deneme" /></label>
      <div className="exam-rows">
        <div className="exam-row head"><span>Ders</span><span>Doğru</span><span>Yanlış</span><span>Boş</span><span>Net</span></div>
        {rows.map((r, i) => (
          <div key={r.label} className="exam-row">
            <span>{r.label} <small className="muted">({tpl.sections[i].questions})</small></span>
            <input type="number" min={0} value={r.correct} onChange={(e) => upd(i, 'correct', Number(e.target.value))} />
            <input type="number" min={0} value={r.wrong} onChange={(e) => upd(i, 'wrong', Number(e.target.value))} />
            <span className="muted">{r.blank}</span>
            <b>{Math.round(net(r, tpl.wrongPenalty) * 100) / 100}</b>
          </div>
        ))}
        <div className="exam-row total"><span>Toplam net</span><span /><span /><span /><b>{totalNet(rows, tpl.wrongPenalty)}</b></div>
      </div>
      {tpl.wrongPenalty > 0 && <p className="muted small">{tpl.wrongPenalty} yanlış 1 doğruyu götürür.</p>}
      <label>Not<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Zorlanılan konular, süre yönetimi…" /></label>
      <button className="btn primary wide" type="submit">Kaydet</button>
    </form>
  );
}
