import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore, subjectKey } from '../store';
import { useChildCtx } from '../components/Layout';
import { EmojiPicker, Empty, Modal, Progress } from '../components/ui';
import { LogForm } from '../components/LogForm';
import { STAGES, SUBJECTS, baseTopics, subjectsFor } from '../data/curriculum';
import type { Grade, TopicStatus } from '../types';
import { fmtDate, fmtMin } from '../utils';

const STATUS: { key: TopicStatus; label: string; emoji: string }[] = [
  { key: 'todo', label: 'Başlanmadı', emoji: '🅿️' },
  { key: 'learning', label: 'Çalışıyorum', emoji: '🚗' },
  { key: 'done', label: 'Öğrendim', emoji: '🏁' },
];
const nextStatus = (s: TopicStatus): TopicStatus => (s === 'todo' ? 'learning' : s === 'learning' ? 'done' : 'todo');

export function Subjects() {
  const { child } = useChildCtx();
  const { data } = useStore();
  const [grade, setGrade] = useState<Grade>(child.grade);

  return (
    <div className="page">
      <h1>📚 Dersler</h1>
      <p className="muted">Birinci sınıftan liseye kadar tüm eğitim yolculuğu. Sınıf seçerek geçmiş ve gelecek yılların derslerine bakabilirsin.</p>
      <div className="stage-row">
        {STAGES.map((st) => (
          <div key={st.name} className="stage">
            <div className="stage-name">{st.emoji} {st.name}</div>
            <div className="chips">
              {st.grades.map((g) => (
                <button key={g} className={'chip grade' + (g === grade ? ' on' : '') + (g === child.grade ? ' current' : '')} onClick={() => setGrade(g)}>
                  {g}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="subject-grid large">
        {subjectsFor(grade).map((sub) => {
          const key = subjectKey(child.id, grade, sub.id);
          const topics = [...baseTopics(grade, sub.id), ...(data.customTopics[key] ?? [])];
          const done = topics.filter((tp) => data.topicStatus[key]?.[tp] === 'done').length;
          const stickers = data.subjectStickers[key] ?? [];
          return (
            <Link key={sub.id} to={`../ders/${grade}/${sub.id}`} relative="path" className="subject-tile" style={{ ['--c' as string]: sub.color }}>
              <span className="subject-emoji">{sub.emoji}</span>
              <span className="subject-name">{sub.name}</span>
              <span className="muted small">{done}/{topics.length} konu</span>
              <Progress value={topics.length ? (done / topics.length) * 100 : 0} color={sub.color} />
              {stickers.length > 0 && <span className="subject-stickers">{stickers.slice(0, 6).join('')}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function SubjectDetail() {
  const { child } = useChildCtx();
  const params = useParams();
  const nav = useNavigate();
  const grade = Number(params.grade) as Grade;
  const sub = SUBJECTS[params.subjectId ?? ''];
  const { data, setTopicStatus, setStickers, addCustomTopic, removeItem } = useStore();
  const [picker, setPicker] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [newTopic, setNewTopic] = useState('');
  if (!sub) return <Empty emoji="🚧" text="Ders bulunamadı." />;

  const key = subjectKey(child.id, grade, sub.id);
  const topics = [...baseTopics(grade, sub.id), ...(data.customTopics[key] ?? [])];
  const status = data.topicStatus[key] ?? {};
  const stickers = data.subjectStickers[key] ?? [];
  const done = topics.filter((tp) => status[tp] === 'done').length;
  const logs = data.logs.filter((l) => l.childId === child.id && l.grade === grade && l.subjectId === sub.id).sort((a, b) => b.date.localeCompare(a.date));
  const total = logs.reduce((s, l) => s + l.minutes, 0);
  const grades = data.grades.filter((g) => g.childId === child.id && g.grade === grade && g.subjectId === sub.id);

  return (
    <div className="page">
      <button className="link-btn" onClick={() => nav(-1)}>← Geri</button>
      <section className="subject-hero" style={{ ['--c' as string]: sub.color }}>
        <div className="subject-hero-emoji">{sub.emoji}</div>
        <div className="grow">
          <h1>{sub.name}</h1>
          <p>{grade}. sınıf · {done}/{topics.length} konu öğrenildi · {fmtMin(total)} çalışıldı</p>
          <Progress value={topics.length ? (done / topics.length) * 100 : 0} color="#fff" />
        </div>
        <button className="btn light" onClick={() => setLogOpen(true)}>📝 Çalışma ekle</button>
      </section>

      <div className="card sticker-board">
        <div className="card-head">
          <h3>🚗 Ders çıkartmalarım</h3>
          <div>
            <button className="link-btn" onClick={() => setPicker((p) => !p)}>{picker ? 'Kapat' : '+ Çıkartma ekle'}</button>
          </div>
        </div>
        {stickers.length === 0 ? (
          <p className="muted">Bu ders sayfasını en sevdiğin arabalarla süsle! Çıkartmaya dokunursan kaldırılır.</p>
        ) : (
          <div className="sticker-row">
            {stickers.map((s, i) => (
              <button key={i} className="sticker" title="Kaldır" onClick={() => setStickers(key, stickers.filter((_, j) => j !== i))}>
                {s}
              </button>
            ))}
          </div>
        )}
        {picker && <EmojiPicker onPick={(e) => stickers.length < 30 && setStickers(key, [...stickers, e])} />}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>Konular</h3><span className="muted small">Dokun: 🅿️ → 🚗 → 🏁</span></div>
          <ul className="topics">
            {topics.map((tp, i) => {
              const st = status[tp] ?? 'todo';
              const meta = STATUS.find((s) => s.key === st)!;
              const minutes = logs.filter((l) => l.topic === tp).reduce((s, l) => s + l.minutes, 0);
              return (
                <li key={tp} className={'topic ' + st}>
                  <button className="topic-btn" onClick={() => setTopicStatus(key, tp, nextStatus(st))} title={meta.label}>
                    <span className="topic-num">{i + 1}</span>
                    <span className="grow">{tp}{minutes > 0 && <small className="muted"> · {minutes} dk</small>}</span>
                    <span className="topic-status">{meta.emoji} <small>{meta.label}</small></span>
                  </button>
                </li>
              );
            })}
          </ul>
          <form className="inline-form" onSubmit={(e) => { e.preventDefault(); if (newTopic.trim()) { addCustomTopic(key, newTopic.trim()); setNewTopic(''); } }}>
            <input value={newTopic} onChange={(e) => setNewTopic(e.target.value)} placeholder="Yeni konu ekle…" />
            <button className="btn" type="submit">Ekle</button>
          </form>
        </div>
        <div>
          <div className="card">
            <div className="card-head"><h3>Çalışma notlarım</h3><span className="muted">{logs.length} kayıt</span></div>
            {logs.length === 0 ? (
              <Empty emoji="📝" text="Bu derste henüz not yok." />
            ) : (
              <ul className="notes">
                {logs.map((l) => (
                  <li key={l.id} className="note">
                    <div className="note-head">
                      <b>{fmtDate(l.date)}</b>
                      <span className="muted small">{l.minutes} dk {l.mood}</span>
                      <button className="icon-btn small" onClick={() => confirm('Silinsin mi?') && removeItem('logs', l.id)} aria-label="Sil">🗑️</button>
                    </div>
                    {l.topic && <div className="tag">{l.topic}</div>}
                    {l.note && <p>{l.note}</p>}
                    {l.stickers.length > 0 && <div className="sticker-line">{l.stickers.join(' ')}</div>}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="card">
            <div className="card-head"><h3>Okul notları</h3><Link to="../../../notlar" relative="path" className="link-btn">Karne →</Link></div>
            {grades.length === 0 ? <p className="muted">Henüz not girilmedi.</p> : (
              <div className="chips">
                {grades.map((g) => <span key={g.id} className="chip on">{g.term}. dönem {g.kind}: <b>{g.score}</b></span>)}
              </div>
            )}
          </div>
        </div>
      </div>

      {logOpen && (
        <Modal title={`${sub.emoji} ${sub.name} çalışması`} onClose={() => setLogOpen(false)}>
          <LogForm child={child} grade={grade} subjectId={sub.id} onDone={() => setLogOpen(false)} />
        </Modal>
      )}
    </div>
  );
}
