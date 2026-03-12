import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { toast } from 'react-toastify';
import * as THREE from 'three';
import { fetchMatch, recordToss, initInnings } from '../store/slices/matchSlice';

// 3D Coin Component
function Coin({ spinning, result }) {
  const meshRef = useRef();
  const spinRef = useRef(0);
  const speedRef = useRef(0);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    if (spinning) {
      speedRef.current = Math.min(speedRef.current + delta * 15, 25);
      spinRef.current += delta * speedRef.current;
      meshRef.current.rotation.y = spinRef.current;
      meshRef.current.rotation.x = Math.sin(spinRef.current * 0.3) * 0.3;
    } else if (result) {
      // Settle on heads or tails
      const targetY = result === 'HEADS' ? 0 : Math.PI;
      meshRef.current.rotation.y += (targetY - meshRef.current.rotation.y) * 0.1;
      meshRef.current.rotation.x += (0 - meshRef.current.rotation.x) * 0.1;
      speedRef.current = 0;
    } else {
      // Idle float
      meshRef.current.rotation.y += delta * 0.5;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <group ref={meshRef}>
      {/* Coin body */}
      <mesh>
        <cylinderGeometry args={[1.2, 1.2, 0.15, 64]} />
        <meshStandardMaterial
          color="#f59e0b"
          metalness={0.9}
          roughness={0.1}
          envMapIntensity={1}
        />
      </mesh>
      {/* Heads side text */}
      <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 1.0, 64]} />
        <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Tails side */}
      <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 1.0, 64]} />
        <meshStandardMaterial color="#b45309" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function CoinScene({ spinning, result }) {
  return (
    <Canvas camera={{ position: [0, 2, 5], fov: 45 }} style={{ height: '300px' }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={2} color="#fbbf24" />
      <pointLight position={[-5, -2, -5]} intensity={0.5} color="#3b82f6" />
      <Coin spinning={spinning} result={result} />
    </Canvas>
  );
}

export default function TossSystem() {
  const { matchId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentMatch, loading } = useSelector(s => s.match);

  const [tossPhase, setTossPhase] = useState('select'); // select | spinning | result | innings
  const [callingTeam, setCallingTeam] = useState('');
  const [coinCall, setCoinCall] = useState('');
  const [tossResult, setTossResult] = useState(null); // HEADS or TAILS
  const [tossWinner, setTossWinner] = useState('');
  const [battingChoice, setBattingChoice] = useState('');
  const [striker, setStriker] = useState('');
  const [nonStriker, setNonStriker] = useState('');
  const [bowler, setBowler] = useState('');

  useEffect(() => {
    dispatch(fetchMatch(matchId));
  }, [matchId, dispatch]);

  const spinCoin = () => {
    if (!callingTeam || !coinCall) return toast.error('Select a team and call');
    setTossPhase('spinning');

    setTimeout(() => {
      const result = Math.random() > 0.5 ? 'HEADS' : 'TAILS';
      setTossResult(result);
      const won = result === coinCall;
      const winner = won ? callingTeam :
        (callingTeam === currentMatch.team1.name ? currentMatch.team2.name : currentMatch.team1.name);
      setTossWinner(winner);
      setTossPhase('result');
    }, 3000);
  };

  const chooseBatOrBowl = async (choice) => {
    setBattingChoice(choice);
    try {
      await dispatch(recordToss({
        id: matchId,
        tossWinner,
        tossChoice: choice
      })).unwrap();
      toast.success(`${tossWinner} elected to ${choice}!`);
      setTossPhase('innings');
    } catch (err) {
      toast.error('Error recording toss');
    }
  };

  const startMatch = async () => {
    if (!striker || !nonStriker || !bowler) return toast.error('Select striker, non-striker, and bowler');
    if (striker === nonStriker) return toast.error('Striker and non-striker must be different players');

    try {
      await dispatch(initInnings({ id: matchId, striker, nonStriker, bowler })).unwrap();
      toast.success('Match started!');
      navigate(`/live/${matchId}`);
    } catch (err) {
      toast.error('Error starting match');
    }
  };

  if (!currentMatch) return <div className="text-center py-20 text-gray-400">Loading...</div>;

  const battingTeamPlayers = tossPhase === 'innings' && currentMatch.innings1
    ? (currentMatch.innings1.battingTeam === currentMatch.team1.name
      ? currentMatch.team1.players : currentMatch.team2.players)
    : [];
  const bowlingTeamPlayers = tossPhase === 'innings' && currentMatch.innings1
    ? (currentMatch.innings1.bowlingTeam === currentMatch.team1.name
      ? currentMatch.team1.players : currentMatch.team2.players)
    : [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto px-4 py-8"
    >
      <h1 className="font-display text-4xl gradient-text mb-2 text-center">COIN TOSS</h1>
      <div className="text-center text-gray-400 mb-6">
        {currentMatch.team1.name} vs {currentMatch.team2.name}
      </div>

      {/* 3D Coin */}
      <div className="card mb-6 overflow-hidden">
        <CoinScene spinning={tossPhase === 'spinning'} result={tossPhase === 'result' ? tossResult : null} />
        {tossResult && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-center py-4"
          >
            <div className="font-display text-6xl text-cricket-gold mb-2">{tossResult}</div>
            <div className="text-lg">
              <span className="text-cricket-accent font-bold">{tossWinner}</span> won the toss!
            </div>
          </motion.div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {/* Phase: Select */}
        {tossPhase === 'select' && (
          <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card">
            <h2 className="font-display text-xl text-cricket-accent mb-4">WHO CALLS THE TOSS?</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[currentMatch.team1, currentMatch.team2].map(team => (
                <button
                  key={team.name}
                  onClick={() => setCallingTeam(team.name)}
                  className={`p-4 rounded-xl border-2 transition-all text-center ${callingTeam === team.name
                    ? 'border-cricket-accent bg-orange-900/20'
                    : 'border-cricket-border bg-cricket-dark hover:border-gray-500'
                    }`}
                >
                  <div className="text-3xl mb-1">{team.logo || '🏏'}</div>
                  <div className="font-bold">{team.name}</div>
                </button>
              ))}
            </div>

            <h2 className="font-display text-xl text-cricket-accent mb-4">CALL THE COIN</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {['HEADS', 'TAILS'].map(call => (
                <button
                  key={call}
                  onClick={() => setCoinCall(call)}
                  className={`p-4 rounded-xl border-2 transition-all font-bold text-xl ${coinCall === call
                    ? 'border-cricket-gold bg-yellow-900/20 text-yellow-400'
                    : 'border-cricket-border bg-cricket-dark hover:border-gray-500'
                    }`}
                >
                  {call}
                </button>
              ))}
            </div>

            <button
              onClick={spinCoin}
              disabled={!callingTeam || !coinCall}
              className="btn-primary w-full py-4 text-xl"
            >
              🪙 TOSS COIN
            </button>
          </motion.div>
        )}

        {/* Phase: Spinning */}
        {tossPhase === 'spinning' && (
          <motion.div key="spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card text-center py-8">
            <div className="font-display text-3xl text-cricket-accent animate-pulse">
              Tossing the coin...
            </div>
          </motion.div>
        )}

        {/* Phase: Result - Choose Bat/Bowl */}
        {tossPhase === 'result' && (
          <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
            <div className="text-center mb-6">
              <div className="font-display text-2xl text-cricket-accent mb-1">{tossWinner}</div>
              <div className="text-gray-400">won the toss and must choose to bat or bowl</div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => chooseBatOrBowl('bat')} className="btn-success py-6 text-xl rounded-xl">
                🏏 Choose to BAT
              </button>
              <button onClick={() => chooseBatOrBowl('bowl')} className="btn-danger py-6 text-xl rounded-xl">
                🥎 Choose to BOWL
              </button>
            </div>
          </motion.div>
        )}

        {/* Phase: Innings Setup */}
        {tossPhase === 'innings' && currentMatch.status === 'innings1' && (
          <motion.div key="innings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card">
            <h2 className="font-display text-2xl text-cricket-accent mb-2">INNINGS SETUP</h2>
            <div className="text-gray-400 mb-6">
              <strong className="text-white">{currentMatch.innings1?.battingTeam}</strong> will bat first
            </div>

            <div className="space-y-4">
              <div>
                <label className="label block mb-2">Opening Striker (Batsman)</label>
                <select className="select-field" value={striker} onChange={e => setStriker(e.target.value)}>
                  <option value="">-- Select Striker --</option>
                  {battingTeamPlayers.map(p => (
                    <option key={p.name} value={p.name}>{p.jerseyNumber}. {p.name} ({p.role})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label block mb-2">Non-Striker (Batsman)</label>
                <select className="select-field" value={nonStriker} onChange={e => setNonStriker(e.target.value)}>
                  <option value="">-- Select Non-Striker --</option>
                  {battingTeamPlayers.filter(p => p.name !== striker).map(p => (
                    <option key={p.name} value={p.name}>{p.jerseyNumber}. {p.name} ({p.role})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label block mb-2">Opening Bowler</label>
                <select className="select-field" value={bowler} onChange={e => setBowler(e.target.value)}>
                  <option value="">-- Select Bowler --</option>
                  {bowlingTeamPlayers.map(p => (
                    <option key={p.name} value={p.name}>{p.jerseyNumber}. {p.name} ({p.role})</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={startMatch}
              disabled={loading || !striker || !nonStriker || !bowler}
              className="btn-primary w-full mt-6 py-4 text-xl"
            >
              {loading ? 'Starting...' : '🏏 START MATCH'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
