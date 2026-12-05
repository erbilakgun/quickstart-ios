import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { useChildCtx } from '../components/Layout';
import { ChildForm } from '../components/ChildForm';
import { ConfirmButton } from '../components/ui';
import type { AppData } from '../types';
import { today } from '../utils';

export function Settings() {
  const { child } = useChildCtx();
  const { data, updateChild, removeChild, replaceAll } = useStore();
  const nav = useNavigate();
  const { id, createdAt, ...draft } = child;
  const [msg, setMsg] = useState('');
  const [backupText, setBackupText] = useState('');
  const [pending, setPending] = useState<AppData | null>(null);
  const [delName, setDelName] = useState('');

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(''), 3000);
  };

  const json = () => JSON.stringify(data, null, 2);

  const exportJson = () => {
    try {
      const blob = new Blob([json()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `vites-yedek-${today()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch {
      /* indirme engelliyse aşağıdaki metin kopyalanabilir */
    }
    setBackupText(json());
  };

  const copyBackup = async () => {
    try {
      await navigator.clipboard.writeText(backupText || json());
      flash('Yedek panoya kopyalandı 📋');
    } catch {
      flash('Kopyalanamadı; metni seçip elle kopyalayın.');
    }
  };

  const parse = (txt: string) => {
    try {
      const d = JSON.parse(txt) as AppData;
      if (!Array.isArray(d.children)) throw new Error();
      setPending(d);
    } catch {
      flash('Geçersiz yedek ❌');
    }
  };

  return (
    <div className="page">
      <h1>⚙️ Ayarlar</h1>
      {msg && <div className="toast">{msg}</div>}
      <div className="grid-2">
        <div className="card">
          <h3>Profil & Tema</h3>
          <ChildForm key={id} initial={draft} submitLabel="Kaydet" onSubmit={(c) => { updateChild(id, c); flash('Kaydedildi ✅'); }} />
        </div>
        <div>
          <div className="card">
            <h3>💾 Yedekleme</h3>
            <p className="muted">Veriler bu cihazın tarayıcısında saklanıyor. Düzenli yedek almanızı öneririz.</p>
            <div className="btn-row">
              <button className="btn" onClick={exportJson}>⬇️ Yedeği indir</button>
              <button className="btn" onClick={copyBackup}>📋 Yedeği kopyala</button>
              <label className="btn">
                ⬆️ Dosyadan yükle
                <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0]?.text().then(parse)} />
              </label>
            </div>
            {backupText && (
              <>
                <p className="muted small">İndirme başlamadıysa bu metni kopyalayıp bir dosyaya kaydedin:</p>
                <textarea readOnly rows={4} value={backupText} onFocus={(e) => e.target.select()} />
              </>
            )}
            <details className="paste">
              <summary>Yedek metnini yapıştırarak geri yükle</summary>
              <form className="inline-form" onSubmit={(e) => { e.preventDefault(); parse(new FormData(e.currentTarget).get('t') as string); }}>
                <textarea name="t" rows={3} placeholder='{"version":1, ...}' />
                <button className="btn" type="submit">Oku</button>
              </form>
            </details>
            {pending && (
              <div className="warn">
                <p>Yedekte <b>{pending.children.length}</b> profil ve <b>{pending.logs?.length ?? 0}</b> çalışma kaydı var. Mevcut tüm veriler bunlarla değiştirilecek.</p>
                <div className="btn-row">
                  <button className="btn danger" onClick={() => { replaceAll(pending); setPending(null); nav('/'); }}>Evet, geri yükle</button>
                  <button className="btn" onClick={() => setPending(null)}>Vazgeç</button>
                </div>
              </div>
            )}
          </div>
          <div className="card">
            <h3>Sınıf atlama 🎉</h3>
            <p className="muted">Yeni eğitim yılında sınıfı bir üst sınıfa taşıyın. Eski yılların tüm kayıtları saklanır.</p>
            {child.grade < 12 && (
              <ConfirmButton className="btn" ask={<>Emin misin? {child.grade + 1}. sınıfa geç ✓</>} onConfirm={() => { updateChild(id, { grade: (child.grade + 1) as typeof child.grade }); flash(`${child.grade + 1}. sınıfa geçildi 🎉`); }}>
                ⬆️ {child.grade + 1}. sınıfa geç
              </ConfirmButton>
            )}
          </div>
          <div className="card danger">
            <h3>Profili sil</h3>
            <p className="muted">Bu çocuğa ait tüm kayıtlar kalıcı olarak silinir. Onaylamak için adını yazın: <b>{child.name}</b></p>
            <div className="inline-form">
              <input value={delName} onChange={(e) => setDelName(e.target.value)} placeholder={child.name} />
              <button className="btn danger" disabled={delName.trim() !== child.name} onClick={() => { removeChild(id); nav('/'); }}>Sil</button>
            </div>
            <p className="muted small">Profil oluşturulma: {new Date(createdAt).toLocaleDateString('tr-TR')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
