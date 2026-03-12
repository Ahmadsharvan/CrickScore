import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const getBallColor = (text) => {
  if (!text) return 'bg-gray-700';
  const t = text.toLowerCase();
  if (t.includes('six') || t.includes('six!')) return 'bg-yellow-500 text-black';
  if (t.includes('four') || t.includes('boundary')) return 'bg-orange-500';
  if (t.includes('wicket') || t.includes('out') || t.includes('bowled') ||
    t.includes('caught') || t.includes('lbw') || t.includes('run out') ||
    t.includes('stumped')) return 'bg-red-600';
  if (t.includes('wide') || t.includes('no ball')) return 'bg-purple-600';
  return 'bg-gray-700';
};

export default function CommentaryFeed({ commentary, voiceEnabled, onToggleVoice }) {
  const feedRef = useRef();

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [commentary]);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl text-cricket-accent flex items-center gap-2">
          🎙️ LIVE COMMENTARY
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Audio</span>
          <button
            onClick={onToggleVoice}
            className={`w-10 h-5 rounded-full transition-all relative ${voiceEnabled ? 'bg-cricket-accent' : 'bg-gray-600'}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${voiceEnabled ? 'left-5' : 'left-0.5'}`} />
          </button>
        </div>
      </div>

      <div ref={feedRef} className="space-y-2 max-h-80 overflow-y-auto">
        <AnimatePresence>
          {commentary.length === 0 && (
            <div className="text-gray-500 text-center py-8">Match commentary will appear here...</div>
          )}
          {commentary.map((text, i) => (
            <motion.div
              key={`${i}-${text?.slice(0, 20)}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex gap-3 items-start p-2 rounded-lg ${i === 0 ? 'bg-cricket-dark border border-cricket-border' : ''}`}
            >
              <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${getBallColor(text)}`} />
              <p className={`commentary-text ${i === 0 ? 'text-gray-100 font-medium' : 'text-gray-400'}`}>
                {text}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
