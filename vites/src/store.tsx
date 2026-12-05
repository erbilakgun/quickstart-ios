import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SUBJECTS, baseTopics, subjectsFor, type Subject } from './data/curriculum';
import type { AppData, AppSettings, Child, CustomSubject, DevNote, Exam, Grade, InterestEval, SchoolGrade, StudyLog, TopicStatus } from './types';

// ---- Depolama katmanı -------------------------------------------------------
// Şimdilik tarayıcıda (localStorage) saklanır. İleride çok kullanıcılı bir
// platforma geçerken yalnızca bu adaptör (ör. Firebase / Supabase) değişir.
export interface StorageAdapter {
  load(): AppData | null;
  save(data: AppData): void;
}

const KEY = 'vites:data:v1';

export const localAdapter: StorageAdapter = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as AppData) : null;
    } catch {
      return null;
    }
  },
  save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* depolama kapalıysa veriler yalnızca bu oturumda kalır */
    }
  },
};

export const emptyData = (): AppData => ({
  version: 1,
  children: [],
  logs: [],
  exams: [],
  grades: [],
  devNotes: [],
  interests: [],
  topicStatus: {},
  subjectStickers: {},
  customTopics: {},
  customSubjects: [],
  settings: { carColor: '#b8c0cc' },
});

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const subjectKey = (childId: string, grade: Grade, subjectId: string) => `${childId}:${grade}:${subjectId}`;

type ListKey = 'logs' | 'exams' | 'grades' | 'devNotes' | 'interests';
type ItemOf<K extends ListKey> = AppData[K][number];

interface Store {
  data: AppData;
  addChild(c: Omit<Child, 'id' | 'createdAt'>): Child;
  updateChild(id: string, patch: Partial<Child>): void;
  removeChild(id: string): void;
  addLog(l: Omit<StudyLog, 'id'>): void;
  addExam(e: Omit<Exam, 'id'>): void;
  addGrade(g: Omit<SchoolGrade, 'id'>): void;
  addDevNote(n: Omit<DevNote, 'id'>): void;
  addInterest(i: Omit<InterestEval, 'id'>): void;
  removeItem<K extends ListKey>(list: K, id: string): void;
  setTopicStatus(key: string, topic: string, status: TopicStatus): void;
  setStickers(key: string, stickers: string[]): void;
  addCustomTopic(key: string, topic: string): void;
  removeCustomTopic(key: string, topic: string): void;
  addCustomSubject(s: Omit<CustomSubject, 'id'>, topics: string[]): CustomSubject;
  removeCustomSubject(id: string): void;
  replaceAll(d: AppData): void;
  setSettings(patch: Partial<AppSettings>): void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children, adapter = localAdapter }: { children: ReactNode; adapter?: StorageAdapter }) {
  const [data, setData] = useState<AppData>(() => ({ ...emptyData(), ...(adapter.load() ?? {}) }));

  useEffect(() => adapter.save(data), [data, adapter]);

  const store = useMemo<Store>(() => {
    const push = <K extends ListKey>(list: K, item: Omit<ItemOf<K>, 'id'>) =>
      setData((d) => ({ ...d, [list]: [...d[list], { ...item, id: uid() }] }));
    return {
      data,
      addChild(c) {
        const child: Child = { ...c, id: uid(), createdAt: new Date().toISOString() };
        setData((d) => ({ ...d, children: [...d.children, child] }));
        return child;
      },
      updateChild: (id, patch) =>
        setData((d) => ({ ...d, children: d.children.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      removeChild: (id) =>
        setData((d) => ({
          ...d,
          children: d.children.filter((c) => c.id !== id),
          logs: d.logs.filter((x) => x.childId !== id),
          exams: d.exams.filter((x) => x.childId !== id),
          grades: d.grades.filter((x) => x.childId !== id),
          devNotes: d.devNotes.filter((x) => x.childId !== id),
          interests: d.interests.filter((x) => x.childId !== id),
        })),
      addLog: (l) => push('logs', l),
      addExam: (e) => push('exams', e),
      addGrade: (g) => push('grades', g),
      addDevNote: (n) => push('devNotes', n),
      addInterest: (i) => push('interests', i),
      removeItem: (list, id) =>
        setData((d) => ({ ...d, [list]: (d[list] as { id: string }[]).filter((x) => x.id !== id) })),
      setTopicStatus: (key, topic, status) =>
        setData((d) => ({ ...d, topicStatus: { ...d.topicStatus, [key]: { ...d.topicStatus[key], [topic]: status } } })),
      setStickers: (key, stickers) => setData((d) => ({ ...d, subjectStickers: { ...d.subjectStickers, [key]: stickers } })),
      addCustomTopic: (key, topic) =>
        setData((d) => ({ ...d, customTopics: { ...d.customTopics, [key]: [...(d.customTopics[key] ?? []), topic] } })),
      removeCustomTopic: (key, topic) =>
        setData((d) => ({ ...d, customTopics: { ...d.customTopics, [key]: (d.customTopics[key] ?? []).filter((x) => x !== topic) } })),
      addCustomSubject(cs, topics) {
        const subject: CustomSubject = { ...cs, id: 'x_' + uid() };
        const key = subjectKey(cs.childId, cs.grade, subject.id);
        setData((d) => ({
          ...d,
          customSubjects: [...d.customSubjects, subject],
          customTopics: topics.length ? { ...d.customTopics, [key]: topics } : d.customTopics,
        }));
        return subject;
      },
      removeCustomSubject: (id) =>
        setData((d) => ({ ...d, customSubjects: d.customSubjects.filter((x) => x.id !== id) })),
      setSettings: (patch) => setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
      replaceAll: (d) => setData({ ...emptyData(), ...d }),
    };
  }, [data]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider eksik');
  return s;
}

export function useChild(childId: string | undefined) {
  const { data } = useStore();
  return data.children.find((c) => c.id === childId);
}

// ---- Ders yardımcıları: MEB dersleri + çocuğa eklenen dersler -----------------
export function childSubjects(data: AppData, childId: string, grade: Grade): Subject[] {
  return [...subjectsFor(grade), ...data.customSubjects.filter((s) => s.childId === childId && s.grade === grade)];
}

export function subjectOf(data: AppData, id: string): Subject | undefined {
  return SUBJECTS[id] ?? data.customSubjects.find((s) => s.id === id);
}

export function topicsOf(data: AppData, childId: string, grade: Grade, subjectId: string): string[] {
  return [...baseTopics(grade, subjectId), ...(data.customTopics[subjectKey(childId, grade, subjectId)] ?? [])];
}
