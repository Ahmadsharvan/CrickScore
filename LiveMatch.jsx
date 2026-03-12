import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { fetchMatch, recordBall, endInnings, endMatch, initInnings } from '../store/slices/matchSlice';
import { triggerConfetti, clearConfetti, triggerBoundary, clearBoundary, triggerWicket, clearWicket, triggerSix, clearSix, setActiveTab, toggleVoice, hideUmpire } from '../store/slices/uiSlice';
import Scoreboard from '../components/Scoreboard';
import CommentaryFeed from '../components/CommentaryFeed';
import PlayerStats from '../components/PlayerStats';
import WinProbability from '../components/WinProbability';
import BallTrajectory from '../components/BallTrajectory';
import AiUmpire from '../components/AiUmpire';
import Confetti from '../components/Confetti';
import OverHistory from '../components/OverHistory';

const WICKET_TYPES = ['Bowled', 'Caught', 'LBW', 'Run Out', 'Stumped', 'Hit Wicket'];

export default function LiveMatch() {
  const { matchId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentMatch, loading, commentary, umpireDecision, lastBall } = useSelector(s => s.match);
  const { showConfetti, showBoundaryAnim, showWicketAnim, showSixAnim, activeTab, commentaryVoiceEnabled, showUmpireModal } = useSelector(s => s.ui);

  const [wicketModal, setWicketModal] = useState(false);
  const [wicketType, setWicketType] = useState('');
  const [fielder, setFielder] = useState('');
  const [newBatsman, setNewBatsman] = useState('');
  const [newBowler, setNewBowler] = useState('');
  const [showNewBowlerModal, setShowNewBowlerModal] = useState(false);
  const [showInnings2Setup, setShowInnings2Setup] = useState(false);
  const [innings2Striker, setInnings2Striker] = useState('');
  const [innings2NonStriker, setInnings2NonStriker] = useState('');
  const [innings2Bowler, setInnings2Bowler] = useState('');
  const [pendingBallData, setPendingBallData] = useState(null);
  const [lastTrajectory, setLastTrajectory] = useState(null);

  useEffect(() => {
    dispatch(fetchMatch(matchId));
  }, [matchId, dispatch]);

  // Text-to-speech
  const speak = useCallback((text) => {
    if (commentaryVoiceEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.rate = 1.1;
      utt.pitch = 1.1;
      window.speechSynthesis.speak(utt);
    }
  }, [commentaryVoiceEnabled]);

  // Effect: handle ball result animations
  useEffect(() => {
    if (!lastBall) return;
    speak(lastBall.commentary);

    if (lastBall.runs === 6) {
      dispatch(triggerConfetti());
      dispatch(triggerSix());
      setTimeout(() => { dispatch(clearConfetti()); dispatch(clearSix()); }, 3000);
    } else if (lastBall.runs === 4) {
      dispatch(triggerBoundary());
      setTimeout(() => dispatch(clearBoundary()), 2000);
    } else if (lastBall.wicket?.type) {
      dispatch(triggerWicket());
      setTimeout(() => dispatch(clearWicket()), 2000);
    }

    setLastTrajectory(lastBall.trajectoryType || 'normal');
  }, [lastBall, dispatch, speak]);

  if (!currentMatch) return (
    <div className="text-center py-20 text-gray-400">
      <div className="animate-spin text-4xl mb-4">🏏</div>
      <div>Loading match...</div>
    </div>
  );

  const innings = currentMatch.currentInnings === 1
    ? currentMatch.innings1 : currentMatch.innings2;

  const battingTeam = innings?.battingTeam === currentMatch.team1.name
    ? currentMatch.team1 : currentMatch.team2;
  const bowlingTeam = innings?.bowlingTeam === currentMatch.team1.name
    ? currentMatch.team1 : currentMatch.team2;

  const availableBatsmen = (battingTeam?.players || []).filter(p =>
    p.name !== innings?.currentStriker &&
    p.name !== innings?.currentNonStriker &&
    !innings?.batsmanStats?.find(b => b.name === p.name && b.status === 'out')
  );

  const allFieldingPlayers = bowlingTeam?.players || [];

  const handleRun = async (runs, extras = null) => {
    // Check if over just ended (balls === 5 about to become 6 → need new bowler)
    const isLastBallOfOver = !extras || (!['wide', 'noball'].includes(extras))
      ? innings.balls === 5
      : false;

    const ballData = {
      id: matchId,
      runs,
      extras,
      wicket: null,
      newBatsman: null,
      newBowler: null
    };

    if (isLastBallOfOver && !extras) {
      setPendingBallData(ballData);
      setShowNewBowlerModal(true);
      return;
    }

    await submitBall(ballData);
  };

  const handleWicket = (type) => {
    setWicketType(type.toLowerCase().replace(' ', ''));
    setWicketModal(true);
  };

  const submitWicket = async () => {
    if (!newBatsman && availableBatsmen.length > 0) {
      return toast.error('Select new batsman');
    }
    const isLastBallOfOver = innings.balls === 5;

    const ballData = {
      id: matchId,
      runs: 0,
      extras: null,
      wicket: {
        type: wicketType,
        batsman: innings.currentStriker,
        fielder: (wicketType === 'caught' || wicketType === 'runout') ? fielder : null
      },
      newBatsman: availableBatsmen.length > 0 ? newBatsman : null,
      newBowler: null
    };

    setWicketModal(false);
    if (isLastBallOfOver) {
      setPendingBallData(ballData);
      setShowNewBowlerModal(true);
      return;
    }

    await submitBall(ballData);
    setNewBatsman('');
    setFielder('');
  };

  const submitBall = async (data) => {
    try {
      const result = await dispatch(recordBall(data)).unwrap();
      // Check if innings ended
      if (result.inningsEnded) {
        if (currentMatch.currentInnings === 1) {
          toast.info('First innings complete! Setting up second innings...');
          setTimeout(() => {
            dispatch(endInnings(matchId));
            setShowInnings2Setup(true);
          }, 1500);
        } else {
          toast.success('Match Complete!');
          setTimeout(() => navigate(`/summary/${matchId}`), 2000);
        }
      }
    } catch (err) {
      toast.error(err?.message || 'Error recording ball');
    }
  };

  const confirmNewBowler = async () => {
    if (!newBowler) return toast.error('Select new bowler');
    const data = { ...pendingBallData, newBowler };
    setPendingBallData(null);
    setShowNewBowlerModal(false);
    setNewBowler('');
    await submitBall(data);
  };

  const startInnings2 = async () => {
    if (!innings2Striker || !innings2NonStriker || !innings2Bowler) {
      return toast.error('Select all players');
    }
    try {
      await dispatch(initInnings({
        id: matchId,
        striker: innings2Striker,
        nonStriker: innings2NonStriker,
        bowler: innings2Bowler
      })).unwrap();
      setShowInnings2Setup(false);
      toast.success('Second innings started!');
      dispatch(fetchMatch(matchId));
    } catch (err) {
      toast.error('Error starting innings 2');
    }
  };

  const handleEndMatch = async () => {
    if (window.confirm('End match and view results?')) {
      await dispatch(endMatch(matchId)).unwrap();
      navigate(`/summary/${matchId}`);
    }
  };

  const handleEndInnings = async () => {
    if (window.confirm('End current innings?')) {
      await dispatch(endInnings(matchId)).unwrap();
      if (currentMatch.currentInnings === 1) {
        setShowInnings2Setup(true);
      } else {
        navigate(`/summary/${matchId}`);
      }
    }
  };

  // Target chase info
  const isInnings2 = currentMatch.currentInnings === 2;
  const target = isInnings2 ? currentMatch.innings1.totalRuns + 1 : null;
  const runsNeeded = isInnings2 ? target - innings.totalRuns : null;
  const ballsLeft = isInnings2
    ? (currentMatch.overs - innings.overs) * 6 - innings.balls : null;

  const tabs = ['scorecard', 'stats', 'commentary', 'analytics', 'trajectory'];

  // Innings 2 setup modal
  const innings2BattingTeam = currentMatch.innings2?.battingTeam === currentMatch.team1.name
    ? currentMatch.team1 : currentMatch.team2;
  const innings2BowlingTeam = currentMatch.innings2?.bowlingTeam === currentMatch.team1.name
    ? currentMatch.team1 : currentMatch.team2;

  return (
    <div className="max-w-7xl mx-auto px-2 py-4">
      {/* Confetti */}
      {showConfetti && <Confetti />}

      {/* Animations overlay */}
      <AnimatePresence>
        {showSixAnim && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          >
            <div className="font-display text-8xl text-yellow-400 drop-shadow-2xl">SIX! 🏏💥</div>
          </motion.div>
        )}
        {showBoundaryAnim && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          >
            <div className="font-display text-8xl text-orange-400 drop-shadow-2xl">FOUR! 🔥</div>
          </motion.div>
        )}
        {showWicketAnim && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          >
            <div className="font-display text-8xl text-red-400 drop-shadow-2xl">WICKET! 🏏</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Score Header */}
      <Scoreboard
        match={currentMatch}
        innings={innings}
        battingTeam={battingTeam}
        bowlingTeam={bowlingTeam}
        target={target}
        runsNeeded={runsNeeded}
        ballsLeft={ballsLeft}
        isInnings2={isInnings2}
      />

      {/* Tabs */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => dispatch(setActiveTab(tab))}
            className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap capitalize transition-all ${activeTab === tab
              ? 'bg-cricket-accent text-white'
              : 'bg-cricket-card text-gray-400 hover:text-white'
              }`}
          >
            {tab === 'scorecard' ? '📊 Scorecard' :
              tab === 'stats' ? '📈 Stats' :
                tab === 'commentary' ? '🎙️ Commentary' :
                  tab === 'analytics' ? '🔮 Analytics' :
                    tab === 'trajectory' ? '⚡ Trajectory' : tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Scoring + Content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Tab Content */}
          {activeTab === 'scorecard' && <PlayerStats innings={innings} players={[...(battingTeam?.players || []), ...(bowlingTeam?.players || [])]} />}
          {activeTab === 'commentary' && (
            <CommentaryFeed
              commentary={commentary}
              voiceEnabled={commentaryVoiceEnabled}
              onToggleVoice={() => dispatch(toggleVoice())}
            />
          )}
          {activeTab === 'stats' && <PlayerStats innings={innings} players={[...(battingTeam?.players || []), ...(bowlingTeam?.players || [])]} detailed />}
          {activeTab === 'analytics' && (
            <WinProbability
              match={currentMatch}
              innings={innings}
              isInnings2={isInnings2}
              target={target}
            />
          )}
          {activeTab === 'trajectory' && (
            <BallTrajectory trajectoryType={lastTrajectory} lastBall={lastBall} />
          )}

          {/* Over History */}
          <OverHistory innings={innings} />
        </div>

        {/* Right: Scoring Console */}
        <div className="space-y-4">
          {/* Current Batsmen/Bowler info */}
          <div className="card">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-cricket-dark rounded-lg p-2 text-center">
                <div className="label mb-1">Striker ⚡</div>
                <div className="font-bold text-cricket-accent truncate">{innings?.currentStriker || '-'}</div>
                {innings?.batsmanStats?.find(b => b.name === innings?.currentStriker) && (() => {
                  const s = innings.batsmanStats.find(b => b.name === innings.currentStriker);
                  return <div className="text-sm text-gray-300">{s.runs}({s.balls}) SR:{s.strikeRate}</div>;
                })()}
              </div>
              <div className="bg-cricket-dark rounded-lg p-2 text-center">
                <div className="label mb-1">Non-Striker</div>
                <div className="font-bold truncate">{innings?.currentNonStriker || '-'}</div>
                {innings?.batsmanStats?.find(b => b.name === innings?.currentNonStriker) && (() => {
                  const s = innings.batsmanStats.find(b => b.name === innings.currentNonStriker);
                  return <div className="text-sm text-gray-300">{s.runs}({s.balls})</div>;
                })()}
              </div>
            </div>
            <div className="bg-cricket-dark rounded-lg p-2 text-center">
              <div className="label mb-1">Bowler 🏏</div>
              <div className="font-bold truncate">{innings?.currentBowler || '-'}</div>
              {innings?.bowlerStats?.find(b => b.name === innings?.currentBowler) && (() => {
                const b = innings.bowlerStats.find(b => b.name === innings.currentBowler);
                return <div className="text-sm text-gray-300">{b.overs}ov {b.runs}r {b.wickets}wk Eco:{b.economy}</div>;
              })()}
            </div>
          </div>

          {/* Scoring Buttons */}
          <div className="card">
            <div className="label mb-3">RUNS</div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[0, 1, 2, 3, 4, 6].map(r => (
                <motion.button
                  key={r}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleRun(r)}
                  disabled={loading}
                  className={`py-4 rounded-xl font-display text-2xl font-bold transition-all ${r === 4 ? 'bg-orange-600 hover:bg-orange-500 text-white glow-orange' :
                    r === 6 ? 'bg-yellow-500 hover:bg-yellow-400 text-black' :
                      r === 0 ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' :
                        'bg-blue-700 hover:bg-blue-600 text-white'
                    }`}
                >
                  {r}
                </motion.button>
              ))}
            </div>

            <div className="label mb-3">EXTRAS</div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {[
                { label: 'Wide', val: 'wide', color: 'bg-purple-700 hover:bg-purple-600' },
                { label: 'No Ball', val: 'noball', color: 'bg-indigo-700 hover:bg-indigo-600' },
                { label: 'Bye', val: 'bye', color: 'bg-teal-700 hover:bg-teal-600' },
                { label: 'Leg Bye', val: 'legbye', color: 'bg-cyan-700 hover:bg-cyan-600' }
              ].map(e => (
                <motion.button
                  key={e.val}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleRun(0, e.val)}
                  disabled={loading}
                  className={`py-3 rounded-xl font-bold text-sm ${e.color} text-white transition-all`}
                >
                  {e.label}
                </motion.button>
              ))}
            </div>

            <div className="label mb-3">WICKET</div>
            <div className="grid grid-cols-2 gap-2">
              {WICKET_TYPES.map(w => (
                <motion.button
                  key={w}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleWicket(w)}
                  disabled={loading}
                  className="py-3 rounded-xl bg-red-800 hover:bg-red-700 text-white font-bold text-sm transition-all"
                >
                  {w}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Voice Toggle */}
          <div className="card flex items-center justify-between">
            <span className="text-sm font-semibold">🎙️ Commentary Audio</span>
            <button
              onClick={() => dispatch(toggleVoice())}
              className={`w-12 h-6 rounded-full transition-colors ${commentaryVoiceEnabled ? 'bg-cricket-accent' : 'bg-gray-600'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${commentaryVoiceEnabled ? 'translate-x-6' : 'translate-x-0.5'} mx-0`} />
            </button>
          </div>

          {/* Match Controls */}
          <div className="card space-y-2">
            <div className="label mb-2">MATCH CONTROL</div>
            <button onClick={handleEndInnings} className="btn-secondary w-full">
              End Innings
            </button>
            <button onClick={handleEndMatch} className="btn-danger w-full">
              End Match
            </button>
          </div>
        </div>
      </div>

      {/* AI Umpire */}
      {showUmpireModal && umpireDecision && (
        <AiUmpire decision={umpireDecision} onClose={() => dispatch(hideUmpire())} />
      )}

      {/* Wicket Modal */}
      <AnimatePresence>
        {wicketModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setWicketModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="card max-w-md w-full"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="font-display text-2xl text-red-400 mb-4">
                WICKET — {wicketType.toUpperCase()}
              </h2>

              {(wicketType === 'caught' || wicketType === 'runout') && (
                <div className="mb-4">
                  <label className="label block mb-2">
                    {wicketType === 'caught' ? 'Caught by' : 'Run out by'}
                  </label>
                  <select className="select-field" value={fielder} onChange={e => setFielder(e.target.value)}>
                    <option value="">-- Select Fielder --</option>
                    {allFieldingPlayers.map(p => (
                      <option key={p.name} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {availableBatsmen.length > 0 && (
                <div className="mb-4">
                  <label className="label block mb-2">New Batsman</label>
                  <select className="select-field" value={newBatsman} onChange={e => setNewBatsman(e.target.value)}>
                    <option value="">-- Select New Batsman --</option>
                    {availableBatsmen.map(p => (
                      <option key={p.name} value={p.name}>{p.jerseyNumber}. {p.name} ({p.role})</option>
                    ))}
                  </select>
                </div>
              )}

              {availableBatsmen.length === 0 && (
                <div className="text-yellow-400 text-sm mb-4">Last wicket — innings will end</div>
              )}

              <div className="flex gap-3">
                <button onClick={submitWicket} className="btn-danger flex-1">Confirm OUT</button>
                <button onClick={() => setWicketModal(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Bowler Modal */}
      <AnimatePresence>
        {showNewBowlerModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="card max-w-md w-full"
            >
              <h2 className="font-display text-2xl text-cricket-accent mb-4">END OF OVER</h2>
              <p className="text-gray-400 mb-4">Select the bowler for the next over</p>
              <select
                className="select-field mb-4"
                value={newBowler}
                onChange={e => setNewBowler(e.target.value)}
              >
                <option value="">-- Select Bowler --</option>
                {(bowlingTeam?.players || [])
                  .filter(p => p.name !== innings?.currentBowler)
                  .map(p => (
                    <option key={p.name} value={p.name}>{p.jerseyNumber}. {p.name} ({p.role})</option>
                  ))}
              </select>
              <button onClick={confirmNewBowler} className="btn-primary w-full">Confirm</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Innings 2 Setup Modal */}
      <AnimatePresence>
        {showInnings2Setup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="card max-w-lg w-full"
            >
              <h2 className="font-display text-3xl text-cricket-accent mb-2">SECOND INNINGS</h2>
              <div className="text-gray-400 mb-2">
                <strong className="text-white">{currentMatch.innings2?.battingTeam || innings2BattingTeam?.name}</strong> need{' '}
                <strong className="text-cricket-accent">{currentMatch.innings1.totalRuns + 1} runs</strong> to win
              </div>
              <div className="bg-cricket-dark rounded-lg p-3 mb-6 text-center">
                <div className="text-sm text-gray-400">First Innings score</div>
                <div className="font-display text-3xl text-cricket-accent">
                  {currentMatch.innings1.totalRuns}/{currentMatch.innings1.wickets}
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="label block mb-2">Opening Striker</label>
                  <select className="select-field" value={innings2Striker} onChange={e => setInnings2Striker(e.target.value)}>
                    <option value="">-- Select Striker --</option>
                    {(innings2BattingTeam?.players || []).map(p => (
                      <option key={p.name} value={p.name}>{p.jerseyNumber}. {p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label block mb-2">Non-Striker</label>
                  <select className="select-field" value={innings2NonStriker} onChange={e => setInnings2NonStriker(e.target.value)}>
                    <option value="">-- Select Non-Striker --</option>
                    {(innings2BattingTeam?.players || []).filter(p => p.name !== innings2Striker).map(p => (
                      <option key={p.name} value={p.name}>{p.jerseyNumber}. {p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label block mb-2">Opening Bowler</label>
                  <select className="select-field" value={innings2Bowler} onChange={e => setInnings2Bowler(e.target.value)}>
                    <option value="">-- Select Bowler --</option>
                    {(innings2BowlingTeam?.players || []).map(p => (
                      <option key={p.name} value={p.name}>{p.jerseyNumber}. {p.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button onClick={startInnings2} className="btn-primary w-full mt-6 py-3 text-lg">
                🏏 Start Second Innings
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
