/** Утилиты для работы с localStorage */

import { STORAGE_KEYS } from './constants';

export function getIsScared(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(STORAGE_KEYS.IS_SCARED) === 'true';
}

export function setIsScared(value: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.IS_SCARED, String(value));
}

export function getFirstVisit(): number | null {
  if (typeof window === 'undefined') return null;
  const val = localStorage.getItem(STORAGE_KEYS.FIRST_VISIT);
  return val ? parseInt(val, 10) : null;
}

export function setFirstVisit(timestamp: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.FIRST_VISIT, String(timestamp));
}

export function getSessionId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.SESSION_ID);
}

export function setSessionId(id: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.SESSION_ID, id);
}
