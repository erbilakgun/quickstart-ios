import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { themeOf } from '../data/themes';
import { ChildForm, blankChild } from '../components/ChildForm';
import { themeStyle } from '../components/Layout';
import { THEMES } from '../data/themes';

export function Home() {
  const { data } = useStore();
  const nav = useNavigate();
  const base = themeStyle(THEMES[0]);

  if (data.children.length === 0) return <Onboarding />;

  return (
    <div className="landing" style={base}>
      <header className="landing-head">
        <div className="brand big"><span className="brand-logo">⚙️</span> Vites</div>
        <p className="tagline">Eğitim yolculuğunda vites yükselt! 🏁</p>
      </header>
      <h2 className="center">Kim çalışacak?</h2>
      <div className="profiles">
        {data.children.map((c) => {
          const t = themeOf(c.themeId);
          return (
            <button key={c.id} className="profile" onClick={() => nav(`/c/${c.id}`)} style={{ background: `linear-gradient(145deg, ${t.vars.primary}, ${t.vars.accent})` }}>
              <span className="profile-avatar">{c.avatar}</span>
              <span className="profile-name">{c.name.split(' ')[0]}</span>
              <span className="profile-sub">{c.grade}. sınıf · {t.emoji}</span>
            </button>
          );
        })}
        <Link to="/yeni" className="profile add">
          <span className="profile-avatar">➕</span>
          <span className="profile-name">Çocuk ekle</span>
        </Link>
      </div>
      <div className="center">
        <Link to="/aile" className="btn ghost">👨‍👩‍👦 Aile Paneli</Link>
      </div>
    </div>
  );
}

function Onboarding() {
  const { addChild } = useStore();
  const nav = useNavigate();
  return (
    <div className="landing" style={themeStyle(THEMES[0])}>
      <header className="landing-head">
        <div className="brand big"><span className="brand-logo">⚙️</span> Vites</div>
        <p className="tagline">Eğitim yolculuğunda vites yükselt! 🏁</p>
        <div className="road" aria-hidden><span className="car">🏎️</span></div>
      </header>
      <div className="card narrow">
        <h2>Hoş geldin! İlk sürücüyü ekleyelim 🚗</h2>
        <p className="muted">Profil bilgileri daha sonra Ayarlar'dan değiştirilebilir.</p>
        <ChildForm
          initial={blankChild('Ali Kerem Akgün')}
          submitLabel="Yolculuğa başla 🏁"
          onSubmit={(c) => {
            const child = addChild(c);
            nav(`/c/${child.id}`);
          }}
        />
      </div>
    </div>
  );
}

export function NewChild() {
  const { addChild } = useStore();
  const nav = useNavigate();
  return (
    <div className="landing" style={themeStyle(THEMES[0])}>
      <div className="card narrow">
        <Link to="/" className="link-btn">← Geri</Link>
        <h2>Yeni çocuk profili</h2>
        <ChildForm
          initial={blankChild()}
          submitLabel="Profili oluştur"
          onSubmit={(c) => nav(`/c/${addChild(c).id}`)}
        />
      </div>
    </div>
  );
}
