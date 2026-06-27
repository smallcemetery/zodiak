'use client';

import { useEffect, useRef, useCallback } from 'react';

interface AudioManagerProps {
  /** Воспроизвести звук «ОБЕРНИСЬ» */
  playTurnAround?: boolean;
  /** Воспроизвести звонок 911 */
  play911?: boolean;
  /** Воспроизвести голос Зодиака */
  playZodiacVoice?: boolean;
  onAudioEnd?: () => void;
}

/**
 * Менеджер аудио — управление звуками хорror-эффектов
 * Аудиофайлы: положите в public/audio/
 */
export function AudioManager({
  playTurnAround = false,
  play911 = false,
  playZodiacVoice = false,
  onAudioEnd,
}: AudioManagerProps) {
  const turnAroundRef = useRef<HTMLAudioElement | null>(null);
  const call911Ref = useRef<HTMLAudioElement | null>(null);
  const zodiacVoiceRef = useRef<HTMLAudioElement | null>(null);

  const playSound = useCallback(
    (ref: React.MutableRefObject<HTMLAudioElement | null>, src: string, volume = 1) => {
      if (!ref.current) {
        ref.current = new Audio(src);
      }
      ref.current.volume = volume;
      ref.current.currentTime = 0;
      ref.current.play().catch(() => {
        // Браузер может блокировать автовоспроизведение
        console.warn('Автовоспроизведение заблокировано');
      });
      ref.current.onended = () => onAudioEnd?.();
    },
    [onAudioEnd]
  );

  useEffect(() => {
    if (playTurnAround) {
      playSound(turnAroundRef, '/audio/scream.mp3', 0.9);
    }
  }, [playTurnAround, playSound]);

  useEffect(() => {
    if (play911) {
      playSound(call911Ref, '/audio/911-call.mp3', 0.7);
    }
  }, [play911, playSound]);

  useEffect(() => {
    if (playZodiacVoice) {
      playSound(zodiacVoiceRef, '/audio/zodiac-voice.mp3', 0.8);
    }
  }, [playZodiacVoice, playSound]);

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      [turnAroundRef, call911Ref, zodiacVoiceRef].forEach((ref) => {
        ref.current?.pause();
        ref.current = null;
      });
    };
  }, []);

  return null;
}

export default AudioManager;
