// Turbo veri modeli. Tüm kayıtlar childId ile bir çocuğa bağlıdır; böylece
// sistem tek bir aileden çok aileli / çok çocuklu bir platforma büyüyebilir.

export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface Child {
  id: string;
  name: string;
  birthDate?: string;
  school?: string;
  grade: Grade; // şu anki sınıfı
  avatar: string; // emoji
  themeId: string;
  dailyGoalMin: number;
  createdAt: string;
}

export type TopicStatus = 'todo' | 'learning' | 'done';

export interface StudyLog {
  id: string;
  childId: string;
  date: string; // YYYY-MM-DD
  grade: Grade;
  subjectId: string;
  topic?: string;
  minutes: number;
  note: string;
  mood: string; // emoji
  stickers: string[];
}

export interface ExamResult {
  subjectId: string;
  label: string;
  correct: number;
  wrong: number;
  blank: number;
}

export type ExamType = 'LGS' | 'TYT' | 'AYT' | 'Genel';

export interface Exam {
  id: string;
  childId: string;
  date: string;
  name: string;
  type: ExamType;
  grade: Grade;
  results: ExamResult[];
  note: string;
}

export interface SchoolGrade {
  id: string;
  childId: string;
  grade: Grade;
  term: 1 | 2;
  subjectId: string;
  kind: string; // Yazılı 1, Proje, Performans...
  score: number;
  date: string;
}

export type DevCategory = 'akademik' | 'sosyal' | 'duygusal' | 'fiziksel' | 'öğretmen';

export interface DevNote {
  id: string;
  childId: string;
  date: string;
  category: DevCategory;
  author: string;
  text: string;
}

export interface InterestEval {
  id: string;
  childId: string;
  date: string;
  area: string;
  emoji: string;
  level: number; // 1-5
  note: string;
}

export interface CustomSubject {
  id: string;
  childId: string;
  grade: Grade;
  name: string;
  emoji: string;
  color: string;
  kind: 'seçmeli' | 'etkinlik' | 'özel';
}

export interface AppData {
  version: 1;
  children: Child[];
  logs: StudyLog[];
  exams: Exam[];
  grades: SchoolGrade[];
  devNotes: DevNote[];
  interests: InterestEval[];
  // key: `${childId}:${grade}:${subjectId}`
  topicStatus: Record<string, Record<string, TopicStatus>>;
  subjectStickers: Record<string, string[]>;
  customTopics: Record<string, string[]>;
  customSubjects: CustomSubject[];
  settings: AppSettings;
}

export interface AppSettings {
  appName?: string;
  carColor: string;
  heroPhoto?: string; // ebeveynin yüklediği giriş görseli (data URL)
}
