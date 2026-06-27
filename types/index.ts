/** Общие типы приложения */

export interface GeoLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface UserData {
  name: string;
  geo: GeoLocation | null;
  photo: string | null;
  audio?: string | null;
}

export interface SessionResponse {
  sessionId: string;
  killerLocation: KillerLocation;
  randomFact: string;
}

export interface KillerLocation {
  name: string;
  latitude: number;
  longitude: number;
  date: string;
  description: string;
  distanceKm?: number;
}

export interface CipherRequest {
  cipher: string;
  key?: string;
}

export interface CipherResponse {
  decrypted: string;
  isCorrect: boolean;
}

export interface VoiceCheckResponse {
  matchPercent: number;
  message: string;
}

export interface Permissions {
  camera: boolean;
  microphone: boolean;
  geolocation: boolean;
}

export interface CreepyTextState {
  redPixelCount: number;
  totalPixels: number;
}

export type ChaseStep = 'up' | 'down' | 'left' | 'right';

export interface ChaseState {
  active: boolean;
  countdown: number;
  currentStep: ChaseStep | null;
  score: number;
  failed: boolean;
}
