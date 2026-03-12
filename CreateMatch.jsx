import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { fetchTeams } from '../store/slices/teamSlice';
import { createMatch } from '../store/slices/matchSlice';

export default function CreateMatch() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { teams } = useSelector(s => s.team);
  const { loading } = useSelector(s => s.match);

  const [team1Id, setTeam1Id] = useState('');
  const [team2Id, setTeam2Id] = useState('');
  const [overs, setOvers] = useState(20);

  useEffect(() => { dispatch(fetchTeams()); }, [dispatch]);

  const team1 = teams.find(t => t._id === team1Id);
  const team2 = teams.find(t => t._id === team2Id);

  const handleCreate = async () => {
    if (!team1Id || !team2Id) return toast.error('Select both teams');
    if (team1Id === team2Id) return toast.error('Select different teams');

    try {
      const result = await dispatch(createMatch({
        team1: { id: team1._id, name: team1.name, logo: team1.logo, players: team1.players },
        team2: { id: team2._id, name: team2.name, logo: team2.logo, players: team2.players },
        overs
      })).unwrap();
      toast.success('Match created!');
      navigate(`/toss/${result._id}`);
    } catch (err) {
      toast.error(err || 'Failed to create match');
    }
  };

  if (teams.length < 2) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="font-display text-3xl mb-4">Need At Least 2 Teams</h2>
        <p className="text-gray-400 mb-6">Please create at least 2 teams before starting a match.</p>
        <button onClick={() => navigate('/teams')} className="btn-primary px-8 py-3">
          Go to Team Builder
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto px-4 py-8"
    >
      <h1 className="font-display text-4xl gradient-text mb-2">CREATE MATCH</h1>
      <p className="text-gray-400 mb-8">Set up a new cricket match between two teams</p>

      <div className="card mb-6">
        <h2 className="font-display text-2xl text-cricket-accent mb-6">MATCH SETUP</h2>

        {/* Overs */}
        <div className="mb-6">
          <label className="label block mb-3">Match Format</label>
          <div className="flex gap-3 flex-wrap">
            {[5, 10, 20, 50].map(o => (
              <button
                key={o}
                onClick={() => setOvers(o)}
                className={`px-6 py-3 rounded-lg font-bold transition-all ${overs === o ? 'bg-cricket-accent text-white glow-orange' : 'btn-secondary'
                  }`}
              >
                {o === 5 ? 'T5' : o === 10 ? 'T10' : o === 20 ? 'T20' : 'ODI'} ({o} overs)
              </button>
            ))}
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Custom:</span>
              <input
                type="number"
                min={1}
                max={50}
                value={overs}
                onChange={e => setOvers(Number(e.target.value))}
                className="input-field w-20"
              />
            </div>
          </div>
        </div>

        {/* Team Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { label: 'Team 1', value: team1Id, setter: setTeam1Id, other: team2Id, team: team1 },
            { label: 'Team 2', value: team2Id, setter: setTeam2Id, other: team1Id, team: team2 }
          ].map(({ label, value, setter, other, team }) => (
            <div key={label}>
              <label className="label block mb-2">{label}</label>
              <select
                className="select-field mb-3"
                value={value}
                onChange={e => setter(e.target.value)}
              >
                <option value="">-- Select {label} --</option>
                {teams.filter(t => t._id !== other).map(t => (
                  <option key={t._id} value={t._id}>{t.logo} {t.name}</option>
                ))}
              </select>
              {team && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-cricket-dark rounded-lg p-3"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{team.logo || '🏏'}</span>
                    <span className="font-bold">{team.name}</span>
                  </div>
                  <div className="text-gray-400 text-sm">{team.players.length} players</div>
                  <div className="mt-2 space-y-0.5 max-h-32 overflow-y-auto">
                    {team.players.map((p, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <span className="text-gray-500 w-5 text-right text-xs">{p.jerseyNumber}</span>
                        <span>{p.name}</span>
                        <span className="text-xs text-gray-500">{p.role[0]}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          ))}
        </div>

        {/* VS Display */}
        {team1 && team2 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="gradient-scoreboard p-6 mt-6 text-center"
          >
            <div className="flex items-center justify-center gap-8">
              <div className="text-center">
                <div className="text-4xl mb-1">{team1.logo || '🏏'}</div>
                <div className="font-bold text-xl">{team1.name}</div>
              </div>
              <div className="font-display text-4xl text-cricket-accent">VS</div>
              <div className="text-center">
                <div className="text-4xl mb-1">{team2.logo || '🏏'}</div>
                <div className="font-bold text-xl">{team2.name}</div>
              </div>
            </div>
            <div className="mt-3 text-gray-400">{overs} Overs Match</div>
          </motion.div>
        )}

        <button
          onClick={handleCreate}
          disabled={!team1Id || !team2Id || loading}
          className="btn-primary w-full mt-6 py-4 text-lg"
        >
          {loading ? 'Creating...' : '🏏 Create Match & Proceed to Toss'}
        </button>
      </div>
    </motion.div>
  );
}
