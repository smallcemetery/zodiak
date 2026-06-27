import { Server as SocketServer, Socket } from 'socket.io';
import { CHASE_DIRECTIONS, type ChaseDirection } from '../constants.js';
import { writeLog } from '../logger.js';

interface ChaseSession {
  sessionId: string;
  score: number;
  currentStep: ChaseDirection;
  active: boolean;
  countdown: number;
  stepsRemaining: number;
  intervalId?: NodeJS.Timeout;
}

/** Активные сессии погони в памяти */
const activeChases = new Map<string, ChaseSession>();

/**
 * Настройка WebSocket (Socket.io) для режима погони
 */
export function setupSocketIO(io: SocketServer): void {
  io.on('connection', (socket: Socket) => {
    writeLog(null, 'WS_CONNECT', { socketId: socket.id });
    console.log(`[WS] Подключение: ${socket.id}`);

    /** chase:start — начало погони с обратным отсчётом */
    socket.on('chase:start', (data: { sessionId: string }) => {
      const sessionId = data?.sessionId || socket.id;

      // Останавливаем предыдущую погоню если есть
      const existing = activeChases.get(sessionId);
      if (existing?.intervalId) {
        clearInterval(existing.intervalId);
      }

      const chase: ChaseSession = {
        sessionId,
        score: 0,
        currentStep: CHASE_DIRECTIONS[Math.floor(Math.random() * 4)],
        active: true,
        countdown: 10,
        stepsRemaining: 8,
      };

      activeChases.set(sessionId, chase);
      writeLog(sessionId, 'CHASE_START', { countdown: chase.countdown });

      socket.emit('chase:start', { countdown: chase.countdown });
      socket.emit('chase:step', {
        step: chase.currentStep,
        correct: true,
        score: chase.score,
      });

      // Обратный отсчёт
      chase.intervalId = setInterval(() => {
        const session = activeChases.get(sessionId);
        if (!session || !session.active) {
          clearInterval(chase.intervalId);
          return;
        }

        session.countdown -= 1;

        if (session.countdown <= 0) {
          session.active = false;
          clearInterval(chase.intervalId);
          activeChases.delete(sessionId);

          const success = session.score >= 5;
          const message = success
            ? 'Тебе удалось убежать... на этот раз.'
            : 'Он догнал тебя. ⊕';

          writeLog(sessionId, 'CHASE_END', { success, score: session.score });
          socket.emit('chase:end', { success, message });
          return;
        }

        // Новый шаг каждые 2 секунды
        if (session.countdown % 2 === 0 && session.stepsRemaining > 0) {
          session.currentStep = CHASE_DIRECTIONS[Math.floor(Math.random() * 4)];
          session.stepsRemaining -= 1;
          socket.emit('chase:step', {
            step: session.currentStep,
            correct: true,
            score: session.score,
          });
        }
      }, 1000);
    });

    /** chase:step — проверка нажатой кнопки */
    socket.on('chase:step', (data: { sessionId: string; direction: ChaseDirection }) => {
      const sessionId = data?.sessionId || socket.id;
      const session = activeChases.get(sessionId);

      if (!session || !session.active) {
        socket.emit('chase:end', {
          success: false,
          message: 'Погоня не активна',
        });
        return;
      }

      const correct = data.direction === session.currentStep;

      if (correct) {
        session.score += 1;
      } else {
        session.score = Math.max(0, session.score - 1);
      }

      writeLog(sessionId, 'CHASE_STEP', {
        direction: data.direction,
        expected: session.currentStep,
        correct,
        score: session.score,
      });

      socket.emit('chase:step', {
        step: session.currentStep,
        correct,
        score: session.score,
      });

      // Следующий шаг
      session.currentStep = CHASE_DIRECTIONS[Math.floor(Math.random() * 4)];
    });

    socket.on('disconnect', () => {
      writeLog(null, 'WS_DISCONNECT', { socketId: socket.id });
      console.log(`[WS] Отключение: ${socket.id}`);
    });
  });
}
