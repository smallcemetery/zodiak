'use client';

import { useState, useCallback, useRef } from 'react';

interface UseMicrophoneReturn {
  isRecording: boolean;
  audioBlob: Blob | null;
  audioBase64: string | null;
  error: string | null;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string | null>;
}

/**
 * Хук для записи голоса через WebRTC getUserMedia
 */
export function useMicrophone(): UseMicrophoneReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(100);
      setIsRecording(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Не удалось получить доступ к микрофону';
      setError(message);
    }
  }, []);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        resolve(null);
        return;
      }

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);

        // Конвертация в base64
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          setAudioBase64(base64);
          resolve(base64);
        };
        reader.readAsDataURL(blob);

        // Останавливаем все треки
        recorder.stream.getTracks().forEach((track) => track.stop());
        setIsRecording(false);
      };

      recorder.stop();
    });
  }, []);

  return {
    isRecording,
    audioBlob,
    audioBase64,
    error,
    startRecording,
    stopRecording,
  };
}

export default useMicrophone;
