import { NextRequest, NextResponse } from 'next/server';
import { Z408_SUBSTITUTION } from '@/lib/constants';
import { BACKEND_URL } from '@/lib/constants';

/** Известная расшифровка Z408 (фрагмент) */
const Z408_KNOWN = 'I LIKE KILLING PEOPLE BECAUSE IT IS SO MUCH FUN';

function decryptLocally(cipher: string, key?: string): { decrypted: string; isCorrect: boolean } {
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
    upper === Z408_KNOWN.replace(/[^A-Z\s]/g, '');

  return { decrypted: result, isCorrect };
}

/**
 * POST /api/zodiac-cipher
 * Принимает шифр, возвращает расшифровку (имитация)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cipher, key } = body;

    if (!cipher || typeof cipher !== 'string') {
      return NextResponse.json(
        { error: 'Поле cipher обязательно' },
        { status: 400 }
      );
    }

    if (cipher.length > 10000) {
      return NextResponse.json(
        { error: 'Шифр слишком длинный (макс. 10000 символов)' },
        { status: 400 }
      );
    }

    // Пробуем backend
    try {
      const backendResponse = await fetch(`${BACKEND_URL}/api/zodiac/decrypt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cipher, key }),
        signal: AbortSignal.timeout(5000),
      });

      if (backendResponse.ok) {
        return NextResponse.json(await backendResponse.json());
      }
    } catch {
      /* fallback ниже */
    }

    const result = decryptLocally(cipher, key);
    return NextResponse.json(result);
  } catch (error) {
    console.error('[API zodiac-cipher]', error);
    return NextResponse.json(
      { error: 'Ошибка расшифровки' },
      { status: 500 }
    );
  }
}
