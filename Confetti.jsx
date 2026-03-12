import { useEffect, useRef } from 'react';

const COLORS = ['#f97316', '#f59e0b', '#ef4444', '#22c55e', '#3b82f6', '#a78bfa', '#ec4899'];

function createConfettiPiece(container) {
  const el = document.createElement('div');
  el.className = 'confetti-piece';
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const size = Math.random() * 12 + 6;
  const left = Math.random() * 100;
  const duration = Math.random() * 1.5 + 1.5;
  const shape = Math.random() > 0.5 ? '50%' : '0';

  el.style.cssText = `
    left: ${left}vw;
    top: -20px;
    width: ${size}px;
    height: ${size}px;
    background-color: ${color};
    border-radius: ${shape};
    animation: confetti-fall ${duration}s ease-in forwards;
    animation-delay: ${Math.random() * 0.5}s;
  `;

  container.appendChild(el);
  setTimeout(() => el.remove(), (duration + 0.5) * 1000);
}

export default function Confetti() {
  const containerRef = useRef();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const count = 80;
    for (let i = 0; i < count; i++) {
      setTimeout(() => createConfettiPiece(container), i * 30);
    }
  }, []);

  return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-40 overflow-hidden" />;
}
