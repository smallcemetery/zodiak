'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface PermissionModalProps {
  isOpen: boolean;
  onAccept: (permissions: { camera: boolean; microphone: boolean; geolocation: boolean }) => void;
  onDecline: () => void;
}

/**
 * Модальное окно запроса разрешений с creepy-анимацией
 */
export function PermissionModal({ isOpen, onAccept, onDecline }: PermissionModalProps) {
  const [step, setStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const steps = [
    {
      title: 'Улучшение контента',
      text: 'Для персонализации вашего опыта просмотра нам необходим доступ к некоторым функциям вашего устройства.',
    },
    {
      title: 'Камера',
      text: 'Разрешите доступ к камере для создания интерактивного контента, связанного с местами преступлений.',
    },
    {
      title: 'Микрофон',
      text: 'Микрофон используется для анализа голосовых паттернов — часть исторического расследования.',
    },
    {
      title: 'Геолокация',
      text: 'Ваше местоположение поможет определить ближайшие точки, связанные с делом Зодиака.',
    },
  ];

  const handleAccept = async () => {
    setIsProcessing(true);

    const permissions = {
      camera: false,
      microphone: false,
      geolocation: false,
    };

    // Запрашиваем камеру
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      permissions.camera = true;
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      /* пользователь отказал */
    }

    // Запрашиваем микрофон
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      permissions.microphone = true;
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      /* пользователь отказал */
    }

    // Запрашиваем геолокацию
    try {
      await new Promise<void>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          () => resolve(),
          () => reject(),
          { timeout: 5000 }
        );
      });
      permissions.geolocation = true;
    } catch {
      /* пользователь отказал */
    }

    setIsProcessing(false);
    onAccept(permissions);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative mx-4 max-w-md rounded border border-gray-400 bg-[#ece9d8] p-6 shadow-2xl"
            style={{ fontFamily: 'Tahoma, sans-serif' }}
            initial={{ scale: 0.8, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 50 }}
            transition={{ type: 'spring', damping: 20 }}
          >
            {/* Заголовок окна в стиле Windows XP */}
            <div className="mb-4 flex items-center justify-between border-b border-gray-400 pb-2">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded-full bg-yellow-400 border border-yellow-600" />
                <span className="text-sm font-bold text-gray-800">
                  {steps[step].title}
                </span>
              </div>
              <button
                onClick={onDecline}
                className="text-gray-500 hover:text-red-600 text-xs"
                aria-label="Закрыть"
              >
                ✕
              </button>
            </div>

            {/* Creepy мерцание текста */}
            <motion.p
              className="mb-6 text-sm text-gray-700 leading-relaxed"
              animate={{
                opacity: [1, 0.7, 1],
                x: [0, -1, 1, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatType: 'reverse',
              }}
            >
              {steps[step].text}
            </motion.p>

            {/* Индикатор шагов */}
            <div className="mb-4 flex gap-1">
              {steps.map((_, i) => (
                <div
                  key={i}
                  className={`h-1 flex-1 rounded ${
                    i <= step ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            {/* Кнопки */}
            <div className="flex gap-2 justify-end">
              {step < steps.length - 1 ? (
                <>
                  <button
                    onClick={onDecline}
                    className="px-4 py-1 text-sm border border-gray-400 bg-[#ece9d8] hover:bg-gray-200"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={() => setStep((s) => s + 1)}
                    className="px-4 py-1 text-sm border border-gray-400 bg-[#ece9d8] hover:bg-gray-200"
                  >
                    Далее →
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={onDecline}
                    className="px-4 py-1 text-sm border border-gray-400 bg-[#ece9d8] hover:bg-gray-200"
                  >
                    Отказаться
                  </button>
                  <motion.button
                    onClick={handleAccept}
                    disabled={isProcessing}
                    className="px-4 py-1 text-sm border border-blue-800 bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isProcessing ? 'Проверка...' : 'Разрешить всё'}
                  </motion.button>
                </>
              )}
            </div>

            {/* Creepy подпись */}
            <motion.p
              className="mt-4 text-center text-[10px] text-gray-400"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ⊕ Это улучшит ваш опыт ⊕
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default PermissionModal;
