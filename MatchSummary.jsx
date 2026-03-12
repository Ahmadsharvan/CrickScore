import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchMatch } from '../store/slices/matchSlice';
import PlayerStats from '../components/PlayerStats';
import WinProbability from '../components/WinProbability';
import OverHistory from '../components/OverHistory';

export default function MatchSummary() {
  const { matchId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentMatch } = useSelector(s => s.match);

  useEffect(() => {
    dispatch(fetchMatch(matchId));
  }, [matchId, dispatch]);

  if (!currentMatch) return (
    <div className="text-center py-20 text-gray-400">Loading match data...</div>
  );

  const { innings1, innings2, result, team1, team2, battingFirst, overs } = currentMatch;

  // Map each team to the innings they actually batted in
  const team1Innings = battingFirst === team1.name ? innings1 : innings2;
  const team2Innings = battingFirst === team2.name ? innings1 : innings2;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto px-4 py-8"
    >
      {/* Result Banner */}
      <motion.div
        initial={{ y: -30 }}
        animate={{ y: 0 }}
        className="gradient-scoreboard p-6 mb-6 text-center"
      >
        {result?.winner ? (
          <>
            <div className="text-5xl mb-2">🏆</div>
            <div className="font-display text-4xl text-cricket-gold mb-1">{result.winner}</div>
            <div className="text-xl text-gray-300">won by {result.margin}</div>
            {result.manOfMatch && (
              <div className="mt-3 inline-block bg-cricket-card px-4 py-2 rounded-full">
                <span className="text-gray-400">Man of the Match: </span>
                <span className="text-cricket-accent font-bold">{result.manOfMatch}</span>
              </div>
            )}
          </>
        ) : (
          <div className="font-display text-3xl text-gray-400">MATCH IN PROGRESS</div>
        )}
      </motion.div>

      {/* Scorecard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Team 1 */}
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">{team1.logo || '🏏'}</span>
            <h2 className="font-display text-xl text-cricket-accent">{team1.name}</h2>
            <span className="text-xs text-gray-500 ml-auto">
              {battingFirst === team1.name ? '1st Innings' : '2nd Innings'}
            </span>
          </div>
          <div className="text-center py-3 bg-cricket-dark rounded-lg mb-3">
            <div className="font-display text-4xl">
              {team1Innings.totalRuns}<span className="text-gray-400">/{team1Innings.wickets}</span>
            </div>
            <div className="text-gray-400 text-sm">
              ({team1Innings.overs}.{team1Innings.balls} ov) RR: {team1Innings.runRate}
            </div>
          </div>
          <PlayerStats innings={team1Innings} players={[...(team1.players || []), ...(team2.players || [])]} detailed />
        </div>

        {/* Team 2 */}
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">{team2.logo || '🏏'}</span>
            <h2 className="font-display text-xl text-cricket-accent">{team2.name}</h2>
            <span className="text-xs text-gray-500 ml-auto">
              {battingFirst === team2.name ? '1st Innings' : '2nd Innings'}
            </span>
          </div>
          <div className="text-center py-3 bg-cricket-dark rounded-lg mb-3">
            <div className="font-display text-4xl">
              {team2Innings.totalRuns}<span className="text-gray-400">/{team2Innings.wickets}</span>
            </div>
            <div className="text-gray-400 text-sm">
              ({team2Innings.overs}.{team2Innings.balls} ov) RR: {team2Innings.runRate}
            </div>
          </div>
          <PlayerStats innings={team2Innings} players={[...(team1.players || []), ...(team2.players || [])]} detailed />
        </div>
      </div>

      {/* Over Histories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <h3 className="font-display text-lg mb-2 text-gray-400">1st INNINGS OVERS</h3>
          <OverHistory innings={innings1} />
        </div>
        <div>
          <h3 className="font-display text-lg mb-2 text-gray-400">2nd INNINGS OVERS</h3>
          <OverHistory innings={innings2} />
        </div>
      </div>

      {/* Analytics */}
      <div className="mb-6">
        <WinProbability
          match={currentMatch}
          innings={innings2.totalRuns > 0 ? innings2 : innings1}
          isInnings2={innings2.totalRuns > 0}
          target={innings1.totalRuns + 1}
        />
      </div>

      {/* Extras Summary */}
      <div className="card mb-6">
        <h3 className="font-display text-xl text-cricket-accent mb-4">EXTRAS BREAKDOWN</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: `${innings1.battingTeam} (1st Innings)`, extras: innings1.extras },
            { label: `${innings2.battingTeam} (2nd Innings)`, extras: innings2.extras }
          ].map(item => item.extras && (
            <div key={item.label} className="bg-cricket-dark rounded-lg p-3">
              <div className="font-semibold mb-2 text-sm">{item.label}</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {[
                  ['Total', item.extras.total || 0],
                  ['Wides', item.extras.wides || 0],
                  ['No Balls', item.extras.noBalls || 0],
                  ['Byes', item.extras.byes || 0],
                  ['Leg Byes', item.extras.legByes || 0]
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-gray-400">{k}</span>
                    <span className="font-bold">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Match Info */}
      <div className="card mb-6">
        <h3 className="font-display text-xl text-cricket-accent mb-4">MATCH INFO</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
          <div><span className="label">Format</span><div>{overs} Overs</div></div>
          <div><span className="label">Toss</span><div>{currentMatch.toss?.winner} won, elected to {currentMatch.toss?.choice}</div></div>
          <div><span className="label">Batting First</span><div>{battingFirst}</div></div>
          <div><span className="label">Total Balls 1st Inn.</span><div>{(innings1.overs * 6) + innings1.balls}</div></div>
          <div><span className="label">Total Balls 2nd Inn.</span><div>{(innings2.overs * 6) + innings2.balls}</div></div>
          <div><span className="label">Result</span><div className="text-cricket-accent">{result?.margin || 'TBD'}</div></div>
        </div>
      </div>

      <div className="flex gap-3 justify-center">
        <button onClick={() => navigate('/')} className="btn-secondary px-8">Back to Dashboard</button>
        <button onClick={() => navigate('/archive')} className="btn-primary px-8">View Archive</button>
        <button onClick={() => navigate('/create-match')} className="btn-success px-8">New Match</button>
      </div>
    </motion.div>
  );
}
