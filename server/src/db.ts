import { JSONFilePreset } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export interface SessionRecord {
  id: string;
  name: string;
  geo_lat: number | null;
  geo_lng: number | null;
  photo: string | null;
  audio: string | null;
  created_at: string;
}

export interface LogRecord {
  id: number;
  session_id: string | null;
  action: string;
  details: string | null;
  created_at: string;
}

interface DatabaseSchema {
  sessions: SessionRecord[];
  logs: LogRecord[];
  chase_sessions: Array<{
    session_id: string;
    score: number;
    current_step: string | null;
    active: number;
    countdown: number;
  }>;
}

const defaultData: DatabaseSchema = {
  sessions: [],
  logs: [],
  chase_sessions: [],
};

export type AppDatabase = Awaited<ReturnType<typeof initDatabase>>;

/** Инициализация lowdb (JSON-файл, без нативных зависимостей) */
export async function initDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = await JSONFilePreset<DatabaseSchema>(DB_PATH, defaultData);
  await db.read();
  return db;
}

/** Сохранение сессии */
export async function saveSession(
  db: AppDatabase,
  session: {
    id: string;
    name: string;
    geo?: { latitude: number; longitude: number } | null;
    photo?: string | null;
    audio?: string | null;
  }
): Promise<void> {
  await db.read();

  const record: SessionRecord = {
    id: session.id,
    name: session.name,
    geo_lat: session.geo?.latitude ?? null,
    geo_lng: session.geo?.longitude ?? null,
    photo: session.photo ?? null,
    audio: session.audio ?? null,
    created_at: new Date().toISOString(),
  };

  const idx = db.data.sessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) {
    db.data.sessions[idx] = record;
  } else {
    db.data.sessions.push(record);
  }

  await db.write();
}

/** Логирование действий в БД */
export async function logAction(
  db: AppDatabase,
  sessionId: string | null,
  action: string,
  details?: string
): Promise<void> {
  await db.read();

  db.data.logs.push({
    id: db.data.logs.length + 1,
    session_id: sessionId,
    action,
    details: details ?? null,
    created_at: new Date().toISOString(),
  });

  // Храним последние 1000 записей
  if (db.data.logs.length > 1000) {
    db.data.logs = db.data.logs.slice(-1000);
  }

  await db.write();
}
