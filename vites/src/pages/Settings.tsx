import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { useChildCtx } from '../components/Layout';
import { ChildForm } from '../components/ChildForm';
import type { AppData } from '../types';
import { today } from '../utils';

export function Settings() {
  const { child } = useChildCtx();
  const { data, updateChild, removeChild, replaceAll } = useStore();
  const nav = useNavigate();
  const { id, createdAt, ...draft } = child;

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vites-yedek-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importJson = (file: File) => {
    file.text().then((txt) => {
      try {
        const d = JSON.parse(txt) as AppData;
        if (!Array.isArray(d.children)) throw new Error();
        if (confirm('Mevcut tüm veriler yedekteki verilerle değiştirilecek. Devam edilsin mi?')) {
          replaceAll(d);
          nav('/');
        }
      } catch {
        alert('Geçersiz yedek dosyası.');
      }
    });
  };

  return (
    <div className="page">
      <h1>⚙️ Ayarlar</h1>
      <div className="grid-2">
        <div className="card">
          <h3>Profil & Tema</h3>
          <ChildForm key={id} initial={draft} submitLabel="Kaydet" onSubmit={(c) => { updateChild(id, c); alert('Kaydedildi ✅'); }} />
        </div>
        <div>
          <div className="card">
            <h3>💾 Yedekleme</h3>
            <p className="muted">Veriler şu an bu cihazın tarayıcısında saklanıyor. Düzenli yedek almanızı öneririz.</p>
            <div className="btn-row">
              <button className="btn" onClick={exportJson}>⬇️ Yedeği indir</button>
              <label className="btn">
                ⬆️ Yedekten yükle
                <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
              </label>
            </div>
          </div>
          <div className="card">
            <h3>Sınıf atlama 🎉</h3>
            <p className="muted">Yeni eğitim yılında sınıfı bir üst sınıfa taşıyın. Eski yılların tüm kayıtları saklanır.</p>
            <button className="btn" disabled={child.grade >= 12} onClick={() => confirm(`${child.grade + 1}. sınıfa geçilsin mi?`) && updateChild(id, { grade: (child.grade + 1) as typeof child.grade })}>
              ⬆️ {child.grade + 1}. sınıfa geç
            </button>
          </div>
          <div className="card danger">
            <h3>Profili sil</h3>
            <p className="muted">Bu çocuğa ait tüm kayıtlar kalıcı olarak silinir. Profil oluşturulma: {new Date(createdAt).toLocaleDateString('tr-TR')}</p>
            <button className="btn danger" onClick={() => { if (prompt(`Silmek için "${child.name}" yazın`) === child.name) { removeChild(id); nav('/'); } }}>Profili sil</button>
          </div>
        </div>
      </div>
    </div>
  );
}
