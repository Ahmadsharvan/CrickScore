import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const navLinks = [
  { to: '/', label: 'Dashboard' },
  { to: '/teams', label: 'Teams' },
  { to: '/create-match', label: 'New Match' },
  { to: '/archive', label: 'Archive' }
];

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="bg-cricket-card border-b border-cricket-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🏏</span>
          <span className="font-display text-xl gradient-text tracking-wider">AI CRICKET ENGINE</span>
        </Link>
        <div className="flex items-center gap-1">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${location.pathname === link.to
                ? 'bg-cricket-accent text-white'
                : 'text-gray-400 hover:text-white hover:bg-cricket-border'
                }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="live-indicator w-2 h-2 rounded-full bg-red-500 inline-block"></span>
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Live</span>
        </div>
      </div>
    </nav>
  );
}
