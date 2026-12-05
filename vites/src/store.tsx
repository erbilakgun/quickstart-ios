import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppData, Child, DevNote, Exam, Grade, InterestEval, SchoolGrade, StudyLog, TopicStatus } from './types';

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
  replaceAll(d: AppData): void;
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
