import { useState } from 'react';
import { useStore } from '../store';

// Görseli tarayıcıda küçültüp JPEG'e çevirir (depolama sınırını aşmamak için).
function shrink(file: File, max = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function HeroPhotoCard() {
  const { data, setSettings } = useStore();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const photo = data.settings.heroPhoto;
  return (
    <div className="card photo-card">
      <div className="photo-preview" style={photo ? { backgroundImage: `url(${photo})` } : undefined}>{!photo && '🏎️'}</div>
      <div className="grow">
        <h3>Giriş sayfası görseli</h3>
        <p className="muted">Çocuğunuzun sevdiği bir araba fotoğrafını giriş sayfasının arka planı yapın. Yüklemezseniz çizilmiş yarış arabası görünür.</p>
        <div className="btn-row">
          <label className="btn primary">
            {busy ? 'Yükleniyor…' : photo ? '🖼️ Görseli değiştir' : '🖼️ Fotoğraf yükle'}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setBusy(true);
                setErr('');
                try {
                  setSettings({ heroPhoto: await shrink(f) });
                } catch {
                  setErr('Bu görsel açılamadı. JPG veya PNG deneyin.');
                }
                setBusy(false);
                e.target.value = '';
              }}
            />
          </label>
          {photo && <button className="btn" onClick={() => setSettings({ heroPhoto: undefined })}>Çizilmiş arabaya dön</button>}
        </div>
        {err && <p className="muted small">{err}</p>}
      </div>
    </div>
  );
}
