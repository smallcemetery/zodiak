'use client';

import { useState, useCallback } from 'react';
import type { GeoLocation } from '@/types';

interface UseGeoLocationReturn {
  location: GeoLocation | null;
  error: string | null;
  isLoading: boolean;
  requestLocation: () => Promise<GeoLocation | null>;
}

/**
 * Хук для получения геолокации пользователя
 */
export function useGeoLocation(): UseGeoLocationReturn {
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const requestLocation = useCallback((): Promise<GeoLocation | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setError('Геолокация не поддерживается браузером');
        resolve(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const geo: GeoLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          };
          setLocation(geo);
          setIsLoading(false);
          resolve(geo);
        },
        (err) => {
          const messages: Record<number, string> = {
            1: 'Доступ к геолокации запрещён',
            2: 'Не удалось определить местоположение',
            3: 'Превышено время ожидания геолокации',
          };
          setError(messages[err.code] || 'Ошибка геолокации');
          setIsLoading(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }, []);

  return { location, error, isLoading, requestLocation };
}

export default useGeoLocation;
