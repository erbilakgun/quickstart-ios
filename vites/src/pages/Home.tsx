import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { themeOf, THEMES } from '../data/themes';
import { ChildForm, blankChild } from '../components/ChildForm';
import { themeStyle } from '../components/Layout';
import { CAR_COLORS, RoadScene } from '../components/HeroCar';

export const APP_NAME = 'Turbo';

function Brand({ big }: { big?: boolean }) {
  return (
    <div className={'turbo-brand' + (big ? ' big' : '')}>
      <span className="turbo-mark" aria-hidden>
        <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="70 31" transform="rotate(135 20 20)" /><path d="M20 20 L30 12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /><circle cx="20" cy="20" r="3.5" fill="currentColor" /></svg>
      </span>
      {APP_NAME}
    </div>
  );
}

function Hero({ children }: { children?: ReactNode }) {
  const { data, setSettings } = useStore();
  const color = data.settings.carColor;
  return (
    <RoadScene color={color} photo={data.settings.heroPhoto}>
      <div className="hero-top">
        <Brand big />
        <p className="hero-tag">Eğitim pistinde tam gaz! 🏁</p>
        {!data.settings.heroPhoto && (
          <div className="paint" role="radiogroup" aria-label="Arabanın rengi">
            <span>Arabanın rengi</span>
            {CAR_COLORS.map((c) => (
              <button
                key={c.value}
                role="radio"
                aria-checked={color === c.value}
                aria-label={c.name}
                title={c.name}
                className={'paint-dot' + (color === c.value ? ' on' : '')}
                style={{ background: c.value }}
                onClick={() => setSettings({ carColor: c.value })}
              />
            ))}
          </div>
        )}
      </div>
      {children}
    </RoadScene>
  );
}

export function Home() {
  const { data } = useStore();
  const nav = useNavigate();

  if (data.children.length === 0) return <Onboarding />;

  return (
    <div className="landing turbo" style={themeStyle(THEMES[1])}>
      <Hero />
      <section className="garage">
        <h2>Bugün kim direksiyonda?</h2>
        <div className="profiles">
          {data.children.map((c) => {
            const t = themeOf(c.themeId);
            return (
              <button key={c.id} className="profile" onClick={() => nav(`/c/${c.id}`)} style={{ ['--p' as string]: t.vars.primary, ['--a' as string]: t.vars.accent }}>
                <span className="profile-num">{c.grade}</span>
                <span className="profile-avatar">{c.avatar}</span>
                <span className="profile-name">{c.name.split(' ')[0]}</span>
                <span className="profile-sub">{c.grade}. sınıf · {t.emoji} {t.name}</span>
                <span className="profile-go">Kontağı çevir →</span>
              </button>
            );
          })}
          <Link to="/yeni" className="profile add">
            <span className="profile-avatar">＋</span>
            <span className="profile-name">Yeni sürücü</span>
            <span className="profile-sub">Çocuk profili ekle</span>
          </Link>
        </div>
        <div className="center">
          <Link to="/aile" className="btn ghost">👨‍👩‍👦 Aile Paneli</Link>
        </div>
      </section>
    </div>
  );
}

function Onboarding() {
  const { addChild } = useStore();
  const nav = useNavigate();
  return (
    <div className="landing turbo" style={themeStyle(THEMES[1])}>
      <Hero />
      <section className="garage">
        <div className="card narrow">
          <h2>Hoş geldin! İlk sürücüyü ekleyelim 🏎️</h2>
          <p className="muted">Profil bilgileri daha sonra Ayarlar'dan değiştirilebilir.</p>
          <ChildForm
            initial={blankChild('Ali Kerem Akgün')}
            submitLabel="Motoru çalıştır 🏁"
            onSubmit={(c) => nav(`/c/${addChild(c).id}`)}
          />
        </div>
      </section>
    </div>
  );
}

export function NewChild() {
  const { addChild } = useStore();
  const nav = useNavigate();
  return (
    <div className="landing turbo" style={themeStyle(THEMES[1])}>
      <section className="garage">
        <div className="card narrow">
          <Link to="/" className="link-btn">← Geri</Link>
          <h2>Yeni sürücü profili</h2>
          <ChildForm initial={blankChild()} submitLabel="Profili oluştur" onSubmit={(c) => nav(`/c/${addChild(c).id}`)} />
        </div>
      </section>
    </div>
  );
}

export { Brand };
