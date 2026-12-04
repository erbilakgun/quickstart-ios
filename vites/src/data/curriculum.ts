import type { Grade, ExamType } from '../types';

// MEB öğretim programlarına (Türkiye Yüzyılı Maarif Modeli ve geçiş dönemindeki
// mevcut programlar) dayanan başlangıç ders/ünite listesi. Programlar kademeli
// güncellendiği için konu listeleri uygulama içinden düzenlenebilir.
// Resmî kaynak: https://tymm.meb.gov.tr ve https://mufredat.meb.gov.tr

export interface Subject {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export const SUBJECTS: Record<string, Subject> = {
  turkce: { id: 'turkce', name: 'Türkçe', emoji: '📖', color: '#ef4444' },
  matematik: { id: 'matematik', name: 'Matematik', emoji: '🔢', color: '#3b82f6' },
  hayat: { id: 'hayat', name: 'Hayat Bilgisi', emoji: '🌱', color: '#22c55e' },
  fen: { id: 'fen', name: 'Fen Bilimleri', emoji: '🔬', color: '#14b8a6' },
  sosyal: { id: 'sosyal', name: 'Sosyal Bilgiler', emoji: '🌍', color: '#f59e0b' },
  ingilizce: { id: 'ingilizce', name: 'İngilizce', emoji: '🇬🇧', color: '#8b5cf6' },
  din: { id: 'din', name: 'Din Kültürü ve Ahlak Bilgisi', emoji: '🕌', color: '#0ea5e9' },
  muzik: { id: 'muzik', name: 'Müzik', emoji: '🎵', color: '#ec4899' },
  gorsel: { id: 'gorsel', name: 'Görsel Sanatlar', emoji: '🎨', color: '#f97316' },
  beden: { id: 'beden', name: 'Beden Eğitimi', emoji: '⚽', color: '#84cc16' },
  trafik: { id: 'trafik', name: 'Trafik Güvenliği', emoji: '🚦', color: '#eab308' },
  insanhaklari: { id: 'insanhaklari', name: 'İnsan Hakları, Yurttaşlık ve Demokrasi', emoji: '⚖️', color: '#6366f1' },
  bilisim: { id: 'bilisim', name: 'Bilişim Teknolojileri ve Yazılım', emoji: '💻', color: '#06b6d4' },
  teknoloji: { id: 'teknoloji', name: 'Teknoloji ve Tasarım', emoji: '🛠️', color: '#64748b' },
  inkilap: { id: 'inkilap', name: 'T.C. İnkılap Tarihi ve Atatürkçülük', emoji: '🇹🇷', color: '#dc2626' },
  edebiyat: { id: 'edebiyat', name: 'Türk Dili ve Edebiyatı', emoji: '✒️', color: '#ef4444' },
  fizik: { id: 'fizik', name: 'Fizik', emoji: '⚛️', color: '#2563eb' },
  kimya: { id: 'kimya', name: 'Kimya', emoji: '🧪', color: '#10b981' },
  biyoloji: { id: 'biyoloji', name: 'Biyoloji', emoji: '🧬', color: '#16a34a' },
  tarih: { id: 'tarih', name: 'Tarih', emoji: '🏛️', color: '#b45309' },
  cografya: { id: 'cografya', name: 'Coğrafya', emoji: '🗺️', color: '#0d9488' },
  felsefe: { id: 'felsefe', name: 'Felsefe', emoji: '🤔', color: '#7c3aed' },
  almanca: { id: 'almanca', name: 'Almanca (2. Yabancı Dil)', emoji: '🇩🇪', color: '#facc15' },
  saglik: { id: 'saglik', name: 'Sağlık Bilgisi ve Trafik Kültürü', emoji: '❤️', color: '#f43f5e' },
};

const t = (s: string) => s.split('|').map((x) => x.trim());

const MUZIK = t('Dinleme ve Söyleme | Müzikte Algı ve Bilgi | Müzikte Yaratıcılık | Müzik Kültürü');
const GORSEL = t('Görsel İletişim ve Biçimlendirme | Kültürel Miras | Sanat Eleştirisi ve Estetik');
const BEDEN_ILK = t('Hareket Yetkinliği | Aktif ve Sağlıklı Hayat | Oyun ve Fiziki Etkinlikler');
const BEDEN = t('Hareket Yetkinliği | Aktif ve Sağlıklı Hayat | Takım Sporları | Bireysel Sporlar');
const HAYAT = t('Ben ve Okulum | Sağlığım ve Güvenliğim | Ailem ve Toplum | Yaşadığım Yer ve Ülkem | Doğa ve Çevre | Bilim, Teknoloji ve Sanat');
const BILISIM = t('Bilişim Teknolojileri ve Hayatımız | Etik ve Güvenlik | İletişim ve İş Birliği | Problem Çözme ve Algoritmalar | Blok Tabanlı Programlama');
const TEKNOLOJI = t('Tasarım ve Teknoloji | Tasarım Süreci | Malzeme ve Üretim | Ürün Tasarımı | Enerji ve Kontrol');
const DIN_LISE = t('İnanç | İbadet | Ahlak ve Değerler | Hz. Muhammed\'in Hayatı | Din ve Hayat | Kur\'an-ı Kerim ve Yorumu');
const ALMANCA = t('Tanışma ve Selamlaşma | Aile ve Arkadaşlar | Okul ve Günlük Hayat | Yiyecek ve İçecekler | Serbest Zaman | Şehir ve Ulaşım');
const SAGLIK = t('Sağlıklı Yaşam | Hastalıklardan Korunma | İlk Yardım | Trafik Kültürü ve Güvenlik');

type Curriculum = Record<Grade, Record<string, string[]>>;

export const CURRICULUM: Curriculum = {
  1: {
    turkce: t('Harf ve Ses Farkındalığı | İlk Okuma Yazma (Ses Temelli) | Hece ve Kelime Oluşturma | Cümle Okuma | Dinleme ve İzleme | Konuşma | Okuduğunu Anlama | Güzel Yazı ve Büyük Harf'),
    matematik: t('Sayılar ve Nicelikler (20\'ye kadar) | Sayılar ve Nicelikler (100\'e kadar) | Toplama ve Çıkarma | Nesnelerin Geometrisi | Uzunluk Ölçme | Paralarımız | Zaman Ölçme | Veriye Dayalı Araştırma'),
    hayat: HAYAT, muzik: MUZIK, gorsel: GORSEL, beden: BEDEN_ILK,
  },
  2: {
    turkce: t('Okuma Akıcılığı | Okuduğunu Anlama | Kelime Hazinesi | Eş ve Zıt Anlamlı Kelimeler | Cümle ve Paragraf Yazma | Noktalama İşaretleri | Dinleme ve İzleme | Konuşma'),
    matematik: t('100\'e kadar Sayılar | Basamak Değeri | Toplama ve Çıkarma | Çarpma İşlemine Giriş | Geometrik Şekiller | Uzunluk ve Kütle | Zaman ve Paralar | Veri Toplama ve Grafik'),
    hayat: HAYAT,
    ingilizce: t('Words | Friends | In the Classroom | Numbers | Colors | At the Playground | Body Parts | Pets | Fruits | Animals'),
    muzik: MUZIK, gorsel: GORSEL, beden: BEDEN_ILK,
  },
  3: {
    turkce: t('Okuma ve Anlama | Ana Fikir ve Yardımcı Fikir | Kelimede Anlam | Yazım Kuralları | Noktalama İşaretleri | Hikâye ve Şiir Yazma | Dinleme | Konuşma'),
    matematik: t('1000\'e kadar Sayılar | Toplama ve Çıkarma | Çarpma | Bölme | Kesirler | Geometrik Cisimler ve Şekiller | Uzunluk, Çevre ve Kütle | Sıvı Ölçme | Zaman ve Paralar | Veri İşleme'),
    hayat: HAYAT,
    fen: t('Gezegenimizi Tanıyalım | Beş Duyumuz | Kuvveti Tanıyalım | Maddeyi Tanıyalım | Çevremizdeki Işık ve Sesler | Canlılar Dünyası | Elektrikli Araçlar'),
    ingilizce: t('Greeting | My Family | People I Love | Feelings | Toys and Games | My House | In My City | Transportation | Weather | Nature'),
    muzik: MUZIK, gorsel: GORSEL, beden: BEDEN_ILK,
  },
  4: {
    turkce: t('Okuduğunu Anlama | Deyimler ve Atasözleri | Metin Türleri | Yazım ve Noktalama | Kelime Türlerine Giriş | Paragraf Yazma | Dinleme | Sunum Yapma'),
    matematik: t('Doğal Sayılar | Dört İşlem | Problemler | Kesirler | Zaman Ölçme | Veri Toplama ve Değerlendirme | Geometrik Şekiller ve Açılar | Uzunluk, Çevre ve Alan | Kütle ve Sıvı Ölçme'),
    fen: t('Yer Kabuğu ve Dünya\'nın Hareketleri | Besinlerimiz | Kuvvetin Etkileri | Maddenin Özellikleri | Aydınlatma ve Ses Teknolojileri | İnsan ve Çevre | Basit Elektrik Devreleri'),
    sosyal: t('Birey ve Toplum | Kültür ve Miras | İnsanlar, Yerler ve Çevreler | Bilim, Teknoloji ve Toplum | Üretim, Dağıtım ve Tüketim | Etkin Vatandaşlık | Küresel Bağlantılar'),
    ingilizce: t('Classroom Rules | Nationality | Cartoon Characters | Free Time | My Day | Fun with Science | Jobs | My Clothes | My Friends | Food and Drinks'),
    din: t('Günlük Hayat ve Din | İslam\'ı Tanıyalım | Güzel Ahlak | Hz. Muhammed ve Aile Hayatı | Temizlik'),
    trafik: t('Trafikte Güvenli Hayat | Trafik İşaretleri | Yaya ve Yolcu Kuralları | İlk Yardım'),
    insanhaklari: t('İnsan Olmak | Haklarımı Öğreniyorum | Hak, Özgürlük ve Sorumluluk | Adalet ve Eşitlik'),
    muzik: MUZIK, gorsel: GORSEL, beden: BEDEN_ILK,
  },
  5: {
    turkce: t('Okuma ve Anlama | Söz Varlığı | Metin Türleri | Yazma | Kelime Türleri | Yazım ve Noktalama | Sözlü İletişim | Dinleme ve İzleme'),
    matematik: t('Geometrik Şekiller | Doğal Sayılar | Kesirler | Ondalık Gösterim ve Yüzdeler | İşlemlerden Cebirsel Düşünmeye | Geometrik Nicelikler (Alan, Çevre) | Veriye Dayalı Araştırma'),
    fen: t('Gökyüzündeki Komşularımız ve Biz | Kuvveti Tanıyalım | Canlıların Yapısına Yolculuk | Işığın Yayılması | Maddenin Doğası | Dünyamız ve Geleceğimiz | Elektriğin Yönlendirilmesi'),
    sosyal: t('Birlikte Yaşamak | Evimiz Dünya | Ortak Mirasımız | Yaşayan Demokrasimiz | Hayatımızdaki Ekonomi | Teknoloji ve Sosyal Bilimler'),
    ingilizce: t('Hello! | My Town | Games and Hobbies | My Daily Routine | Health | Movies | Party Time | Fitness | The Animal Shelter | Festivals'),
    din: t('Allah İnancı | Namaz | Kur\'an-ı Kerim | Peygamber ve İlahi Kitaplar | Hz. Muhammed\'in Hayatı | Değerlerimiz'),
    bilisim: BILISIM, muzik: MUZIK, gorsel: GORSEL, beden: BEDEN,
  },
  6: {
    turkce: t('Okuma ve Anlama | Söz Varlığı ve Deyimler | Metin Türleri | Yazma | İsim ve Sıfat Tamlamaları | Zamirler ve Edatlar | Yazım ve Noktalama | Sözlü İletişim'),
    matematik: t('Doğal Sayılarla İşlemler ve Üslü İfadeler | Çarpanlar ve Katlar | Kümeler | Tam Sayılar | Kesirlerle İşlemler | Ondalık Gösterim | Oran | Cebirsel İfadeler | Veri Analizi | Açılar ve Alan Ölçme | Çember ve Sıvı Ölçme'),
    fen: t('Güneş Sistemi ve Tutulmalar | Vücudumuzdaki Sistemler | Kuvvet ve Hareket | Madde ve Isı | Ses ve Özellikleri | Vücudumuzdaki Sistemler ve Sağlığı | Elektriğin İletimi'),
    sosyal: t('Biz ve Değerlerimiz | Tarihe Yolculuk | Yeryüzünde Yaşam | Bilim ve Teknoloji | Üretim ve Ekonomi | Yönetim ve Demokrasi | Uluslararası İlişkiler'),
    ingilizce: t('Life | Yummy Breakfast | Downtown | Weather and Emotions | At the Fair | Occupations | Holidays | Bookworms | Saving the Planet | Democracy'),
    din: t('Peygamber ve İlahi Kitaplar | Namaz | Zararlı Alışkanlıklar | Hz. Muhammed ve Hicret | Temel Değerler'),
    bilisim: BILISIM, muzik: MUZIK, gorsel: GORSEL, beden: BEDEN,
  },
  7: {
    turkce: t('Fiiller (Anlam, Kip, Kişi) | Ek Fiil | Zarflar | Anlatım Bozuklukları | Okuma ve Anlama | Metin Türleri | Yazma | Sözlü İletişim'),
    matematik: t('Tam Sayılarla İşlemler | Rasyonel Sayılar | Cebirsel İfadeler | Eşitlik ve Denklem | Oran ve Orantı | Yüzdeler | Doğrular ve Açılar | Çokgenler | Çember ve Daire | Veri Analizi | Cisimlerin Farklı Yönlerden Görünümü'),
    fen: t('Güneş Sistemi ve Ötesi | Hücre ve Bölünmeler | Kuvvet ve Enerji | Saf Madde ve Karışımlar | Işığın Madde ile Etkileşimi | Canlılarda Üreme, Büyüme ve Gelişme | Elektrik Devreleri'),
    sosyal: t('Birey ve Toplum | Türk Tarihinde Yolculuk | İnsanlar, Yerler ve Çevreler | Bilim, Teknoloji ve Toplum | Üretim, Dağıtım ve Tüketim | Etkin Vatandaşlık | Küresel Bağlantılar'),
    ingilizce: t('Appearance and Personality | Sports | Biographies | Wild Animals | Television | Celebrations | Dreams | Public Buildings | Environment | Planets'),
    din: t('Melek ve Ahiret İnancı | Hac ve Kurban | Ahlaki Davranışlar | Allah\'ın Kulu ve Elçisi Hz. Muhammed | İslam Düşüncesinde Yorumlar'),
    teknoloji: TEKNOLOJI, muzik: MUZIK, gorsel: GORSEL, beden: BEDEN,
  },
  8: {
    turkce: t('Fiilimsiler | Cümlenin Ögeleri | Fiilde Çatı | Cümle Türleri | Yazım ve Noktalama | Anlatım Bozuklukları | Sözcükte, Cümlede ve Paragrafta Anlam | Söz Sanatları | Metin Türleri'),
    matematik: t('Çarpanlar ve Katlar | Üslü İfadeler | Kareköklü İfadeler | Veri Analizi | Basit Olayların Olasılığı | Cebirsel İfadeler ve Özdeşlikler | Doğrusal Denklemler | Eşitsizlikler | Üçgenler | Eşlik ve Benzerlik | Dönüşüm Geometrisi | Geometrik Cisimler'),
    fen: t('Mevsimler ve İklim | DNA ve Genetik Kod | Basınç | Madde ve Endüstri | Basit Makineler | Enerji Dönüşümleri ve Çevre Bilimi | Elektrik Yükleri ve Elektrik Enerjisi'),
    inkilap: t('Bir Kahraman Doğuyor | Millî Uyanış | Millî Bir Destan: Ya İstiklal Ya Ölüm! | Atatürkçülük ve Çağdaşlaşan Türkiye | Demokratikleşme Çabaları | Atatürk Dönemi Türk Dış Politikası | Atatürk\'ün Ölümü ve Sonrası'),
    ingilizce: t('Friendship | Teen Life | In the Kitchen | On the Phone | The Internet | Adventures | Tourism | Chores | Science | Natural Forces'),
    din: t('Kader İnancı | Zekât ve Sadaka | Din ve Hayat | Hz. Muhammed\'in Örnekliği | Kur\'an-ı Kerim ve Özellikleri'),
    teknoloji: TEKNOLOJI, muzik: MUZIK, gorsel: GORSEL, beden: BEDEN,
  },
  9: {
    edebiyat: t('Sözün İnceliği (Şiir) | Anlamın Yapı Taşları | Anlam Arayışı (Hikâye) | Anlatmak ve Göstermek (Tiyatro) | Ses Bilgisi ve Yazım | Sözlü İletişim'),
    matematik: t('Sayılar | Nicelikler ve Değişimler (Fonksiyonlar) | Algoritma ve Bilişim | Geometrik Şekiller (Üçgenler) | Eşlik ve Benzerlik | İstatistiksel Araştırma Süreci | Veriden Olasılığa'),
    fizik: t('Fizik Bilimi ve Kariyer Keşfi | Kuvvet ve Hareket | Akışkanlar | Enerji'),
    kimya: t('Etkileşim (Atom ve Periyodik Sistem) | Çeşitlilik (Kimyasal Türler Arası Etkileşimler) | Sürdürülebilirlik'),
    biyoloji: t('Yaşam (Canlıların Ortak Özellikleri) | Organizasyon (Hücre) | Enerji | Ekoloji'),
    tarih: t('Geçmişin İnşa Sürecinde Tarih | Eski Çağ Medeniyetleri | Orta Çağ Medeniyetleri | İlk ve Orta Çağlarda Türk Dünyası | İslam Medeniyetinin Doğuşu | Türklerin İslamiyet\'i Kabulü'),
    cografya: t('Coğrafyanın Doğası | Mekânsal Bilgi Teknolojileri (Harita) | Doğal Sistemler ve Süreçler | Beşeri Sistemler ve Süreçler | Ekonomik Faaliyetler | Afetler ve Sürdürülebilir Çevre'),
    ingilizce: t('Studying Abroad | My Environment | Movies | Human in Nature | Inspirational People | Bridging Cultures | World Heritage | Emergency and Health | Invitations and Celebrations | Television and Social Media'),
    din: DIN_LISE, almanca: ALMANCA, saglik: SAGLIK, gorsel: GORSEL, muzik: MUZIK, beden: BEDEN,
  },
  10: {
    edebiyat: t('Şiir (Halk ve Divan Edebiyatı) | Hikâye | Destan ve Efsane | Roman | Tiyatro | Anı ve Haber Metni | Ekler ve Kelime Yapısı'),
    matematik: t('Sayma ve Olasılık | Fonksiyonlar | Polinomlar | İkinci Dereceden Denklemler | Dörtgenler ve Çokgenler | Uzay Geometri'),
    fizik: t('Elektrik ve Manyetizma | Basınç ve Kaldırma Kuvveti | Dalgalar | Optik'),
    kimya: t('Kimyanın Temel Kanunları | Mol Kavramı | Kimyasal Tepkimeler ve Hesaplamalar | Karışımlar | Asitler, Bazlar ve Tuzlar | Kimya Her Yerde'),
    biyoloji: t('Hücre Bölünmeleri | Kalıtımın Genel İlkeleri | Ekosistem Ekolojisi ve Güncel Çevre Sorunları'),
    tarih: t('Selçuklu Türkiyesi | Beylikten Devlete Osmanlı | Devletleşme Sürecinde Savaşçılar ve Askerler | Osmanlı Medeniyeti | Dünya Gücü Osmanlı | Sultan ve Osmanlı Merkez Teşkilatı'),
    cografya: t('Yer\'in Yapısı ve Oluşum Süreçleri | Su, Toprak ve Bitkiler | Nüfus ve Göç | Ekonomik Faaliyetler ve Kaynaklar | Bölgeler ve Ülkeler | Afetler'),
    felsefe: t('Felsefeyi Tanıma | Felsefe ile Düşünme | Varlık Felsefesi | Bilgi Felsefesi | Bilim Felsefesi | Ahlak Felsefesi | Din, Siyaset ve Sanat Felsefesi'),
    ingilizce: t('School Life | Plans | Legendary Figures | Traditions | Travel | Helpful Tips | Food and Festivals | Digital Era | Modern Heroes | Shopping'),
    din: DIN_LISE, almanca: ALMANCA, gorsel: GORSEL, muzik: MUZIK, beden: BEDEN,
  },
  11: {
    edebiyat: t('Edebiyat ve Toplum | Hikâye | Şiir (Tanzimat\'tan Cumhuriyet\'e) | Makale ve Sohbet | Roman | Tiyatro | Eleştiri ve Mülakat | Cümle Bilgisi'),
    matematik: t('Trigonometri | Analitik Geometri | Fonksiyonlarda Uygulamalar | Denklem ve Eşitsizlik Sistemleri | Çember ve Daire | Uzay Geometri | Olasılık'),
    fizik: t('Kuvvet ve Hareket (Vektörler, Newton, Atışlar) | İş, Enerji ve Momentum | Tork ve Denge | Elektrik ve Manyetizma'),
    kimya: t('Modern Atom Teorisi | Gazlar | Sıvı Çözeltiler ve Çözünürlük | Kimyasal Tepkimelerde Enerji | Tepkime Hızları | Kimyasal Denge'),
    biyoloji: t('İnsan Fizyolojisi: Sistemler | Duyu Organları | Komünite ve Popülasyon Ekolojisi'),
    tarih: t('Değişen Dünya Dengeleri | Değişim Çağında Avrupa ve Osmanlı | Uluslararası İlişkilerde Denge Stratejisi | Devrimler Çağı | Sermaye ve Emek | Değişen Gündelik Hayat'),
    cografya: t('Biyoçeşitlilik | Nüfus Politikaları | Şehirler ve Etki Alanları | Türkiye Ekonomisi | Küresel Ortam: Bölgeler ve Ülkeler | Çevre ve Toplum'),
    felsefe: t('MÖ 6. yy - MS 2. yy Felsefesi | MS 2. - 15. yy Felsefesi | 15. - 17. yy Felsefesi | 18. - 19. yy Felsefesi | 20. yy Felsefesi'),
    ingilizce: t('Future Jobs | Hobbies and Skills | Hard Times | What a Life | Back to the Past | Open Your Heart | Facts about Turkey | Sports | My Friends | Values and Norms'),
    din: DIN_LISE, almanca: ALMANCA, beden: BEDEN,
  },
  12: {
    edebiyat: t('Cumhuriyet Dönemi Şiiri | Cumhuriyet Dönemi Hikâye ve Romanı | Tiyatro | Deneme ve Söylev | Dünya Edebiyatı | Dil Bilgisi Tekrarı | Paragraf ve Anlam Bilgisi'),
    matematik: t('Üstel ve Logaritmik Fonksiyonlar | Diziler | Trigonometri | Dönüşümler | Türev | İntegral | Çemberin Analitik İncelenmesi'),
    fizik: t('Çembersel Hareket | Basit Harmonik Hareket | Dalga Mekaniği | Atom Fiziği ve Radyoaktivite | Modern Fizik | Modern Fiziğin Teknolojideki Uygulamaları'),
    kimya: t('Kimya ve Elektrik | Karbon Kimyasına Giriş | Organik Bileşikler | Enerji Kaynakları ve Bilimsel Gelişmeler'),
    biyoloji: t('Genden Proteine | Canlılarda Enerji Dönüşümleri | Bitki Biyolojisi | Canlılar ve Çevre'),
    inkilap: t('20. yy Başlarında Osmanlı | Millî Mücadele | Atatürkçülük ve Türk İnkılabı | İki Savaş Arası Türkiye ve Dünya | II. Dünya Savaşı Sürecinde Türkiye | II. Dünya Savaşı Sonrası Türkiye ve Dünya | Toplumsal Devrim Çağı | XXI. Yüzyıl Eşiğinde Türkiye ve Dünya'),
    cografya: t('Doğal Sistemler | Beşeri Sistemler | Küresel Ortam | Çevre ve Toplum'),
    ingilizce: t('Music | Friendship | Human Rights | Coming Soon | Psychology | Favors | News Stories | Alternative Energy | Technology | Manners'),
    din: DIN_LISE, beden: BEDEN,
  },
};

export const STAGES: { name: string; grades: Grade[]; emoji: string }[] = [
  { name: 'İlkokul', grades: [1, 2, 3, 4], emoji: '🚲' },
  { name: 'Ortaokul', grades: [5, 6, 7, 8], emoji: '🛵' },
  { name: 'Lise', grades: [9, 10, 11, 12], emoji: '🏎️' },
];

export const stageOf = (g: Grade) => STAGES.find((s) => s.grades.includes(g))!;

export function subjectsFor(grade: Grade): Subject[] {
  return Object.keys(CURRICULUM[grade]).map((id) => SUBJECTS[id]);
}

export function baseTopics(grade: Grade, subjectId: string): string[] {
  return CURRICULUM[grade]?.[subjectId] ?? [];
}

// Deneme sınavı şablonları (soru sayıları ve net hesabı)
export interface ExamTemplate {
  type: ExamType;
  label: string;
  wrongPenalty: number; // kaç yanlış bir doğruyu götürür (0 = götürmez)
  sections: { subjectId: string; label: string; questions: number }[];
}

export const EXAM_TEMPLATES: ExamTemplate[] = [
  {
    type: 'LGS', label: 'LGS Denemesi (8. sınıf)', wrongPenalty: 3,
    sections: [
      { subjectId: 'turkce', label: 'Türkçe', questions: 20 },
      { subjectId: 'matematik', label: 'Matematik', questions: 20 },
      { subjectId: 'fen', label: 'Fen Bilimleri', questions: 20 },
      { subjectId: 'inkilap', label: 'İnkılap Tarihi', questions: 10 },
      { subjectId: 'din', label: 'Din Kültürü', questions: 10 },
      { subjectId: 'ingilizce', label: 'İngilizce', questions: 10 },
    ],
  },
  {
    type: 'TYT', label: 'TYT Denemesi', wrongPenalty: 4,
    sections: [
      { subjectId: 'edebiyat', label: 'Türkçe', questions: 40 },
      { subjectId: 'tarih', label: 'Sosyal Bilimler', questions: 20 },
      { subjectId: 'matematik', label: 'Temel Matematik', questions: 40 },
      { subjectId: 'fizik', label: 'Fen Bilimleri', questions: 20 },
    ],
  },
  {
    type: 'AYT', label: 'AYT Denemesi', wrongPenalty: 4,
    sections: [
      { subjectId: 'matematik', label: 'Matematik', questions: 40 },
      { subjectId: 'fizik', label: 'Fizik', questions: 14 },
      { subjectId: 'kimya', label: 'Kimya', questions: 13 },
      { subjectId: 'biyoloji', label: 'Biyoloji', questions: 13 },
      { subjectId: 'edebiyat', label: 'Edebiyat', questions: 24 },
      { subjectId: 'tarih', label: 'Tarih', questions: 21 },
      { subjectId: 'cografya', label: 'Coğrafya', questions: 18 },
      { subjectId: 'felsefe', label: 'Felsefe Grubu', questions: 12 },
    ],
  },
  {
    type: 'Genel', label: 'Okul / Genel Deneme', wrongPenalty: 0,
    sections: [
      { subjectId: 'turkce', label: 'Türkçe', questions: 20 },
      { subjectId: 'matematik', label: 'Matematik', questions: 20 },
    ],
  },
];

export const templateOf = (type: ExamType) => EXAM_TEMPLATES.find((x) => x.type === type)!;

export function defaultExamType(grade: Grade): ExamType {
  if (grade >= 5 && grade <= 8) return 'LGS';
  if (grade >= 9) return 'TYT';
  return 'Genel';
}
