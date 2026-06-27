'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseCreepyTextOptions {
  /** Интервал смены цвета в мс (по умолчанию 3000) */
  intervalMs?: number;
  /** Сколько пикселей/символов менять за раз */
  pixelsPerTick?: number;
}

interface UseCreepyTextReturn {
  /** Текущий индекс символа, до которого текст красный */
  redIndex: number;
  /** Получить цвет символа по индексу */
  getCharColor: (index: number) => string;
  /** Сбросить анимацию */
  reset: () => void;
  /** Прогресс (0-1) */
  progress: number;
  totalChars: number;
}

/**
 * Хук для анимации «ползучего» текста — постепенная смена цвета на красный
 */
export function useCreepyText(
  text: string,
  options: UseCreepyTextOptions = {}
): UseCreepyTextReturn {
  const { intervalMs = 3000, pixelsPerTick = 1 } = options;
  const [redIndex, setRedIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const totalChars = text.length;

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setRedIndex((prev) => {
        if (prev >= totalChars) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return prev;
        }
        return prev + pixelsPerTick;
      });
    }, intervalMs);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [totalChars, intervalMs, pixelsPerTick]);

  const getCharColor = useCallback(
    (index: number): string => {
      if (index < redIndex) {
        // Градиент от тёмно-красного к ярко-красному
        const intensity = Math.min(1, (redIndex - index) / 50);
        const r = Math.floor(139 + intensity * 116);
        const g = Math.floor(intensity * 34);
        const b = Math.floor(intensity * 34);
        return `rgb(${r}, ${g}, ${b})`;
      }
      return '#222222';
    },
    [redIndex]
  );

  const reset = useCallback(() => {
    setRedIndex(0);
  }, []);

  const progress = totalChars > 0 ? redIndex / totalChars : 0;

  return { redIndex, getCharColor, reset, progress, totalChars };
}

export default useCreepyText;
