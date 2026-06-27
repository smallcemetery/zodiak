/** Константы Express-сервера */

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

export const ZODIAC_FACTS = [
  'Первое подтверждённое убийство — 20 декабря 1968 года, Vallejo, CA.',
  '408-символьный шифр был расшифрован через 4 дня.',
  '340-символьный шифр оставался неразгаданным 51 год.',
  'Зодиак звонил в полицию после преступлений.',
  'Paul Stine был застрелен 11 октября 1969 года.',
];

/** Таблица замены Z408 */
export const Z408_SUBSTITUTION: Record<string, string> = {
  A: 'E', B: 'T', C: 'A', D: 'O', E: 'I', F: 'S',
  G: 'N', H: 'R', I: 'H', J: 'D', K: 'L', L: 'U',
  M: 'C', N: 'M', O: 'F', P: 'W', Q: 'Y', R: 'P',
  S: 'G', T: 'B', U: 'V', V: 'K', W: 'X', X: 'J',
  Y: 'Q', Z: 'Z',
};

export const THREAT_MESSAGES = [
  'Голосовые паттерны совпадают с записью 4 октября 1969...',
  'Ты звучишь знакомо. Очень знакомо.',
  'Частотный анализ указывает на совпадение с Vallejo call.',
  'Мы слышали этот голос раньше.',
  'Тональность совпадает с эталоном. Это... тревожно.',
];

export const CHASE_DIRECTIONS = ['up', 'down', 'left', 'right'] as const;
export type ChaseDirection = (typeof CHASE_DIRECTIONS)[number];
