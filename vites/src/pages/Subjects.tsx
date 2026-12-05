import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore, subjectKey, childSubjects, subjectOf, topicsOf } from '../store';
import { useChildCtx } from '../components/Layout';
import { EmojiPicker, Empty, Modal, Progress, ConfirmButton } from '../components/ui';
import { LogForm } from '../components/LogForm';
import { CURRICULUM, STAGES, SUBJECTS } from '../data/curriculum';
import { ACTIVITIES, COLORS, ELECTIVES, inRange, type CatalogItem } from '../data/catalog';
import type { CustomSubject, Grade, TopicStatus } from '../types';
import { fmtDate, fmtMin } from '../utils';

const STATUS: { key: TopicStatus; label: string; emoji: string }[] = [
  { key: 'todo', label: 'Başlanmadı', emoji: '🅿️' },
  { key: 'learning', label: 'Çalışıyorum', emoji: '🚗' },
  { key: 'done', label: 'Öğrendim', emoji: '🏁' },
];
const nextStatus = (s: TopicStatus): TopicStatus => (s === 'todo' ? 'learning' : s === 'learning' ? 'done' : 'todo');
const norm = (x: string) => x.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const KIND_LABEL: Record<CustomSubject['kind'], string> = { seçmeli: 'Seçmeli', etkinlik: 'Kurs / Etkinlik', özel: 'Özel ders' };

interface Hit { grade: Grade; subjectId: string; subjectName: string; emoji: string; topic?: string }

export function Subjects() {
  const { child } = useChildCtx();
  const { data } = useStore();
  const [grade, setGrade] = useState<Grade>(child.grade);
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);

  // 1–12. sınıf tüm MEB dersleri + bu çocuğa eklenen dersler içinde arama
  const hits = useMemo<Hit[]>(() => {
    const n = norm(q.trim());
    if (n.length < 2) return [];
    const out: Hit[] = [];
    for (let g = 1 as Grade; g <= 12; g = (g + 1) as Grade) {
      for (const sub of childSubjects(data, child.id, g)) {
        if (norm(sub.name).includes(n)) out.push({ grade: g, subjectId: sub.id, subjectName: sub.name, emoji: sub.emoji });
        for (const tp of topicsOf(data, child.id, g, sub.id)) {
          if (norm(tp).includes(n)) out.push({ grade: g, subjectId: sub.id, subjectName: sub.name, emoji: sub.emoji, topic: tp });
        }
      }
    }
    return out;
  }, [q, data, child.id]);

  const subjects = childSubjects(data, child.id, grade);

  return (
    <div className="page">
      <div className="page-head">
        <h1>📚 Dersler</h1>
        <button className="btn primary" onClick={() => setAdding(true)}>+ Ders ekle</button>
      </div>
      <div className="search">
        <span aria-hidden>🔎</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ders veya konu ara… (ör. kesir, fotosentez, İnkılap)" aria-label="Ders veya konu ara" />
        {q && <button className="icon-btn" onClick={() => setQ('')} aria-label="Temizle">✕</button>}
      </div>

      {q.trim().length >= 2 ? (
        <div className="card">
          <div className="card-head"><h3>Arama sonuçları</h3><span className="muted">{hits.length} sonuç</span></div>
          {hits.length === 0 ? (
            <Empty emoji="🔍" text="Bulunamadı. Listede olmayan bir dersi “+ Ders ekle” ile, konuyu da ders sayfasından ekleyebilirsin." />
          ) : (
            <ul className="list hits">
              {hits.slice(0, 60).map((h, i) => (
                <li key={i}>
                  <Link to={`../ders/${h.grade}/${h.subjectId}`} relative="path" className="hit">
                    <span className="list-emoji">{h.emoji}</span>
                    <div className="grow">
                      <b>{h.topic ?? h.subjectName}</b>
                      <div className="muted small">{h.grade}. sınıf · {h.topic ? h.subjectName : 'Ders'}</div>
                    </div>
                    <span className="chip">{h.grade}. sınıf</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {hits.length > 60 && <p className="muted small">İlk 60 sonuç gösteriliyor; aramayı daralt.</p>}
        </div>
      ) : (
        <>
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
            {subjects.map((sub) => {
              const key = subjectKey(child.id, grade, sub.id);
              const topics = topicsOf(data, child.id, grade, sub.id);
              const done = topics.filter((tp) => data.topicStatus[key]?.[tp] === 'done').length;
              const stickers = data.subjectStickers[key] ?? [];
              const custom = data.customSubjects.find((c) => c.id === sub.id);
              return (
                <Link key={sub.id} to={`../ders/${grade}/${sub.id}`} relative="path" className="subject-tile" style={{ ['--c' as string]: sub.color }}>
                  <span className="subject-emoji">{sub.emoji}</span>
                  <span className="subject-name">{sub.name}</span>
                  {custom && <span className="kind-badge">{KIND_LABEL[custom.kind]}</span>}
                  <span className="muted small">{done}/{topics.length} konu</span>
                  <Progress value={topics.length ? (done / topics.length) * 100 : 0} color={sub.color} />
                  {stickers.length > 0 && <span className="subject-stickers">{stickers.slice(0, 6).join('')}</span>}
                </Link>
              );
            })}
            <button className="subject-tile add-tile" onClick={() => setAdding(true)}>
              <span className="subject-emoji">➕</span>
              <span className="subject-name">Ders ekle</span>
              <span className="muted small">Seçmeli, kurs veya kendi dersin</span>
            </button>
          </div>
        </>
      )}

      {adding && (
        <Modal title={`${grade}. sınıfa ders ekle`} onClose={() => setAdding(false)}>
          <AddSubject grade={grade} onDone={() => setAdding(false)} />
        </Modal>
      )}
    </div>
  );
}

function AddSubject({ grade, onDone }: { grade: Grade; onDone: () => void }) {
  const { child } = useChildCtx();
  const { data, addCustomSubject } = useStore();
  const nav = useNavigate();
  const [tab, setTab] = useState<'seçmeli' | 'etkinlik' | 'meb' | 'özel'>('seçmeli');
  const [filter, setFilter] = useState('');
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🚗');
  const [color, setColor] = useState(COLORS[7]);
  const [topicsText, setTopicsText] = useState('');
  const [pickEmoji, setPickEmoji] = useState(false);

  const existing = new Set(childSubjects(data, child.id, grade).map((s) => norm(s.name)));
  const go = (id: string) => { onDone(); nav(`../ders/${grade}/${id}`, { relative: 'path' }); };
  const add = (it: { name: string; emoji: string; color: string }, kind: CustomSubject['kind'], topics: string[]) =>
    go(addCustomSubject({ childId: child.id, grade, name: it.name, emoji: it.emoji, color: it.color, kind }, topics).id);

  // Başka sınıflarda okutulan MEB dersleri (ör. 3. sınıfa Sosyal Bilgiler eklemek)
  const mebOthers = Object.keys(SUBJECTS)
    .filter((id) => !CURRICULUM[grade][id])
    .map((id) => {
      const gs = (Object.keys(CURRICULUM).map(Number) as Grade[]).filter((g) => CURRICULUM[g][id]);
      const nearest = gs.sort((a, b) => Math.abs(a - grade) - Math.abs(b - grade))[0];
      return { ...SUBJECTS[id], grades: gs, topics: nearest ? CURRICULUM[nearest][id] : [] };
    })
    .filter((x) => x.grades.length);

  const list = (items: (CatalogItem & { note?: string })[], kind: CustomSubject['kind']) => {
    const f = norm(filter);
    const shown = items.filter((it) => !f || norm(it.name).includes(f));
    return (
      <div className="catalog">
        {shown.map((it) => {
          const has = existing.has(norm(it.name));
          return (
            <div key={it.name} className="catalog-item" style={{ ['--c' as string]: it.color }}>
              <span className="catalog-emoji">{it.emoji}</span>
              <div className="grow">
                <b>{it.name}</b>
                <div className="muted small">{it.note ?? `${it.grades[0]}–${it.grades[1]}. sınıf`} · {it.topics.length} konu</div>
              </div>
              <button className="btn" disabled={has} onClick={() => add(it, kind, it.topics)}>{has ? '✓ Ekli' : '+ Ekle'}</button>
            </div>
          );
        })}
        {shown.length === 0 && <p className="muted">Bu sınıfa uygun sonuç yok. “Kendi dersim” sekmesinden ekleyebilirsin.</p>}
      </div>
    );
  };

  return (
    <div className="form">
      <div className="tabs wrap">
        {([['seçmeli', '🏫 Seçmeli (MEB)'], ['etkinlik', '🏎️ Kurs & Etkinlik'], ['meb', '📘 Diğer MEB dersleri'], ['özel', '✏️ Kendi dersim']] as const).map(([k, l]) => (
          <button key={k} type="button" className={'tab' + (tab === k ? ' active' : '')} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab !== 'özel' && <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Listede ara…" />}
      {tab === 'seçmeli' && (
        <>
          {list(ELECTIVES.filter((e) => inRange(e, grade)), 'seçmeli')}
          <p className="muted small">Seçmeli dersler okula göre değişir. Okulunuzda farklı bir ders varsa “Kendi dersim” ile ekleyin.</p>
        </>
      )}
      {tab === 'etkinlik' && list(ACTIVITIES.filter((e) => inRange(e, grade)), 'etkinlik')}
      {tab === 'meb' && list(mebOthers.map((m) => ({ name: m.name, emoji: m.emoji, color: m.color, grades: [m.grades[0], m.grades[m.grades.length - 1]] as [Grade, Grade], topics: m.topics, note: `Normalde ${m.grades.join(', ')}. sınıfta` })), 'seçmeli')}
      {tab === 'özel' && (
        <form className="form" onSubmit={(e) => { e.preventDefault(); if (name.trim()) add({ name: name.trim(), emoji, color }, 'özel', topicsText.split('\n').map((x) => x.trim()).filter(Boolean)); }}>
          <label>Ders adı<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Örn. Özel Matematik Dersi, Karting Akademisi" required /></label>
          <div className="field-label">
            Simge <span className="sticker-line">{emoji}</span>
            <button type="button" className="link-btn" onClick={() => setPickEmoji((v) => !v)}>{pickEmoji ? 'Kapat' : 'Değiştir'}</button>
          </div>
          {pickEmoji && <EmojiPicker onPick={(e) => { setEmoji(e); setPickEmoji(false); }} />}
          <div className="field-label">Renk</div>
          <div className="chips">
            {COLORS.map((c) => <button type="button" key={c} className={'color-dot' + (color === c ? ' on' : '')} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />)}
          </div>
          <label>Konular (her satıra bir konu, isteğe bağlı)<textarea rows={4} value={topicsText} onChange={(e) => setTopicsText(e.target.value)} placeholder={'1. Ünite\n2. Ünite'} /></label>
          <button className="btn primary wide" type="submit">Dersi ekle</button>
        </form>
      )}
    </div>
  );
}

export function SubjectDetail() {
  const { child } = useChildCtx();
  const params = useParams();
  const nav = useNavigate();
  const grade = Number(params.grade) as Grade;
  const { data, setTopicStatus, setStickers, addCustomTopic, removeCustomTopic, removeCustomSubject, removeItem } = useStore();
  const sub = subjectOf(data, params.subjectId ?? '');
  const custom = data.customSubjects.find((c) => c.id === params.subjectId);
  const [picker, setPicker] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [newTopic, setNewTopic] = useState('');
  if (!sub) return <Empty emoji="🚧" text="Ders bulunamadı." />;

  const key = subjectKey(child.id, grade, sub.id);
  const topics = topicsOf(data, child.id, grade, sub.id);
  const customTopics = new Set(data.customTopics[key] ?? []);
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
          <p>{grade}. sınıf{custom && ` · ${KIND_LABEL[custom.kind]}`} · {done}/{topics.length} konu öğrenildi · {fmtMin(total)} çalışıldı</p>
          <Progress value={topics.length ? (done / topics.length) * 100 : 0} color="#fff" />
        </div>
        <div className="btn-row">
          <button className="btn light" onClick={() => setLogOpen(true)}>📝 Çalışma ekle</button>
          {custom && (
            <ConfirmButton className="btn light" ask="Emin misin? Kaldır ✓" onConfirm={() => { removeCustomSubject(custom.id); nav(-1); }}>
              🗑️ Dersi kaldır
            </ConfirmButton>
          )}
        </div>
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
                  {customTopics.has(tp) && (
                    <ConfirmButton className="icon-btn topic-del" title="Konuyu kaldır" onConfirm={() => removeCustomTopic(key, tp)}>✕</ConfirmButton>
                  )}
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
                      <ConfirmButton onConfirm={() => removeItem('logs', l.id)} title="Sil">🗑️</ConfirmButton>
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
