'use client';

import { useState, useCallback, useRef } from 'react';

interface UseCameraReturn {
  stream: MediaStream | null;
  photo: string | null;
  error: string | null;
  isActive: boolean;
  startCamera: () => Promise<void>;
  capturePhoto: () => string | null;
  stopCamera: () => void;
  flashCamera: () => Promise<void>;
}

/**
 * Хук для работы с камерой через WebRTC getUserMedia
 */
export function useCamera(): UseCameraReturn {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
        audio: false,
      });
      setStream(mediaStream);
      setIsActive(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Не удалось получить доступ к камере';
      setError(message);
      setIsActive(false);
    }
  }, []);

  const capturePhoto = useCallback((): string | null => {
    if (!stream) return null;

    const video = document.createElement('video');
    video.srcObject = stream;
    video.muted = true;

    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Синхронный захват первого доступного кадра
    video.play().then(() => {
      ctx.drawImage(video, 0, 0, 640, 480);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setPhoto(dataUrl);
      video.pause();
      video.srcObject = null;
    }).catch(() => {});

    return photo;
  }, [stream, photo]);

  /** Вспышка камеры — захват кадра и визуальный эффект */
  const flashCamera = useCallback(async (): Promise<void> => {
    if (!stream) return;

    const track = stream.getVideoTracks()[0];
    if (track) {
      capturePhoto();
    }
  }, [stream, capturePhoto]);

  const stopCamera = useCallback(() => {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
    setIsActive(false);
  }, [stream]);

  return {
    stream,
    photo,
    error,
    isActive,
    startCamera,
    capturePhoto,
    stopCamera,
    flashCamera,
  };
}

export default useCamera;
