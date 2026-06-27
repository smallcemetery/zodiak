'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { io, Socket } from 'socket.io-client';
import { BACKEND_URL, ZODIAC_FACTS } from '@/lib/constants';
import { getIsScared, getSessionId } from '@/lib/storage';
import {
  decryptCipher,
  processAudio,
  getKillerLocation,
} from '@/lib/api';
import { useMicrophone } from '@/hooks/useMicrophone';
import { useGeoLocation } from '@/hooks/useGeoLocation';
import AudioManager from './AudioManager';
import type { ChaseStep, KillerLocation } from '@/types';

/**
 * Игровой контент — расшифровка шифров, анализ голоса, режим погони
 */
export default function GameContent() {
  const [phase, setPhase] = useState<'intro' | 'cipher' | 'voice' | 'chase' | 'end'>('intro');
  const [cipherInput, setCipherInput] = useState('');
  const [cipherResult, setCipherResult] = useState('');
  const [voiceResult, setVoiceResult] = useState('');
  const [killerLoc, setKillerLoc] = useState<KillerLocation | null>(null);
  const [randomFact] = useState(() => ZODIAC_FACTS[Math.floor(Math.random() * ZODIAC_FACTS.length)]);
  const [isScared] = useState(() => getIsScared());

  // Режим погони
  const [chaseActive, setChaseActive] = useState(false);
  const [chaseCountdown, setChaseCountdown] = useState(0);
  const [chaseStep, setChaseStep] = useState<ChaseStep | null>(null);
  const [chaseScore, setChaseScore] = useState(0);
  const [chaseMessage, setChaseMessage] = useState('');
  const socketRef = useRef<Socket | null>(null);

  const { startRecording, stopRecording, isRecording } = useMicrophone();
  const { location, requestLocation } = useGeoLocation();

  // Инициализация сессии и WebSocket
  useEffect(() => {
    const init = async () => {
      try {
        const geo = await requestLocation();
        if (geo) {
          const loc = await getKillerLocation(geo.latitude, geo.longitude);
          setKillerLoc(loc);
        }
      } catch {
        /* геолокация недоступна */
      }
    };
    init();

    // WebSocket для режима погони
    const socket = io(BACKEND_URL, { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('chase:start', (data: { countdown: number }) => {
      setChaseActive(true);
      setChaseCountdown(data.countdown);
      setChaseScore(0);
      setChaseMessage('БЕГИ!');
    });

    socket.on('chase:step', (data: { step: ChaseStep; correct: boolean; score: number }) => {
      setChaseStep(data.step);
      setChaseScore(data.score);
      if (!data.correct) {
        setChaseMessage('Он ближе...');
      }
    });

    socket.on('chase:end', (data: { success: boolean; message: string }) => {
      setChaseActive(false);
      setChaseMessage(data.message);
      setPhase('end');
    });

    return () => {
      socket.disconnect();
    };
  }, [requestLocation]);

  const handleDecrypt = async () => {
    try {
      const result = await decryptCipher({ cipher: cipherInput });
      setCipherResult(
        result.isCorrect
          ? `✓ ${result.decrypted}`
          : `Расшифровка: ${result.decrypted}`
      );
    } catch (err) {
      setCipherResult('Ошибка расшифровки. Попробуйте снова.');
    }
  };

  const handleVoiceCheck = async () => {
    try {
      const audio = await stopRecording();
      if (!audio) {
        setVoiceResult('Запись не получена');
        return;
      }
      const result = await processAudio(audio);
      setVoiceResult(`${result.matchPercent}% совпадение — ${result.message}`);
    } catch {
      setVoiceResult('Ошибка анализа голоса');
    }
  };

  const handleChaseKey = useCallback(
    (direction: ChaseStep) => {
      const sessionId = getSessionId();
      socketRef.current?.emit('chase:step', {
        sessionId,
        direction,
      });
    },
    []
  );

  const startChase = () => {
    const sessionId = getSessionId() || 'anonymous';
    socketRef.current?.emit('chase:start', { sessionId });
    setPhase('chase');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-300 font-mono">
      <div className="fixed inset-0 crt-overlay pointer-events-none z-10" />

      {/* Шапка */}
      <header className="border-b border-red-900/50 p-4 flex justify-between items-center">
        <h1 className="font-creep text-2xl text-red-600">⊕ ZODIAC</h1>
        <span className="text-xs text-red-800">
          {isScared ? '● ТЫ ИСПУГАН' : '○ наблюдение'}
        </span>
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-8">
        {/* Intro */}
        {phase === 'intro' && (
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="text-red-500 mb-4">{randomFact}</p>
            {killerLoc && (
              <div className="border border-red-900 p-4 mb-6 text-sm">
                <p className="text-red-600 font-bold mb-2">Ближайшая точка:</p>
                <p>{killerLoc.name} — {killerLoc.description}</p>
                <p className="text-xs text-gray-500 mt-1">{killerLoc.date}</p>
                {killerLoc.distanceKm && (
                  <p className="text-red-400 mt-2">
                    ~{killerLoc.distanceKm.toFixed(1)} км от вас
                  </p>
                )}
              </div>
            )}
            <div className="flex gap-4">
              <button
                onClick={() => setPhase('cipher')}
                className="px-4 py-2 border border-red-800 text-red-500 hover:bg-red-900/30"
              >
                Расшифровать шифр
              </button>
              <button
                onClick={() => setPhase('voice')}
                className="px-4 py-2 border border-red-800 text-red-500 hover:bg-red-900/30"
              >
                Анализ голоса
              </button>
              <button
                onClick={startChase}
                className="px-4 py-2 border border-red-600 bg-red-900/50 text-red-400 hover:bg-red-900"
              >
                ПОГОНЯ
              </button>
            </div>
          </motion.section>
        )}

        {/* Cipher */}
        {phase === 'cipher' && (
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="font-creep text-xl text-red-600 mb-4">Шифр Z408</h2>
            <textarea
              value={cipherInput}
              onChange={(e) => setCipherInput(e.target.value)}
              placeholder="Введите зашифрованный текст..."
              className="w-full h-32 bg-black border border-red-900 p-3 text-green-500 font-mono text-sm"
            />
            <button
              onClick={handleDecrypt}
              className="mt-3 px-4 py-2 border border-red-800 text-red-500 hover:bg-red-900/30"
            >
              Расшифровать
            </button>
            {cipherResult && (
              <p className="mt-4 p-3 border border-green-900 text-green-400 text-sm">
                {cipherResult}
              </p>
            )}
            <button onClick={() => setPhase('intro')} className="mt-4 text-xs text-gray-600 hover:text-gray-400">
              ← Назад
            </button>
          </motion.section>
        )}

        {/* Voice */}
        {phase === 'voice' && (
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="font-creep text-xl text-red-600 mb-4">Анализ голоса</h2>
            <p className="text-sm text-gray-500 mb-4">
              Запишите фразу: «I am the Zodiac» — мы сравним с эталонной записью 1969 года.
            </p>
            <button
              onClick={isRecording ? handleVoiceCheck : startRecording}
              className={`px-6 py-3 border ${
                isRecording
                  ? 'border-red-600 bg-red-900/50 animate-pulse'
                  : 'border-red-800 text-red-500'
              }`}
            >
              {isRecording ? '■ Остановить и анализировать' : '● Записать голос'}
            </button>
            {voiceResult && (
              <p className="mt-4 p-3 border border-red-900 text-red-400 text-sm">
                {voiceResult}
              </p>
            )}
            <button onClick={() => setPhase('intro')} className="mt-4 text-xs text-gray-600 hover:text-gray-400">
              ← Назад
            </button>
          </motion.section>
        )}

        {/* Chase */}
        {phase === 'chase' && (
          <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
            <AnimatePresence>
              {chaseActive && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="mb-8"
                >
                  <p className="font-creep text-4xl text-red-600 mb-2">{chaseMessage}</p>
                  <p className="text-6xl font-bold text-red-500">{chaseCountdown}</p>
                  <p className="text-sm text-gray-500 mt-2">Счёт: {chaseScore}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {chaseStep && (
              <p className="text-2xl text-yellow-500 mb-4">
                Нажми: {chaseStep.toUpperCase()}
              </p>
            )}

            <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
              <div />
              <button
                onClick={() => handleChaseKey('up')}
                className="p-4 border border-red-800 hover:bg-red-900/50 text-red-500"
              >
                ↑
              </button>
              <div />
              <button
                onClick={() => handleChaseKey('left')}
                className="p-4 border border-red-800 hover:bg-red-900/50 text-red-500"
              >
                ←
              </button>
              <div className="p-4 border border-red-900/30 text-red-900">⊕</div>
              <button
                onClick={() => handleChaseKey('right')}
                className="p-4 border border-red-800 hover:bg-red-900/50 text-red-500"
              >
                →
              </button>
              <div />
              <button
                onClick={() => handleChaseKey('down')}
                className="p-4 border border-red-800 hover:bg-red-900/50 text-red-500"
              >
                ↓
              </button>
              <div />
            </div>

            <button onClick={() => setPhase('intro')} className="mt-8 text-xs text-gray-600 hover:text-gray-400">
              ← Назад
            </button>
          </motion.section>
        )}

        {/* End */}
        {phase === 'end' && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="font-creep text-3xl text-red-600 mb-4">{chaseMessage}</p>
            <p className="text-gray-500 text-sm">⊕</p>
          </motion.section>
        )}
      </main>

      <AudioManager playZodiacVoice={phase === 'voice'} />
    </div>
  );
}
