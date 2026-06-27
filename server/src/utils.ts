import { ZODIAC_LOCATIONS, Z408_SUBSTITUTION, THREAT_MESSAGES } from './constants.js';

/** Расстояние между двумя точками (формула Haversine) в км */
export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Найти ближайшее место преступления */
export function findNearestLocation(lat: number, lng: number) {
  let nearest = ZODIAC_LOCATIONS[0];
  let minDistance = Infinity;

  for (const loc of ZODIAC_LOCATIONS) {
    const dist = haversineDistance(lat, lng, loc.latitude, loc.longitude);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = loc;
    }
  }

  return { ...nearest, distanceKm: minDistance };
}

/** Расшифровка шифра Z408 */
export function decryptCipher(cipher: string, key?: string): { decrypted: string; isCorrect: boolean } {
  const upper = cipher.toUpperCase().replace(/[^A-Z\s]/g, '');
  let result = '';

  for (const char of upper) {
    if (Z408_SUBSTITUTION[char]) {
      result += Z408_SUBSTITUTION[char];
    } else if (char === ' ') {
      result += ' ';
    } else {
      result += char;
    }
  }

  if (key) {
    const shift = key.length % 26;
    result = result
      .split('')
      .map((c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90) {
          return String.fromCharCode(((code - 65 + shift) % 26) + 65);
        }
        return c;
      })
      .join('');
  }

  const isCorrect =
    result.includes('KILL') ||
    result.includes('ZODIAC') ||
    result.includes('PEOPLE');

  return { decrypted: result, isCorrect };
}

/** Эмуляция анализа голоса */
export function analyzeVoice(_audioBase64: string): { matchPercent: number; message: string } {
  const matchPercent = Math.floor(Math.random() * 45) + 25;
  const message = THREAT_MESSAGES[Math.floor(Math.random() * THREAT_MESSAGES.length)];
  return { matchPercent, message };
}

/** Валидация входных данных сессии */
export function validateSessionBody(body: unknown): {
  valid: boolean;
  error?: string;
  data?: {
    name: string;
    geo?: { latitude: number; longitude: number } | null;
    photo?: string | null;
    audio?: string | null;
  };
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Тело запроса должно быть JSON-объектом' };
  }

  const { name, geo, photo, audio } = body as Record<string, unknown>;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return { valid: false, error: 'Поле name обязательно' };
  }

  if (name.length > 200) {
    return { valid: false, error: 'Имя слишком длинное (макс. 200 символов)' };
  }

  if (geo !== undefined && geo !== null) {
    if (typeof geo !== 'object') {
      return { valid: false, error: 'geo должен быть объектом' };
    }
    const g = geo as Record<string, unknown>;
    if (typeof g.latitude !== 'number' || typeof g.longitude !== 'number') {
      return { valid: false, error: 'geo.latitude и geo.longitude обязательны' };
    }
  }

  return {
    valid: true,
    data: {
      name: name.trim(),
      geo: geo as { latitude: number; longitude: number } | null,
      photo: typeof photo === 'string' ? photo : null,
      audio: typeof audio === 'string' ? audio : null,
    },
  };
}
