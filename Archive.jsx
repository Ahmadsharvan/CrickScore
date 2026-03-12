import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchAllMatches } from '../store/slices/matchSlice';

const STATUS_BADGE = {
  completed: { label: 'Final', class: 'bg-gray-700 text-gray-300' },
  innings1: { label: 'Live', class: 'bg-red-600 text-white animate-pulse' },
  innings2: { label: 'Live', class: 'bg-red-600 text-white animate-pulse' },
  toss: { label: 'Toss', class: 'bg-yellow-600 text-white' },
  setup: { label: 'Setup', class: 'bg-blue-700 text-white' }
};

export default function Archive() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { allMatches } = useSelector(s => s.match);

  useEffect(() => {
    dispatch(fetchAllMatches());
  }, [dispatch]);

  const handleMatchClick = (match) => {
    if (['innings1', 'innings2'].includes(match.status)) {
      navigate(`/live/${match._id}`);
    } else if (match.status === 'toss') {
      navigate(`/toss/${match._id}`);
    } else {
      navigate(`/summary/${match._id}`);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto px-4 py-8"
    >
      <h1 className="font-display text-4xl gradient-text mb-2">MATCH ARCHIVE</h1>
      <p className="text-gray-400 mb-8">{allMatches.length} matches recorded</p>

      {allMatches.length === 0 && (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📋</div>
          <p className="text-gray-500 text-xl mb-4">No matches yet</p>
          <button onClick={() => navigate('/create-match')} className="btn-primary px-8 py-3">
            Create First Match
          </button>
        </div>
      )}

      <div className="space-y-3">
        {allMatches.map((match, i) => {
          const badge = STATUS_BADGE[match.status] || STATUS_BADGE.completed;
          const isLive = ['innings1', 'innings2'].includes(match.status);

          return (
            <motion.div
              key={match._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.01 }}
              className="card cursor-pointer"
              onClick={() => handleMatchClick(match)}
            >
              <div className="flex items-center justify-between gap-4">
                {/* Teams & Scores */}
                <div className="flex items-center gap-6 flex-1">
                  <div className="text-center min-w-[100px]">
                    <div className="flex items-center gap-1 justify-center mb-1">
                      <span className="text-lg">{match.team1.logo || '🏏'}</span>
                      <span className="font-semibold">{match.team1.name}</span>
                    </div>
                    {match.innings1 && (
                      <div className={`font-display text-xl ${match.result?.winner === match.team1.name ? 'text-green-400' : 'text-gray-300'}`}>
                        {match.innings1.totalRuns}/{match.innings1.wickets}
                      </div>
                    )}
                    {match.innings1 && (
                      <div className="text-xs text-gray-500">
                        ({match.innings1.overs}.{match.innings1.balls} ov)
                      </div>
                    )}
                  </div>

                  <div className="text-gray-600 font-bold text-lg">vs</div>

                  <div className="text-center min-w-[100px]">
                    <div className="flex items-center gap-1 justify-center mb-1">
                      <span className="text-lg">{match.team2.logo || '🏏'}</span>
                      <span className="font-semibold">{match.team2.name}</span>
                    </div>
                    {match.innings2 && match.innings2.totalRuns !== undefined && (
                      <div className={`font-display text-xl ${match.result?.winner === match.team2.name ? 'text-green-400' : 'text-gray-300'}`}>
                        {match.innings2.totalRuns}/{match.innings2.wickets}
                      </div>
                    )}
                    {match.innings2 && match.innings2.overs !== undefined && match.innings2.totalRuns > 0 && (
                      <div className="text-xs text-gray-500">
                        ({match.innings2.overs}.{match.innings2.balls} ov)
                      </div>
                    )}
                  </div>
                </div>

                {/* Match Info */}
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold ${badge.class}`}>
                    {badge.label}
                  </span>
                  <div className="text-xs text-gray-500">{match.overs} Overs</div>
                  {match.result?.winner && (
                    <div className="text-right">
                      <div className="text-green-400 text-sm font-semibold">{match.result.winner} won</div>
                      <div className="text-gray-500 text-xs">by {match.result.margin}</div>
                    </div>
                  )}
                  {match.result?.manOfMatch && (
                    <div className="text-xs text-cricket-gold">
                      🏅 {match.result.manOfMatch}
                    </div>
                  )}
                  <div className="text-xs text-gray-600">{formatDate(match.createdAt)}</div>
                </div>
              </div>

              {/* Click CTA */}
              <div className="mt-2 text-right">
                <span className="text-xs text-cricket-accent hover:underline">
                  {isLive ? '→ Continue Live Scoring' : '→ View Full Scorecard'}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
