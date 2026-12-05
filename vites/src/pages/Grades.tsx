import { useState } from 'react';
import { useStore } from '../store';
import { useChildCtx } from '../components/Layout';
import { Empty, Modal, ConfirmButton } from '../components/ui';
import { SUBJECTS, subjectsFor } from '../data/curriculum';
import type { Grade } from '../types';
import { today } from '../utils';

const KINDS = ['1. Yazılı', '2. Yazılı', '3. Yazılı', 'Proje', 'Performans 1', 'Performans 2', 'Dönem Sonu'];

const scoreClass = (n: number) => (n >= 85 ? 'great' : n >= 70 ? 'good' : n >= 50 ? 'ok' : 'low');

export function Grades() {
  const { child } = useChildCtx();
  const { data, removeItem } = useStore();
  const [grade, setGrade] = useState<Grade>(child.grade);
  const [open, setOpen] = useState(false);
  const mine = data.grades.filter((g) => g.childId === child.id && g.grade === grade);
  const subjects = subjectsFor(grade);
  const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);

  return (
    <div className="page">
      <div className="page-head">
        <h1>🎓 Karne & Okul Notları</h1>
        <button className="btn primary" onClick={() => setOpen(true)}>+ Not ekle</button>
      </div>
      <div className="chips">
        {Array.from({ length: 12 }, (_, i) => (i + 1) as Grade).map((g) => (
          <button key={g} className={'chip grade' + (g === grade ? ' on' : '') + (g === child.grade ? ' current' : '')} onClick={() => setGrade(g)}>{g}</button>
        ))}
      </div>
      {grade <= 3 && <p className="muted">ℹ️ İlkokul 1-3. sınıflarda karnede not yerine öğretmen görüşü kullanılır; burada isteğe bağlı değerlendirmeler tutulabilir.</p>}

      {mine.length === 0 ? (
        <Empty emoji="🎓" text={`${grade}. sınıf için henüz not girilmedi.`} />
      ) : (
        [1, 2].map((term) => {
          const tg = mine.filter((g) => g.term === term);
          if (!tg.length) return null;
          const subAvgs = subjects.map((s) => ({ s, a: avg(tg.filter((g) => g.subjectId === s.id).map((g) => g.score)) })).filter((x) => x.a !== null);
          const overall = avg(subAvgs.map((x) => x.a!));
          return (
            <div key={term} className="card">
              <div className="card-head"><h3>{term}. Dönem</h3>{overall !== null && <span className={'score ' + scoreClass(overall)}>Ortalama {overall}</span>}</div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Ders</th><th>Notlar</th><th>Ortalama</th></tr></thead>
                  <tbody>
                    {subAvgs.map(({ s, a }) => (
                      <tr key={s.id}>
                        <td>{s.emoji} {s.name}</td>
                        <td>
                          <div className="chips">
                            {tg.filter((g) => g.subjectId === s.id).map((g) => (
                              <ConfirmButton key={g.id} className={'chip score ' + scoreClass(g.score)} title="Silmek için iki kez tıkla" ask={<>Silinsin mi? ✓</>} onConfirm={() => removeItem('grades', g.id)}>
                                {g.kind}: <b>{g.score}</b>
                              </ConfirmButton>
                            ))}
                          </div>
                        </td>
                        <td><span className={'score ' + scoreClass(a!)}>{a}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })
      )}

      {open && (
        <Modal title="Okul notu ekle" onClose={() => setOpen(false)}>
          <GradeForm grade={grade} onDone={() => setOpen(false)} />
        </Modal>
      )}
    </div>
  );
}

function GradeForm({ grade, onDone }: { grade: Grade; onDone: () => void }) {
  const { child } = useChildCtx();
  const { addGrade } = useStore();
  const subjects = subjectsFor(grade);
  const [subjectId, setSubjectId] = useState(subjects[0].id);
  const [term, setTerm] = useState<1 | 2>(new Date().getMonth() >= 1 && new Date().getMonth() < 8 ? 2 : 1);
  const [kind, setKind] = useState(KINDS[0]);
  const [score, setScore] = useState(85);
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); addGrade({ childId: child.id, grade, term, subjectId, kind, score, date: today() }); onDone(); }}>
      <label>Ders
        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
          {subjects.map((s) => <option key={s.id} value={s.id}>{SUBJECTS[s.id].emoji} {s.name}</option>)}
        </select>
      </label>
      <div className="row">
        <label>Dönem
          <select value={term} onChange={(e) => setTerm(Number(e.target.value) as 1 | 2)}>
            <option value={1}>1. Dönem</option><option value={2}>2. Dönem</option>
          </select>
        </label>
        <label>Tür
          <select value={kind} onChange={(e) => setKind(e.target.value)}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
        </label>
      </div>
      <label>Puan: <b>{score}</b>
        <input type="range" min={0} max={100} value={score} onChange={(e) => setScore(Number(e.target.value))} />
      </label>
      <button className="btn primary wide" type="submit">Kaydet</button>
    </form>
  );
}
