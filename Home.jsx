import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchAllMatches } from '../store/slices/matchSlice';
import { fetchTeams } from '../store/slices/teamSlice';

export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { allMatches } = useSelector(s => s.match);
  const { teams } = useSelector(s => s.team);

  useEffect(() => {
    dispatch(fetchAllMatches());
    dispatch(fetchTeams());
  }, [dispatch]);

  const liveMatches = allMatches.filter(m => ['innings1', 'innings2'].includes(m.status));
  const completedMatches = allMatches.filter(m => m.status === 'completed');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto px-4 py-8"
    >
      {/* Hero */}
      <div className="gradient-scoreboard p-8 mb-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-64 h-64 bg-orange-500 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
        <span className="text-7xl mb-4 block">🏏</span>
        <h1 className="font-display text-5xl gradient-text mb-2">AI CRICKET MATCH ENGINE</h1>
        <p className="text-gray-400 text-lg mb-6">Professional Cricket Scoring · AI Commentary · Real-time Analytics</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <button onClick={() => navigate('/create-match')} className="btn-primary text-lg px-8 py-3">
            🏟️ Start New Match
          </button>
          <button onClick={() => navigate('/teams')} className="btn-secondary text-lg px-8 py-3">
            👥 Manage Teams
          </button>
          <button onClick={() => navigate('/archive')} className="btn-secondary text-lg px-8 py-3">
            📋 Match Archive
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Matches', value: allMatches.length, icon: '🏏', color: 'text-orange-400' },
          { label: 'Live Matches', value: liveMatches.length, icon: '🔴', color: 'text-red-400' },
          { label: 'Completed', value: completedMatches.length, icon: '✅', color: 'text-green-400' },
          { label: 'Teams', value: teams.length, icon: '👥', color: 'text-blue-400' }
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card text-center"
          >
            <div className="text-3xl mb-1">{stat.icon}</div>
            <div className={`font-display text-3xl ${stat.color}`}>{stat.value}</div>
            <div className="label mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Live Matches */}
      {liveMatches.length > 0 && (
        <div className="mb-8">
          <h2 className="font-display text-2xl text-cricket-accent mb-4 flex items-center gap-2">
            <span className="live-indicator w-3 h-3 rounded-full bg-red-500 inline-block"></span>
            LIVE MATCHES
          </h2>
          <div className="grid gap-4">
            {liveMatches.map(match => (
              <motion.div
                key={match._id}
                whileHover={{ scale: 1.01 }}
                className="card cursor-pointer border-red-900"
                onClick={() => navigate(`/live/${match._id}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="font-bold text-lg">{match.team1.name}</div>
                      {match.innings1 && (
                        <div className="text-cricket-accent font-display text-xl">
                          {match.innings1.totalRuns}/{match.innings1.wickets}
                          <span className="text-sm text-gray-400 ml-1">({match.innings1.overs}.{match.innings1.balls})</span>
                        </div>
                      )}
                    </div>
                    <div className="text-gray-500 font-bold text-xl">VS</div>
                    <div className="text-center">
                      <div className="font-bold text-lg">{match.team2.name}</div>
                      {match.innings2 && match.innings2.totalRuns > 0 && (
                        <div className="text-cricket-accent font-display text-xl">
                          {match.innings2.totalRuns}/{match.innings2.wickets}
                          <span className="text-sm text-gray-400 ml-1">({match.innings2.overs}.{match.innings2.balls})</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="bg-red-600 text-white text-xs px-2 py-1 rounded font-bold animate-pulse">LIVE</span>
                    <span className="text-gray-400 text-sm">{match.overs} Overs</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Completed */}
      {completedMatches.length > 0 && (
        <div>
          <h2 className="font-display text-2xl mb-4">RECENT RESULTS</h2>
          <div className="grid gap-3">
            {completedMatches.slice(0, 5).map(match => (
              <motion.div
                key={match._id}
                whileHover={{ scale: 1.005 }}
                className="card cursor-pointer"
                onClick={() => navigate(`/summary/${match._id}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <div className="font-semibold">{match.team1.name}</div>
                      <div className="text-gray-400 text-sm">{match.innings1?.totalRuns}/{match.innings1?.wickets}</div>
                    </div>
                    <span className="text-gray-600">vs</span>
                    <div className="text-center">
                      <div className="font-semibold">{match.team2.name}</div>
                      <div className="text-gray-400 text-sm">{match.innings2?.totalRuns}/{match.innings2?.wickets}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    {match.result?.winner && (
                      <div className="text-green-400 font-semibold">{match.result.winner} won</div>
                    )}
                    {match.result?.margin && (
                      <div className="text-gray-400 text-sm">by {match.result.margin}</div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {allMatches.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <div className="text-6xl mb-4">🏏</div>
          <p className="text-xl">No matches yet. Create your first match!</p>
        </div>
      )}
    </motion.div>
  );
}
