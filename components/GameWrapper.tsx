'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

/** Динамический импорт игрового компонента (без SSR) */
const GameContent = dynamic(() => import('./GameContent'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-red-600 font-creep text-2xl animate-pulse">
        Загрузка...
      </div>
    </div>
  ),
});

/**
 * Обёртка для игрового режима с динамическим импортом
 */
export function GameWrapper() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center text-red-600">
          Инициализация...
        </div>
      }
    >
      <GameContent />
    </Suspense>
  );
}

export default GameWrapper;
