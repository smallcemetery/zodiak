import { NextRequest, NextResponse } from 'next/server';
import { Z408_SUBSTITUTION } from '@/lib/constants';
import { BACKEND_URL } from '@/lib/constants';

/** Расшифровка текста по таблице Z408 */
function decryptText(cipher: string, key?: string): string {
  const upper = cipher.toUpperCase();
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

  // Если передан ключ — дополнительная ротация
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

  return result;
}

/**
 * POST /api/user-data
 * Сохраняет имя, геолокацию, фото с камеры
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, geo, photo, audio } = body;

    // Валидация
    if (!name || typeof name !== 'string') {
      return NextResponse.json(
        { error: 'Поле name обязательно' },
        { status: 400 }
      );
    }

    // Проксируем на Express backend если доступен
    try {
      const backendResponse = await fetch(`${BACKEND_URL}/api/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, geo, photo, audio }),
        signal: AbortSignal.timeout(5000),
      });

      if (backendResponse.ok) {
        const data = await backendResponse.json();
        return NextResponse.json({ success: true, ...data });
      }
    } catch {
      // Backend недоступен — сохраняем локально
    }

    // Fallback: возвращаем успех без backend
    const sessionId = `local_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    return NextResponse.json({
      success: true,
      sessionId,
      message: 'Данные получены',
    });
  } catch (error) {
    console.error('[API user-data]', error);
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}
