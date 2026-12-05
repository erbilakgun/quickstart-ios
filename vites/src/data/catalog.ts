import type { Grade } from '../types';

// Eklenebilir dersler: MEB seçmeli dersleri ve okul dışı kurs / etkinlikler.
// Seçmeli ders listeleri okuldan okula ve yıldan yıla değişebilir; listede
// olmayan bir ders "Kendi dersim" ile eklenebilir.

export interface CatalogItem {
  name: string;
  emoji: string;
  color: string;
  grades: [Grade, Grade]; // uygun sınıf aralığı
  topics: string[];
}

const t = (s: string) => s.split('|').map((x) => x.trim());

export const ELECTIVES: CatalogItem[] = [
  { name: 'Okuma Becerileri', emoji: '📕', color: '#e11d48', grades: [5, 8], topics: t('Okuma Alışkanlığı | Hızlı ve Anlayarak Okuma | Eleştirel Okuma | Kitap Tanıtımı') },
  { name: 'Yazarlık ve Yazma Becerileri', emoji: '✍️', color: '#be123c', grades: [5, 8], topics: t('Yazma Süreci | Hikâye Yazma | Şiir Yazma | Deneme ve Makale') },
  { name: 'Matematik Uygulamaları', emoji: '📐', color: '#2563eb', grades: [5, 8], topics: t('Problem Çözme Stratejileri | Örüntüler | Mantıksal Akıl Yürütme | Matematik ve Günlük Hayat') },
  { name: 'Bilim Uygulamaları', emoji: '🧫', color: '#0d9488', grades: [5, 8], topics: t('Bilimsel Süreç Becerileri | Deney Tasarlama | Proje Hazırlama | Bilim Fuarı') },
  { name: 'Zekâ Oyunları', emoji: '🧩', color: '#7c3aed', grades: [5, 8], topics: t('Akıl Oyunları | Sözel Oyunlar | Sayısal Bulmacalar | Strateji Oyunları') },
  { name: 'Bilişim Teknolojileri ve Yazılım (Seçmeli)', emoji: '💻', color: '#0891b2', grades: [7, 8], topics: t('Algoritma | Blok Tabanlı Kodlama | Metin Tabanlı Kodlama | Proje Geliştirme') },
  { name: 'Çevre Eğitimi ve İklim Değişikliği', emoji: '🌳', color: '#16a34a', grades: [5, 8], topics: t('Ekosistem | İklim Değişikliği | Sürdürülebilir Yaşam | Geri Dönüşüm') },
  { name: 'Medya Okuryazarlığı', emoji: '📺', color: '#64748b', grades: [7, 8], topics: t('Medya Türleri | Haber Doğrulama | Dijital Güvenlik | Reklam ve Tüketim') },
  { name: 'Drama', emoji: '🎭', color: '#db2777', grades: [5, 8], topics: t('Isınma ve Rahatlama | Doğaçlama | Rol Oyunu | Canlandırma') },
  { name: 'Spor ve Fiziki Etkinlikler', emoji: '🏃', color: '#65a30d', grades: [5, 8], topics: t('Temel Hareketler | Takım Oyunları | Sağlıklı Yaşam | Fair Play') },
  { name: 'Kur\'an-ı Kerim', emoji: '📗', color: '#15803d', grades: [5, 12], topics: t('Elif-Ba | Kısa Sureler | Tecvid | Anlam ve Yorum') },
  { name: 'Peygamberimizin Hayatı', emoji: '🕋', color: '#0369a1', grades: [5, 12], topics: t('Mekke Dönemi | Medine Dönemi | Ahlakı | Örnek Davranışları') },
  { name: 'Halk Kültürü', emoji: '🪕', color: '#c2410c', grades: [5, 8], topics: t('Gelenek ve Görenekler | Halk Edebiyatı | El Sanatları | Bayramlar ve Kutlamalar') },
  { name: 'Yaşayan Diller ve Lehçeler', emoji: '🗣️', color: '#9333ea', grades: [5, 8], topics: t('Temel İfadeler | Dinleme | Konuşma | Kültür') },
  { name: 'Seçmeli Matematik', emoji: '➗', color: '#1d4ed8', grades: [10, 12], topics: t('Tekrar ve Pekiştirme | Problem Çözme | Sınav Hazırlık') },
  { name: 'Psikoloji', emoji: '🧠', color: '#a21caf', grades: [10, 12], topics: t('Psikolojinin Temel Süreçleri | Öğrenme, Bellek, Düşünme | Ruh Sağlığı') },
  { name: 'Sosyoloji', emoji: '👥', color: '#b45309', grades: [10, 12], topics: t('Toplum ve Birey | Toplumsal Yapı | Toplumsal Değişme | Toplumsal Kurumlar') },
  { name: 'Mantık', emoji: '🔣', color: '#4338ca', grades: [10, 12], topics: t('Mantığa Giriş | Klasik Mantık | Mantık ve Dil | Sembolik Mantık') },
  { name: 'Türk Kültür ve Medeniyet Tarihi', emoji: '🏺', color: '#92400e', grades: [10, 12], topics: t('Türk Kültürü | Devlet Teşkilatı | Bilim ve Sanat | Ekonomik Hayat') },
  { name: 'Çağdaş Türk ve Dünya Tarihi', emoji: '🌐', color: '#7f1d1d', grades: [12, 12], topics: t('20. Yüzyıl Başlarında Dünya | Soğuk Savaş | Yumuşama Dönemi | Küreselleşen Dünya') },
];

export const ACTIVITIES: CatalogItem[] = [
  { name: 'Karting', emoji: '🏎️', color: '#ef4444', grades: [1, 12], topics: t('Güvenlik Kuralları | Viraj Alma | Hız Kontrolü | Yarış Stratejisi') },
  { name: 'Robotik & Kodlama', emoji: '🤖', color: '#0ea5e9', grades: [1, 12], topics: t('Blok Kodlama (Scratch) | Sensörler | Robot Tasarımı | Arduino / Proje') },
  { name: 'Lego & Maket', emoji: '🧱', color: '#f59e0b', grades: [1, 8], topics: t('Serbest Tasarım | Mekanizmalar (dişli, kaldıraç) | Araba Maketi | Proje Sunumu') },
  { name: 'Satranç', emoji: '♟️', color: '#334155', grades: [1, 12], topics: t('Taşların Hareketi | Açılışlar | Taktikler | Oyun Sonları') },
  { name: 'Zihinden Aritmetik (Abaküs)', emoji: '🧮', color: '#8b5cf6', grades: [1, 6], topics: t('Abaküs Tanıma | Toplama-Çıkarma | Çarpma | Zihinden İşlem') },
  { name: 'İngilizce Kursu', emoji: '💬', color: '#6366f1', grades: [1, 12], topics: t('Kelime Bilgisi | Konuşma | Dinleme | Okuma ve Yazma') },
  { name: 'Piyano', emoji: '🎹', color: '#111827', grades: [1, 12], topics: t('Nota Okuma | Ritim | Gamlar | Eser Çalışma') },
  { name: 'Gitar', emoji: '🎸', color: '#b45309', grades: [3, 12], topics: t('Akorlar | Ritim | Tab Okuma | Şarkı Çalışma') },
  { name: 'Yüzme', emoji: '🏊', color: '#0284c7', grades: [1, 12], topics: t('Su Uyumu | Serbest Stil | Sırtüstü | Kurbağalama') },
  { name: 'Futbol', emoji: '⚽', color: '#16a34a', grades: [1, 12], topics: t('Top Sürme | Pas | Şut | Takım Oyunu') },
  { name: 'Basketbol', emoji: '🏀', color: '#ea580c', grades: [1, 12], topics: t('Top Sürme | Pas | Turnike | Şut') },
  { name: 'Resim Kursu', emoji: '🖌️', color: '#f97316', grades: [1, 12], topics: t('Çizim Temelleri | Renk Bilgisi | Suluboya | Perspektif') },
  { name: 'Okuma Saati', emoji: '📚', color: '#e11d48', grades: [1, 12], topics: t('Günlük Okuma | Kitap Özeti | Kelime Defteri') },
  { name: 'LGS Hazırlık', emoji: '🎯', color: '#dc2626', grades: [7, 8], topics: t('Konu Tekrarı | Soru Çözümü | Deneme Analizi | Zaman Yönetimi') },
  { name: 'YKS Hazırlık', emoji: '🎯', color: '#dc2626', grades: [11, 12], topics: t('TYT Tekrar | AYT Tekrar | Soru Bankası | Deneme Analizi') },
];

export const inRange = (it: CatalogItem, g: Grade) => g >= it.grades[0] && g <= it.grades[1];

export const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899', '#64748b'];
