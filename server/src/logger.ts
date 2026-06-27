import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, '..', 'logs');

/** Создаёт директорию логов если не существует */
function ensureLogDir(): void {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

/**
 * Запись в файл логов — для «страшного» эффекта
 * Все действия пользователей записываются
 */
export function writeLog(
  sessionId: string | null,
  action: string,
  details?: Record<string, unknown>
): void {
  ensureLogDir();

  const timestamp = new Date().toISOString();
  const logFile = path.join(LOG_DIR, `zodiac_${new Date().toISOString().split('T')[0]}.log`);

  const entry = {
    timestamp,
    sessionId: sessionId || 'anonymous',
    action,
    details: details || {},
  };

  const line = `[${timestamp}] [${entry.sessionId}] ${action}${details ? ' | ' + JSON.stringify(details) : ''}\n`;

  fs.appendFileSync(logFile, line, 'utf-8');
}

export function getRecentLogs(limit = 50): string[] {
  ensureLogDir();
  const today = new Date().toISOString().split('T')[0];
  const logFile = path.join(LOG_DIR, `zodiac_${today}.log`);

  if (!fs.existsSync(logFile)) return [];

  const content = fs.readFileSync(logFile, 'utf-8');
  return content.trim().split('\n').slice(-limit);
}
