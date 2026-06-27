import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/constants';

/** Угрожающие сообщения для эмуляции анализа голоса */
const THREAT_MESSAGES = [
  'Голосовые паттерны совпадают с записью 4 октября 1969...',
  'Ты звучишь знакомо. Очень знакомо.',
  'Частотный анализ указывает на совпадение с Vallejo call.',
  'Мы слышали этот голос раньше.',
  'Тональность совпадает с эталоном на 73%. Это... тревожно.',
  'Голос не совпадает. Но он всё равно слушает.',
];

/**
 * POST /api/audio-process
 * Анализирует голос (сравнивает с реальным голосом Зодиака)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { audio } = body;

    if (!audio || typeof audio !== 'string') {
      return NextResponse.json(
        { error: 'Поле audio обязательно (base64)' },
        { status: 400 }
      );
    }

    // Проверка формата base64
    if (!audio.startsWith('data:') && !/^[A-Za-z0-9+/=]+$/.test(audio.slice(0, 100))) {
      return NextResponse.json(
        { error: 'Неверный формат audio (ожидается base64)' },
        { status: 400 }
      );
    }

    // Пробуем backend
    try {
      const backendResponse = await fetch(`${BACKEND_URL}/api/zodiac/check-voice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio }),
        signal: AbortSignal.timeout(10000),
      });

      if (backendResponse.ok) {
        return NextResponse.json(await backendResponse.json());
      }
    } catch {
      /* fallback */
    }

    // Эмуляция: рандомный процент + реалистичная угроза
    const matchPercent = Math.floor(Math.random() * 40) + 30; // 30-70%
    const message = THREAT_MESSAGES[Math.floor(Math.random() * THREAT_MESSAGES.length)];

    return NextResponse.json({ matchPercent, message });
  } catch (error) {
    console.error('[API audio-process]', error);
    return NextResponse.json(
      { error: 'Ошибка анализа голоса' },
      { status: 500 }
    );
  }
}
