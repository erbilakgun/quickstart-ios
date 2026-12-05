# 🏎️ Turbo — Eğitim Pisti

> "Eğitim pistinde tam gaz!" — İlkokuldan liseye bir çocuğun tüm eğitim hayatını
> takip eden, çocuğun ilgi alanına göre kişiselleştirilebilen ders çalışma ve
> gelişim takip sistemi. İlk sürücü: **Ali Kerem Akgün** 🏎️

![Giriş](docs/0-giris.png)

Giriş sayfasındaki süper araba bu proje için çizildi (SVG, belirli bir markaya ait değil); rengi seçilebilir. Aile Paneli → **Giriş sayfası görseli** ile kendi araba fotoğrafınızı arka plan yapabilirsiniz.

![Garaj](docs/2-dashboard.png)

## Özellikler

| Modül | Ne yapar |
|---|---|
| 🏠 **Garaj** (ana sayfa) | Günlük hedef, çalışma serisi 🔥, haftalık grafik ve haftalık süreye göre yükselen **vites göstergesi** (N → 1 … 5 → Turbo) |
| 📚 **Dersler** | MEB programına göre 1–12. sınıf tüm dersler ve üniteler. Her konu 🅿️ Başlanmadı → 🚗 Çalışıyorum → 🏁 Öğrendim olarak işaretlenir; eksik konu eklenebilir |
| 🚗 **Ders çıkartmaları** | Her ders sayfası araba / pist / roket / ödül emojileriyle süslenebilir; çıkartmalar ders kartlarında da görünür |
| 📝 **Günlük** | Her gün çalışılan ders, konu, süre, "bugün ne öğrendim" notu, duygu durumu ve çıkartmalar. 12 haftalık ısı haritası |
| 🏁 **Denemeler** | LGS / TYT / AYT / okul denemesi şablonları, doğru-yanlış girişiyle otomatik net hesabı (LGS: 3Y=1D, YKS: 4Y=1D), net gelişim grafiği, ders bazında ortalama |
| 🎓 **Karne** | Sınıf ve döneme göre yazılı / proje / performans notları ve ortalamalar |
| 🌱 **Gelişim** | Akademik / sosyal / duygusal / fiziksel / öğretmen görüşü notları (zaman çizelgesi) ve dönemsel **ilgi alanı değerlendirmeleri** (1–5 🚗) |
| 👨‍👩‍👦 **Aile Paneli** | Tüm çocukların haftalık süresi, serisi, ders dağılımı, konu ilerlemesi ve son deneme neti tek ekranda |
| 🎨 **Temalar** | Her çocuk için ayrı tema: Yarış Pisti 🏎️, Gece Sürüşü 🌙, Devriye 🚓, Arazi Macerası 🚙, Uzay Roketi 🚀, Sahil Yolu 🌊, Şeker Kamyon 🍭, İş Makinesi 🚜 |
| ⬆️ **Sınıf atlama** | Yeni yılda tek tıkla üst sınıfa geçilir; eski yılların tüm kayıtları saklanır |
| 💾 **Yedekleme** | JSON olarak yedek indirme / geri yükleme |

Ekran görüntüleri: [ders sayfası](docs/3-subject.png) · [denemeler](docs/4-exams.png) · [gece teması](docs/6-dark.png) · [aile paneli](docs/7-parent.png) · [mobil](docs/8-mobile.png)

## Yerel web sayfası olarak kullanma (kurulum gerektirmez)

**`Turbo.html`** dosyasını bilgisayarınıza indirip çift tıklayın; tarayıcıda (Chrome, Edge, Safari, Firefox) açılır. Sunucu, internet veya kurulum gerekmez.

- Veriler o bilgisayarın o tarayıcısında saklanır. Dosyayı hep **aynı klasörden ve aynı tarayıcıyla** açın; dosyanın yerini değiştirirseniz tarayıcı onu farklı bir site sayabilir ve kayıtlar görünmeyebilir.
- Düzenli olarak **Ayarlar → Yedeği indir** ile yedek alın. Başka bilgisayara geçerken orada **Yedekten yükle** kullanın.
- Kodda değişiklik yaptıktan sonra dosyayı yeniden üretmek için: `npm run build:local`

## Geliştirici olarak çalıştırma

```bash
cd vites
npm install
npm run dev       # http://localhost:5173
npm run build     # dist/ klasörüne statik site üretir
```

`dist/` herhangi bir statik barındırmaya (Netlify, Vercel, Firebase Hosting, GitHub Pages) olduğu gibi yüklenebilir. Uygulama PWA manifest'i içerir; telefonda "Ana ekrana ekle" ile uygulama gibi açılır.

## Teknik yapı

- **React 19 + TypeScript + Vite**, yönlendirme için `react-router-dom` (HashRouter — statik barındırmada sorunsuz).
- Harici UI kütüphanesi yok; grafikler SVG/CSS ile çizildi, temalar CSS değişkenleriyle uygulanıyor.
- `src/data/curriculum.ts` — sınıf/ders/ünite verisi ve deneme şablonları.
- `src/store.tsx` — tek veri deposu. Tüm kayıtlar `childId` taşır. Depolama bir **`StorageAdapter`** arayüzünün arkasında: şu an `localStorage`, ileride sunucuya geçerken yalnızca bu adaptör değişir.
- `src/types.ts` — veri modeli (Child, StudyLog, Exam, SchoolGrade, DevNote, InterestEval).

## Müfredat hakkında

Ders ve ünite listeleri MEB'in **Türkiye Yüzyılı Maarif Modeli** programlarına ve geçiş dönemindeki mevcut programlara göre hazırlandı. Yeni model kademeli uygulanıyor (2024-25'te 1, 5, 9. sınıflar; 2025-26'da 2, 6, 10. sınıflar eklendi; 2026-27'de 3 ve 7. sınıflar). Ünite adları yıldan yıla değişebildiği için:

- Her ders sayfasında **"Yeni konu ekle"** ile eksik konu eklenebilir.
- Resmî güncel liste için: <https://tymm.meb.gov.tr> ve <https://mufredat.meb.gov.tr>.

## İncelenen benzer sistemler ve alınan fikirler

| Sistem | Alınan fikir |
|---|---|
| KooBits Parent | Ebeveyn için genel bakış → ders/beceri detayına inme (Aile Paneli + ders ilerlemesi) |
| Kidslox Study Buddy | Ödev/çalışmayı oyunlaştırma, başarı rozetleri (vites göstergesi, seri, çıkartmalar) |
| myHomework | Basit günlük kayıt + ödül sistemi (Günlük) |
| Duolingo | Seri (streak) motivasyonu, günlük hedef |
| ClassDojo / Seesaw | Öğretmen–veli gelişim notları, zaman çizelgesi (Gelişim) |
| e-Okul / dershane deneme takip sistemleri | Dönem notları ve net gelişim grafiği (Karne, Denemeler) |

## Yol haritası: aile → platform → mobil uygulama

1. **Bulut senkronizasyonu & hesaplar** — `StorageAdapter`'ı Firebase (Auth + Firestore) veya Supabase (Auth + Postgres) ile değiştirmek. Böylece anne, baba ve çocuk farklı cihazlardan aynı verilere erişir.
2. **Roller** — `ebeveyn` (tüm çocuklarını görür/yönetir), `çocuk` (kendi profilini kullanır, gelişim notlarını görmez veya sadece okur), `öğretmen/koç` (davetle gelişim notu ve deneme girer).
3. **Çok aileli platform** — `families` → `children` → kayıtlar hiyerarşisi; her aile yalnızca kendi verisini görür (Firestore kuralları / Postgres RLS). Abonelik ve kurum (okul, etüt merkezi) hesapları.
4. **Mobil uygulama** — Mevcut React kodu **Capacitor** ile doğrudan iOS/Android'e paketlenebilir (en hızlı yol). Daha "native" his için veri katmanı ve tipler paylaşılarak **React Native / Expo**'ya taşınabilir.
5. **Bildirimler** — Günlük çalışma hatırlatması, haftalık deneme günü, ebeveyne haftalık özet.
6. **Akıllı öneriler** — Denemelerde düşük net alınan derslerle konu ilerlemesini eşleştirip "bu hafta çalışılacak konular" önerisi.
