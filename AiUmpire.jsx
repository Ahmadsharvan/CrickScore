import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AiUmpire({ decision, onClose }) {
  const [phase, setPhase] = useState('pending'); // pending | showing

  useEffect(() => {
    const timer = setTimeout(() => setPhase('showing'), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.5, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.5, opacity: 0 }}
        className="card max-w-sm w-full text-center"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-4xl mb-4">🏏</div>
        <h2 className="font-display text-2xl text-cricket-accent mb-4">AI UMPIRE DECISION</h2>

        <AnimatePresence mode="wait">
          {phase === 'pending' ? (
            <motion.div
              key="pending"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-6"
            >
              <div className="text-xl text-yellow-400 font-bold mb-2">DECISION PENDING...</div>
              <div className="flex justify-center gap-2">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    animate={{ y: [-5, 5, -5] }}
                    transition={{ duration: 0.5, delay: i * 0.15, repeat: Infinity }}
                    className="w-3 h-3 rounded-full bg-yellow-400"
                  />
                ))}
              </div>
              <div className="mt-4 text-gray-400 text-sm">Reviewing footage...</div>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <div className={`font-display text-6xl mb-4 ${decision.decision === 'OUT' ? 'text-red-500' : 'text-green-500'}`}>
                {decision.decision}
              </div>
              <div className="mb-4">
                <div className="text-gray-400 text-sm mb-2">Confidence</div>
                <div className="h-2 bg-cricket-dark rounded-full overflow-hidden mb-1">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${decision.confidence}%` }}
                    className={`h-full rounded-full ${decision.decision === 'OUT' ? 'bg-red-500' : 'bg-green-500'}`}
                  />
                </div>
                <div className="text-sm font-bold">{decision.confidence}%</div>
              </div>
              <div className="space-y-1 text-sm text-gray-300 mb-4">
                {(decision.reasons || []).map((r, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-cricket-accent">›</span>
                    {r}
                  </div>
                ))}
              </div>
              <button onClick={onClose} className="btn-primary px-8">
                Got it
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
