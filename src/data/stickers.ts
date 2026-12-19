import type { StickerItem, StickerPack } from '../types/messenger';

export const STICKER_IMAGES = {
  wave: '/src/assets/images/duck_sticker_wave_1797611739612.jpg',
  cool: '/src/assets/images/duck_sticker_cool_1797611741425.jpg',
  love: '/src/assets/images/duck_sticker_love_1797611739491.jpg',
  coffee: '/src/assets/images/duck_sticker_coffee_1797611741145.jpg',
  party: '/src/assets/images/duck_sticker_party_1797611741475.jpg',
  crown: '/src/assets/images/duck_sticker_crown_1797611740940.jpg',
};

export const STICKER_PACKS: StickerPack[] = [
  {
    id: 'duck-premium',
    name: 'Утята Премиум',
    subtitle: 'Фирменный стикерпак DuckGram',
    iconEmoji: '🦆',
    coverStickerId: 'dp-wave',
    stickers: [
      {
        id: 'dp-wave',
        packId: 'duck-premium',
        title: 'Привет, кря!',
        emoji: '👋',
        source: 'image',
        imageUrl: STICKER_IMAGES.wave,
      },
      {
        id: 'dp-cool',
        packId: 'duck-premium',
        title: 'Крутой утёнок',
        emoji: '😎',
        source: 'image',
        imageUrl: STICKER_IMAGES.cool,
      },
      {
        id: 'dp-love',
        packId: 'duck-premium',
        title: 'Любовь и кря',
        emoji: '❤️',
        source: 'image',
        imageUrl: STICKER_IMAGES.love,
      },
      {
        id: 'dp-coffee',
        packId: 'duck-premium',
        title: 'Утренний кофе',
        emoji: '☕',
        source: 'image',
        imageUrl: STICKER_IMAGES.coffee,
      },
      {
        id: 'dp-party',
        packId: 'duck-premium',
        title: 'Праздник в пруду',
        emoji: '🎉',
        source: 'image',
        imageUrl: STICKER_IMAGES.party,
      },
      {
        id: 'dp-crown',
        packId: 'duck-premium',
        title: 'Царь уток',
        emoji: '👑',
        source: 'image',
        imageUrl: STICKER_IMAGES.crown,
      },
    ],
  },
  {
    id: 'duck-emotions',
    name: 'Кряк-Эмоции',
    subtitle: 'Прозрачные уточки на все случаи',
    iconEmoji: '🐥',
    coverStickerId: 'de-laugh',
    stickers: [
      { id: 'de-laugh', packId: 'duck-emotions', title: 'Смеётся', emoji: '😂', source: 'svg', svgVariant: 'laugh' },
      { id: 'de-shock', packId: 'duck-emotions', title: 'В шоке!', emoji: '😱', source: 'svg', svgVariant: 'shock' },
      { id: 'de-sleep', packId: 'duck-emotions', title: 'Спит', emoji: '😴', source: 'svg', svgVariant: 'sleep' },
      { id: 'de-bread', packId: 'duck-emotions', title: 'Хочу хлеб', emoji: '🍞', source: 'svg', svgVariant: 'bread' },
      { id: 'de-think', packId: 'duck-emotions', title: 'Думаю...', emoji: '🤔', source: 'svg', svgVariant: 'think' },
      { id: 'de-angry', packId: 'duck-emotions', title: 'Сердится', emoji: '😠', source: 'svg', svgVariant: 'angry' },
      { id: 'de-bath', packId: 'duck-emotions', title: 'В пенной ванне', emoji: '🛁', source: 'svg', svgVariant: 'bath' },
      { id: 'de-dev', packId: 'duck-emotions', title: 'Утка-кодер', emoji: '💻', source: 'svg', svgVariant: 'dev' },
      { id: 'de-cry', packId: 'duck-emotions', title: 'Грустно кря', emoji: '😢', source: 'svg', svgVariant: 'cry' },
      { id: 'de-detective', packId: 'duck-emotions', title: 'Утка-сыщик', emoji: '🕵️', source: 'svg', svgVariant: 'detective' },
      { id: 'de-star', packId: 'duck-emotions', title: 'Звезда', emoji: '⭐', source: 'svg', svgVariant: 'star' },
      { id: 'de-dance', packId: 'duck-emotions', title: 'Танцует', emoji: '💃', source: 'svg', svgVariant: 'dance' },
    ],
  },
  {
    id: 'duck-daily',
    name: 'Прудовые будни',
    subtitle: 'Повар, музыкант, волшебник и отпуск',
    iconEmoji: '🎁',
    coverStickerId: 'dd-chef',
    stickers: [
      { id: 'dd-chef', packId: 'duck-daily', title: 'Шеф-повар', emoji: '👨‍🍳', source: 'svg', svgVariant: 'chef' },
      { id: 'dd-music', packId: 'duck-daily', title: 'Диджей кря', emoji: '🎧', source: 'svg', svgVariant: 'music' },
      { id: 'dd-rain', packId: 'duck-daily', title: 'Под зонтиком', emoji: '☔', source: 'svg', svgVariant: 'rain' },
      { id: 'dd-wizard', packId: 'duck-daily', title: 'Маг пруда', emoji: '🧙', source: 'svg', svgVariant: 'wizard' },
      { id: 'dd-beach', packId: 'duck-daily', title: 'В отпуске', emoji: '🏖️', source: 'svg', svgVariant: 'beach' },
      { id: 'dd-gift', packId: 'duck-daily', title: 'Подарок тебе', emoji: '🎁', source: 'svg', svgVariant: 'gift' },
    ],
  },
];

export const ALL_STICKERS: StickerItem[] = STICKER_PACKS.flatMap((p) => p.stickers);

export function findStickerById(id?: string): StickerItem | undefined {
  if (!id) return undefined;
  return ALL_STICKERS.find((s) => s.id === id);
}

export const QUICK_REACTIONS = ['🦆', '❤️', '😂', '🔥', '👍', '👑', '🍞'];

export const EMOJI_GROUPS: { name: string; emojis: string[] }[] = [
  {
    name: 'Уточки и пруд',
    emojis: ['🦆', '🐥', '🐤', '🐣', '💛', '🧡', '👑', '🍞', '🥐', '🌊', '💧', '🛁', '🫧', '🌻', '🌼', '☀️', '⭐', '✨'],
  },
  {
    name: 'Эмоции',
    emojis: ['😀', '😄', '😁', '😂', '🤣', '😊', '😍', '🥰', '😘', '😎', '🤩', '🥳', '🤔', '😴', '😮', '😢', '😡', '🤯'],
  },
  {
    name: 'Жесты и символы',
    emojis: ['👋', '👍', '👎', '👏', '🙌', '🤝', '💪', '✌️', '🫶', '❤️', '🔥', '🎉', '🎊', '💯', '☕', '🍕', '🎵', '📌'],
  },
];
