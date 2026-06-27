import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { ZODIAC_FACTS, ZODIAC_LOCATIONS } from '../constants.js';
import {
  validateSessionBody,
  findNearestLocation,
  decryptCipher,
  analyzeVoice,
} from '../utils.js';
import { saveSession, logAction, type AppDatabase } from '../db.js';
import { writeLog } from '../logger.js';

export function createRoutes(db: AppDatabase): Router {
  const router = Router();

  /**
   * POST /api/session — создание сессии пользователя
   */
  router.post('/session', async (req: Request, res: Response) => {
    try {
      const validation = validateSessionBody(req.body);

      if (!validation.valid || !validation.data) {
        return res.status(400).json({ error: validation.error });
      }

      const { name, geo, photo, audio } = validation.data;
      const sessionId = uuidv4();

      await saveSession(db, { id: sessionId, name, geo, photo, audio });
      await logAction(db, sessionId, 'session_created', JSON.stringify({ name }));
      writeLog(sessionId, 'SESSION_CREATED', { name, hasGeo: !!geo, hasPhoto: !!photo });

      const killerLocation = geo
        ? findNearestLocation(geo.latitude, geo.longitude)
        : { ...ZODIAC_LOCATIONS[0], distanceKm: undefined };

      const randomFact = ZODIAC_FACTS[Math.floor(Math.random() * ZODIAC_FACTS.length)];

      return res.json({ sessionId, killerLocation, randomFact });
    } catch (error) {
      console.error('[POST /api/session]', error);
      return res.status(500).json({ error: 'Ошибка создания сессии' });
    }
  });

  /**
   * POST /api/zodiac/decrypt — расшифровка шифра
   */
  router.post('/zodiac/decrypt', (req: Request, res: Response) => {
    try {
      const { cipher, key } = req.body;

      if (!cipher || typeof cipher !== 'string') {
        return res.status(400).json({ error: 'Поле cipher обязательно' });
      }

      if (cipher.length > 10000) {
        return res.status(400).json({ error: 'Шифр слишком длинный' });
      }

      const result = decryptCipher(cipher, key);
      writeLog(null, 'CIPHER_DECRYPT', { length: cipher.length, isCorrect: result.isCorrect });

      return res.json(result);
    } catch (error) {
      console.error('[POST /api/zodiac/decrypt]', error);
      return res.status(500).json({ error: 'Ошибка расшифровки' });
    }
  });

  /**
   * POST /api/zodiac/check-voice — анализ голоса
   */
  router.post('/zodiac/check-voice', (req: Request, res: Response) => {
    try {
      const { audio } = req.body;

      if (!audio || typeof audio !== 'string') {
        return res.status(400).json({ error: 'Поле audio обязательно (base64)' });
      }

      const result = analyzeVoice(audio);
      writeLog(null, 'VOICE_CHECK', { matchPercent: result.matchPercent });

      return res.json(result);
    } catch (error) {
      console.error('[POST /api/zodiac/check-voice]', error);
      return res.status(500).json({ error: 'Ошибка анализа голоса' });
    }
  });

  /**
   * GET /api/zodiac/location — ближайшая точка преступления
   */
  router.get('/zodiac/location', (req: Request, res: Response) => {
    try {
      const lat = parseFloat(req.query.lat as string);
      const lng = parseFloat(req.query.lng as string);

      if (isNaN(lat) || isNaN(lng)) {
        return res.status(400).json({ error: 'Параметры lat и lng обязательны' });
      }

      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return res.status(400).json({ error: 'Некорректные координаты' });
      }

      const location = findNearestLocation(lat, lng);
      writeLog(null, 'LOCATION_QUERY', { lat, lng, nearest: location.name });

      return res.json(location);
    } catch (error) {
      console.error('[GET /api/zodiac/location]', error);
      return res.status(500).json({ error: 'Ошибка определения локации' });
    }
  });

  return router;
}
