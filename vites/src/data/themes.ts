export interface Theme {
  id: string;
  name: string;
  emoji: string;
  dark: boolean;
  vars: {
    bg: string;
    bg2: string;
    surface: string;
    text: string;
    muted: string;
    primary: string;
    accent: string;
    border: string;
  };
}

// Her çocuk kendi temasını seçer; tema CSS değişkenleri olarak uygulanır.
export const THEMES: Theme[] = [
  {
    id: 'yaris', name: 'Yarış Pisti', emoji: '🏎️', dark: false,
    vars: { bg: '#fff7ed', bg2: '#ffe4e6', surface: '#ffffff', text: '#1f1720', muted: '#78716c', primary: '#ef4444', accent: '#f59e0b', border: '#fde2d6' },
  },
  {
    id: 'gece', name: 'Gece Sürüşü', emoji: '🌙', dark: true,
    vars: { bg: '#0b1020', bg2: '#1e1b4b', surface: '#141a2e', text: '#e5e7eb', muted: '#94a3b8', primary: '#22d3ee', accent: '#a78bfa', border: '#24304d' },
  },
  {
    id: 'polis', name: 'Devriye', emoji: '🚓', dark: false,
    vars: { bg: '#eff6ff', bg2: '#e0e7ff', surface: '#ffffff', text: '#0f172a', muted: '#64748b', primary: '#2563eb', accent: '#ef4444', border: '#dbe4ff' },
  },
  {
    id: 'orman', name: 'Arazi Macerası', emoji: '🚙', dark: false,
    vars: { bg: '#f0fdf4', bg2: '#dcfce7', surface: '#ffffff', text: '#052e16', muted: '#4b6355', primary: '#16a34a', accent: '#ca8a04', border: '#cdeed8' },
  },
  {
    id: 'uzay', name: 'Uzay Roketi', emoji: '🚀', dark: true,
    vars: { bg: '#0f0a1f', bg2: '#2e1065', surface: '#1a1333', text: '#f3e8ff', muted: '#a8a3c2', primary: '#c084fc', accent: '#f472b6', border: '#2f2650' },
  },
  {
    id: 'okyanus', name: 'Sahil Yolu', emoji: '🌊', dark: false,
    vars: { bg: '#ecfeff', bg2: '#cffafe', surface: '#ffffff', text: '#083344', muted: '#4b7280', primary: '#0891b2', accent: '#f97316', border: '#c7eef5' },
  },
  {
    id: 'seker', name: 'Şeker Kamyon', emoji: '🍭', dark: false,
    vars: { bg: '#fdf4ff', bg2: '#fce7f3', surface: '#ffffff', text: '#3b0a2a', muted: '#86677a', primary: '#db2777', accent: '#8b5cf6', border: '#f5d4ea' },
  },
  {
    id: 'insaat', name: 'İş Makinesi', emoji: '🚜', dark: false,
    vars: { bg: '#fefce8', bg2: '#fef08a', surface: '#ffffff', text: '#1c1917', muted: '#6b6255', primary: '#eab308', accent: '#1c1917', border: '#f3e8a6' },
  },
];

export const themeOf = (id: string) => THEMES.find((t) => t.id === id) ?? THEMES[0];
