/** Константы приложения — реальные факты дела Зодиака */

export const ZODIAC_FACTS = [
  'Первое подтверждённое убийство — Дэвид Фаррадей и Бетти Лоу Дженсен, 20 декабря 1968 года, Vallejo, CA.',
  'Зодиак использовал символ перечёркнутого круга (⊕) как свою подпись.',
  '408-символьный шифр был расшифрован учителем Донaldом Хardenом и его женой через 4 дня.',
  '340-символьный шифр оставался неразгаданным 51 год — до декабря 2020 года.',
  'Зодиак звонил в полицию и телевизионные станции, представляясь собственным именем.',
  'Письмо от 1 августа 1969 содержало три части шифра для трёх газет.',
  'Paul Stine был застрелен в такси 11 октября 1969 года в San Francisco.',
  'Зодиак утверждал, что убил 37 человек, полиция подтвердила 5.',
];

/** Символы из шифра Зодиака для скрытой подсветки */
export const CIPHER_SYMBOLS = ['⊕', '◉', '▲', '◆', '☉', '✠', '☍'];

/** Реальные координаты мест преступлений Зодиака */
export const ZODIAC_LOCATIONS = [
  {
    name: 'Lake Herman Road',
    latitude: 38.1378,
    longitude: -122.1297,
    date: '1968-12-20',
    description: 'Место убийства Фаррадея и Дженсен',
  },
  {
    name: 'Blue Rock Springs Park',
    latitude: 38.1125,
    longitude: -122.2278,
    date: '1969-07-04',
    description: 'Место стрельбы в Дарлен и Майкла',
  },
  {
    name: 'Presidio Heights',
    latitude: 37.7889,
    longitude: -122.4467,
    date: '1969-10-11',
    description: 'Убийство таксиста Paul Stine',
  },
  {
    name: 'Berryessa Road',
    latitude: 38.5569,
    longitude: -122.1669,
    date: '1969-09-27',
    description: 'Нападение на Сесилию и Брайана',
  },
];

/** Простая таблица замены для демо-расшифровки (основана на шифре Z408) */
export const Z408_SUBSTITUTION: Record<string, string> = {
  'A': 'E', 'B': 'T', 'C': 'A', 'D': 'O', 'E': 'I', 'F': 'S',
  'G': 'N', 'H': 'R', 'I': 'H', 'J': 'D', 'K': 'L', 'L': 'U',
  'M': 'C', 'N': 'M', 'O': 'F', 'P': 'W', 'Q': 'Y', 'R': 'P',
  'S': 'G', 'T': 'B', 'U': 'V', 'V': 'K', 'W': 'X', 'X': 'J',
  'Y': 'Q', 'Z': 'Z',
};

/** Реальное письмо Зодиака (фрагмент, 29 июля 1969) */
export const ZODIAC_LETTER = `This is the Zodiac speaking.

I like killing people because it is so much fun. It is more fun than killing wild game in the forest because man is the most dangerous animal of all.

To kill something gives me the most thrilling experience. It is even better than getting your rocks off with a girl.

The best part of it is that when I die I will be reborn in paradise and all the (people) I have killed will become my slaves.

I will not give you my name because you will try to slow me down or stop my collecting of slaves for my afterlife.

⊕`;

export const STORAGE_KEYS = {
  IS_SCARED: 'zodiac_isScared',
  FIRST_VISIT: 'zodiac_firstVisit',
  SESSION_ID: 'zodiac_sessionId',
  PERMISSIONS: 'zodiac_permissions',
  USER_NAME: 'zodiac_userName',
} as const;

export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
