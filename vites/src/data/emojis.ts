export const STICKER_PACKS: { name: string; emojis: string[] }[] = [
  {
    name: 'Arabalar',
    emojis: ['🚗', '🚙', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🚕', '🚘', '🚔', '🚖', '🚌', '🚎', '🚍', '🏍️', '🛵', '🛺', '🚲', '🛴', '🦽'],
  },
  {
    name: 'Yol & Pist',
    emojis: ['🏁', '🚦', '🚥', '🛑', '⛽', '🔧', '🔩', '🛞', '🅿️', '🛣️', '🏆', '🥇', '🎖️', '⚙️', '🔋', '🗺️'],
  },
  {
    name: 'Hız & Uçuş',
    emojis: ['🚀', '✈️', '🚁', '🛸', '🚂', '🚄', '🚅', '🛩️', '⛵', '🚤', '🛳️', '🚡'],
  },
  {
    name: 'Ödüller',
    emojis: ['⭐', '🌟', '✨', '💯', '🔥', '💪', '🧠', '🎯', '👍', '👏', '🎉', '❤️', '😎', '🤩', '📚', '✏️'],
  },
];

export const MOODS = [
  { emoji: '🤩', label: 'Süper' },
  { emoji: '😊', label: 'İyi' },
  { emoji: '😐', label: 'Normal' },
  { emoji: '😴', label: 'Yorgun' },
  { emoji: '😣', label: 'Zorlandım' },
];

export const AVATARS = ['🏎️', '🚗', '🚙', '🚓', '🚒', '🚜', '🚀', '🦁', '🐯', '🦊', '🐼', '🦄', '🐉', '⚽', '🤖', '👦', '👧'];

export const INTEREST_AREAS = [
  { area: 'Arabalar ve Mekanik', emoji: '🚗' },
  { area: 'Spor', emoji: '⚽' },
  { area: 'Müzik', emoji: '🎵' },
  { area: 'Resim ve Sanat', emoji: '🎨' },
  { area: 'Bilim ve Deney', emoji: '🔬' },
  { area: 'Kodlama ve Robotik', emoji: '🤖' },
  { area: 'Okuma ve Hikâye', emoji: '📚' },
  { area: 'Matematik ve Bulmaca', emoji: '🧩' },
  { area: 'Doğa ve Hayvanlar', emoji: '🐾' },
  { area: 'Yabancı Dil', emoji: '🌍' },
  { area: 'Satranç ve Strateji', emoji: '♟️' },
  { area: 'Drama ve Sahne', emoji: '🎭' },
];

// Vites göstergesi: haftalık çalışma süresine göre "vites" seviyesi
export const GEARS = [
  { gear: 'N', label: 'Boşta', min: 0 },
  { gear: '1', label: '1. Vites', min: 30 },
  { gear: '2', label: '2. Vites', min: 120 },
  { gear: '3', label: '3. Vites', min: 240 },
  { gear: '4', label: '4. Vites', min: 420 },
  { gear: '5', label: '5. Vites', min: 600 },
  { gear: 'T', label: 'Turbo!', min: 900 },
];
