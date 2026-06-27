'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface BSODScreenProps {
  onComplete: () => void;
  duration?: number;
}

/**
 * Эмуляция синего экрана смерти Windows 98
 */
export function BSODScreen({ onComplete, duration = 4000 }: BSODScreenProps) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'));
    }, 500);

    const timer = setTimeout(onComplete, duration);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onComplete, duration]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] bsod p-8 flex flex-col justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <p className="mb-4 bg-white text-[#0000aa] inline-block px-1 w-fit">
        Windows
      </p>

      <p className="mb-6">
        A fatal exception 0E has occurred at 0028:C0011E36 in VXD VMM(01) +
        00010E36. The current application will be terminated.
      </p>

      <p className="mb-6">* Press any key to terminate the current application.</p>
      <p className="mb-6">* Press CTRL+ALT+DEL again to restart your computer.</p>
      <p className="mb-6">You will lose any unsaved information in all applications.</p>

      <p className="mt-8 text-center">
        Press any key to continue{dots}
      </p>

      <motion.p
        className="mt-4 text-center text-xs opacity-50"
        animate={{ opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 1, repeat: Infinity }}
      >
        ⊕ ZODIAC KERNEL PANIC ⊕
      </motion.p>
    </motion.div>
  );
}

export default BSODScreen;
