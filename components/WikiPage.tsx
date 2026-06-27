'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { WIKI_ARTICLE } from '@/lib/wiki-content';
import { CIPHER_SYMBOLS } from '@/lib/constants';
import { useCreepyText } from '@/hooks/useCreepyText';
import { useTabWarning, useScrollGlitch, useFirstVisit } from '@/hooks/useHorrorEffects';
import { useCamera } from '@/hooks/useCamera';
import { setIsScared } from '@/lib/storage';
import PermissionModal from './PermissionModal';
import AudioManager from './AudioManager';
import BSODScreen from './BSODScreen';
import ZodiacLetterModal from './ZodiacLetterModal';

interface WikiPageProps {
  onPermissionsGranted?: (permissions: {
    camera: boolean;
    microphone: boolean;
    geolocation: boolean;
  }) => void;
}

/**
 * Главная страница в стиле Википедии 2005 года с хорror-эффектами
 */
export function WikiPage({ onPermissionsGranted }: WikiPageProps) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(true);
  const [showTurnAround, setShowTurnAround] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [showBSOD, setShowBSOD] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [permissions, setPermissions] = useState({
    camera: false,
    microphone: false,
    geolocation: false,
  });

  const { isPeeking } = useTabWarning();
  const { isGlitching } = useScrollGlitch();
  const { isReturning, firstVisitDate } = useFirstVisit();
  const { flashCamera, startCamera, stopCamera } = useCamera();

  // Запуск камеры после получения разрешения
  useEffect(() => {
    if (permissions.camera) {
      startCamera();
    }
    return () => stopCamera();
  }, [permissions.camera, startCamera, stopCamera]);

  // Полный текст статьи для анимации
  const fullText = useMemo(
    () =>
      WIKI_ARTICLE.intro +
      WIKI_ARTICLE.sections.map((s) => s.title + s.content).join(''),
    []
  );

  const { getCharColor, progress } = useCreepyText(fullText, {
    intervalMs: 3000,
    pixelsPerTick: 1,
  });

  // Через 60 секунд — «ОБЕРНИСЬ»
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTurnAround(true);
      setIsScared(true);
    }, 60000);

    return () => clearTimeout(timer);
  }, []);

  // После «ОБЕРНИСЬ» — вспышка и переход
  const handleTurnAroundComplete = useCallback(async () => {
    if (permissions.camera) {
      setShowFlash(true);
      await flashCamera();
      setTimeout(() => setShowFlash(false), 500);
    }

    setTimeout(() => {
      setShowBSOD(true);
    }, 800);
  }, [permissions.camera, flashCamera]);

  useEffect(() => {
    if (showTurnAround) {
      const timer = setTimeout(handleTurnAroundComplete, 3000);
      return () => clearTimeout(timer);
    }
  }, [showTurnAround, handleTurnAroundComplete]);

  const handleBSODComplete = useCallback(() => {
    router.push('/game');
  }, [router]);

  const handlePermissions = useCallback(
    (perms: typeof permissions) => {
      setPermissions(perms);
      setShowModal(false);
      onPermissionsGranted?.(perms);
    },
    [onPermissionsGranted]
  );

  /** Вставка скрытых символов шифра в текст */
  const renderTextWithCiphers = (text: string, startIndex: number) => {
    return text.split('').map((char, i) => {
      const idx = startIndex + i;
      const isCipherSymbol = CIPHER_SYMBOLS.includes(char);

      return (
        <span
          key={`${startIndex}-${i}`}
          style={{ color: getCharColor(idx) }}
          className={isCipherSymbol ? 'cipher-hidden' : ''}
        >
          {char}
        </span>
      );
    });
  };

  const introOffset = 0;

  // Оффсеты символов для секций (заголовки h2 не анимируются)
  let runningOffset = WIKI_ARTICLE.intro.length;
  const computedSectionOffsets = WIKI_ARTICLE.sections.map((section) => {
    runningOffset += section.title.length;
    const contentOffset = runningOffset;
    runningOffset += section.content.length;
    return { contentOffset };
  });

  return (
    <div
      className={`min-h-screen bg-[#f6f6f6] wiki-vintage ${isGlitching ? 'glitch-active' : ''}`}
    >
      {/* CRT оверлей */}
      <div className="fixed inset-0 crt-overlay pointer-events-none z-10" />

      {/* Модальное окно разрешений */}
      <PermissionModal
        isOpen={showModal}
        onAccept={handlePermissions}
        onDecline={() => setShowModal(false)}
      />

      {/* Предупреждение при переключении вкладки */}
      <AnimatePresence>
        {isPeeking && (
          <motion.div
            className="fixed top-0 left-0 right-0 z-40 peek-warning text-white text-center py-3 font-creep text-xl"
            initial={{ y: -50 }}
            animate={{ y: 0 }}
            exit={{ y: -50 }}
          >
            Ты подсматриваешь...
          </motion.div>
        )}
      </AnimatePresence>

      {/* Сообщение для вернувшихся */}
      {isReturning && firstVisitDate && (
        <motion.div
          className="bg-red-900 text-white text-center py-2 text-sm font-mono"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Ты вернулся... Мы ждали тебя с {firstVisitDate.toLocaleDateString('ru-RU')}
        </motion.div>
      )}

      {/* Шапка Википедии */}
      <header className="border-b border-[#a2a9b1] bg-white px-4 py-2">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button
            onClick={() => setShowLetter(true)}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            title="Википедия"
          >
            <div className="w-10 h-10 bg-gray-200 border border-gray-400 flex items-center justify-center text-xs font-bold">
              W
            </div>
            <span className="font-serif text-xl text-[#222]">Википедия</span>
          </button>
          <nav className="text-sm text-[#0645ad] flex gap-3 ml-auto">
            <span className="hover:underline cursor-pointer">Статья</span>
            <span className="hover:underline cursor-pointer">Обсуждение</span>
            <span className="hover:underline cursor-pointer">Читать</span>
          </nav>
        </div>
      </header>

      {/* Основной контент */}
      <main className="max-w-4xl mx-auto px-4 py-6 wiki-content">
        <div className="flex gap-6">
          {/* Статья */}
          <article className="flex-1 font-wiki text-[#222] text-sm leading-relaxed">
            <h1>{WIKI_ARTICLE.title}</h1>
            <p className="text-xs text-gray-500 italic mb-4">{WIKI_ARTICLE.subtitle}</p>

            {/* Прогресс «ползучего» текста */}
            <div className="mb-4 h-1 bg-gray-200 rounded overflow-hidden">
              <motion.div
                className="h-full bg-red-800"
                style={{ width: `${progress * 100}%` }}
              />
            </div>

            <p className="mb-4">
              {renderTextWithCiphers(WIKI_ARTICLE.intro, introOffset)}
            </p>

            {WIKI_ARTICLE.sections.map((section, si) => (
              <section key={si} className="mb-6">
                <h2>{section.title}</h2>
                <p className="mt-2">
                  {renderTextWithCiphers(section.content, computedSectionOffsets[si].contentOffset)}
                </p>
              </section>
            ))}
          </article>

          {/* Инфobox */}
          <aside className="w-48 shrink-0">
            <div className="wiki-infobox p-3">
              <p className="font-bold text-center mb-2">Убийца Зodiak</p>
              <div className="bg-gray-300 h-32 flex items-center justify-center text-4xl mb-2">
                ⊕
              </div>
              <table className="w-full text-xs">
                <tbody>
                  <tr><td className="font-bold">Период</td><td>1968–1974</td></tr>
                  <tr><td className="font-bold">Жертвы</td><td>5+ подтвержд.</td></tr>
                  <tr><td className="font-bold">Регион</td><td>Калифорния</td></tr>
                  <tr><td className="font-bold">Статус</td><td>Не найден</td></tr>
                </tbody>
              </table>
            </div>
          </aside>
        </div>
      </main>

      {/* Надпись ОБЕРНИСЬ */}
      <AnimatePresence>
        {showTurnAround && (
          <motion.div
            className="fixed inset-0 z-30 flex items-center justify-center bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.h1
              className="turn-around text-6xl md:text-8xl text-red-600"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 10 }}
            >
              ОБЕРНИСЬ
            </motion.h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Вспышка камеры */}
      <AnimatePresence>
        {showFlash && (
          <motion.div
            className="fixed inset-0 z-50 camera-flash bg-white"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        )}
      </AnimatePresence>

      {/* BSOD */}
      <AnimatePresence>
        {showBSOD && <BSODScreen onComplete={handleBSODComplete} />}
      </AnimatePresence>

      {/* Письмо Зодиака (пасхалка) */}
      <ZodiacLetterModal isOpen={showLetter} onClose={() => setShowLetter(false)} />

      {/* Аудио */}
      <AudioManager playTurnAround={showTurnAround} />
    </div>
  );
}

export default WikiPage;
