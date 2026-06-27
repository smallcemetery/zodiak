import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { initDatabase } from './db.js';
import { createRoutes } from './routes/api.js';
import { setupSocketIO } from './socket/chase.js';
import { writeLog } from './logger.js';

const PORT = parseInt(process.env.PORT || '3001', 10);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

/** Инициализация Express + Socket.io сервера */
async function main() {
  const app = express();
  const httpServer = createServer(app);

  // Socket.io с CORS для Next.js
  const io = new SocketServer(httpServer, {
    cors: {
      origin: CORS_ORIGIN,
      methods: ['GET', 'POST'],
    },
  });

  // Middleware
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: CORS_ORIGIN,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '10mb' }));

  // Логирование запросов
  app.use((req, _res, next) => {
    writeLog(null, 'HTTP_REQUEST', { method: req.method, path: req.path });
    next();
  });

  // База данных (lowdb)
  const db = await initDatabase();

  // API маршруты
  app.use('/api', createRoutes(db));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 404
  app.use((_req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
  });

  // Глобальная обработка ошибок
  app.use(
    (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.error('[ERROR]', err);
      writeLog(null, 'SERVER_ERROR', { message: err.message });
      res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
  );

  // WebSocket
  setupSocketIO(io);

  httpServer.listen(PORT, () => {
    console.log(`\n⊕ Zodiac Horror Server`);
    console.log(`  HTTP:  http://localhost:${PORT}`);
    console.log(`  WS:    ws://localhost:${PORT}`);
    console.log(`  CORS:  ${CORS_ORIGIN}\n`);
    writeLog(null, 'SERVER_START', { port: PORT });
  });
}

main().catch((err) => {
  console.error('Не удалось запустить сервер:', err);
  process.exit(1);
});
