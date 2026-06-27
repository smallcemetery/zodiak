'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ZODIAC_LETTER } from '@/lib/constants';

interface ZodiacLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Пасхалка: реальное письмо Зодиака (29 июля 1969)
 */
export function ZodiacLetterModal({ isOpen, onClose }: ZodiacLetterModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="max-w-lg w-full bg-[#f5f0e1] p-8 shadow-2xl font-mono text-sm leading-relaxed"
            style={{
              backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, #ccc 27px, #ccc 28px)',
            }}
            initial={{ rotate: -2, scale: 0.9 }}
            animate={{ rotate: 0, scale: 1 }}
            exit={{ rotate: 2, scale: 0.9 }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs text-gray-500 mb-4 text-right">
              July 29, 1969 — San Francisco Chronicle
            </p>

            <pre className="whitespace-pre-wrap text-gray-800 font-mono text-xs">
              {ZODIAC_LETTER}
            </pre>

            <motion.div
              className="mt-6 text-center text-4xl text-red-800"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              ⊕
            </motion.div>

            <button
              onClick={onClose}
              className="mt-4 w-full py-2 border border-gray-400 text-xs hover:bg-gray-200"
            >
              Закрыть
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ZodiacLetterModal;
