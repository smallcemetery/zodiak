'use client';

import { useEffect, useCallback, useState } from 'react';

interface UseTabWarningReturn {
  isPeeking: boolean;
}

/**
 * Хук: предупреждение при переключении вкладки
 */
export function useTabWarning(): UseTabWarningReturn {
  const [isPeeking, setIsPeeking] = useState(false);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsPeeking(true);
        // Автоскрытие через 5 секунд
        setTimeout(() => setIsPeeking(false), 5000);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return { isPeeking };
}

/**
 * Хук: глитчи при быстром скролле
 */
export function useScrollGlitch(threshold = 800): { isGlitching: boolean } {
  const [isGlitching, setIsGlitching] = useState(false);

  const handleScroll = useCallback(() => {
    const speed = Math.abs(window.scrollY);
    if (speed > threshold || Math.random() > 0.95) {
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), 200 + Math.random() * 300);
    }
  }, [threshold]);

  useEffect(() => {
    let lastScrollY = 0;
    let lastTime = Date.now();

    const onScroll = () => {
      const now = Date.now();
      const delta = Math.abs(window.scrollY - lastScrollY);
      const timeDelta = now - lastTime;

      if (timeDelta > 0 && delta / timeDelta > 2) {
        handleScroll();
      }

      lastScrollY = window.scrollY;
      lastTime = now;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [handleScroll]);

  return { isGlitching };
}

/**
 * Хук: отслеживание первого визита
 */
export function useFirstVisit(): { isReturning: boolean; firstVisitDate: Date | null } {
  const [isReturning, setIsReturning] = useState(false);
  const [firstVisitDate, setFirstVisitDate] = useState<Date | null>(null);

  useEffect(() => {
    const key = 'zodiac_firstVisit';
    const stored = localStorage.getItem(key);

    if (stored) {
      setIsReturning(true);
      setFirstVisitDate(new Date(parseInt(stored, 10)));
    } else {
      localStorage.setItem(key, String(Date.now()));
      setIsReturning(false);
    }
  }, []);

  return { isReturning, firstVisitDate };
}

export default useTabWarning;
