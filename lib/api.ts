/** Клиент для API-запросов (Next.js + Express backend) */

import { BACKEND_URL } from './constants';
import type {
  CipherRequest,
  CipherResponse,
  SessionResponse,
  UserData,
  VoiceCheckResponse,
  KillerLocation,
} from '@/types';

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.error || data.message || 'Ошибка сервера',
      response.status,
      data
    );
  }

  return data as T;
}

/** POST /api/user-data — Next.js API route */
export async function saveUserData(userData: UserData): Promise<{ success: boolean; sessionId?: string }> {
  const response = await fetch('/api/user-data', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return handleResponse(response);
}

/** POST /api/zodiac-cipher — Next.js API route */
export async function decryptCipher(request: CipherRequest): Promise<CipherResponse> {
  const response = await fetch('/api/zodiac-cipher', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  return handleResponse(response);
}

/** POST /api/audio-process — Next.js API route */
export async function processAudio(audioBase64: string): Promise<VoiceCheckResponse> {
  const response = await fetch('/api/audio-process', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audio: audioBase64 }),
  });
  return handleResponse(response);
}

/** POST /api/session — Express backend */
export async function createSession(userData: UserData): Promise<SessionResponse> {
  const response = await fetch(`${BACKEND_URL}/api/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return handleResponse(response);
}

/** POST /api/zodiac/decrypt — Express backend */
export async function decryptOnBackend(request: CipherRequest): Promise<CipherResponse> {
  const response = await fetch(`${BACKEND_URL}/api/zodiac/decrypt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  return handleResponse(response);
}

/** POST /api/zodiac/check-voice — Express backend */
export async function checkVoiceOnBackend(audioBase64: string): Promise<VoiceCheckResponse> {
  const response = await fetch(`${BACKEND_URL}/api/zodiac/check-voice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audio: audioBase64 }),
  });
  return handleResponse(response);
}

/** GET /api/zodiac/location — Express backend */
export async function getKillerLocation(
  lat: number,
  lng: number
): Promise<KillerLocation> {
  const response = await fetch(
    `${BACKEND_URL}/api/zodiac/location?lat=${lat}&lng=${lng}`
  );
  return handleResponse(response);
}

export { ApiError };
