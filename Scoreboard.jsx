import { motion } from 'framer-motion';

export default function Scoreboard({ match, innings, battingTeam, bowlingTeam, target, runsNeeded, ballsLeft, isInnings2 }) {
  if (!innings) return null;

  const oversDisplay = `${innings.overs}.${innings.balls}`;
  const rrr = isInnings2 && ballsLeft > 0
    ? ((runsNeeded / (ballsLeft / 6)).toFixed(2))
    : null;

  return (
    <motion.div
      className="gradient-scoreboard p-4 mb-4"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Match Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="live-indicator w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span>
          <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
            LIVE · {isInnings2 ? '2nd Innings' : '1st Innings'} · {match.overs} Overs
          </span>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-400">
          <span>RR: <strong className="text-white">{innings.runRate || '0.00'}</strong></span>
          {rrr && <span>RRR: <strong className={Number(rrr) > 12 ? 'text-red-400' : Number(rrr) > 8 ? 'text-yellow-400' : 'text-green-400'}>{rrr}</strong></span>}
        </div>
      </div>

      {/* Main Score */}
      <div className="flex items-center justify-between">
        {/* Batting Team */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{battingTeam?.logo || '🏏'}</span>
            <span className="font-semibold text-lg">{innings.battingTeam}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-5xl text-cricket-accent">{innings.totalRuns}</span>
            <span className="font-display text-3xl text-gray-400">/{innings.wickets}</span>
            <span className="text-gray-400 text-sm">({oversDisplay})</span>
          </div>
          {isInnings2 && (
            <div className="mt-1">
              {runsNeeded > 0 ? (
                <span className="text-sm">
                  Need <strong className="text-cricket-accent">{runsNeeded}</strong> runs from{' '}
                  <strong className="text-white">{ballsLeft}</strong> balls
                </span>
              ) : (
                <span className="text-sm text-green-400 font-bold">TARGET ACHIEVED! 🏆</span>
              )}
            </div>
          )}
        </div>

        {/* VS Divider */}
        <div className="text-center px-4">
          <div className="text-gray-500 font-bold text-lg">vs</div>
          {isInnings2 && target && (
            <div className="mt-1 text-center">
              <div className="label">Target</div>
              <div className="font-display text-2xl text-cricket-gold">{target}</div>
            </div>
          )}
        </div>

        {/* Bowling Team / Innings 1 Score */}
        <div className="flex-1 text-right">
          <div className="flex items-center justify-end gap-2 mb-1">
            <span className="font-semibold text-lg">{innings.bowlingTeam}</span>
            <span className="text-xl">{bowlingTeam?.logo || '🏏'}</span>
          </div>
          {isInnings2 ? (
            <div>
              <div className="label">1st Innings</div>
              <div className="font-display text-3xl text-gray-300">
                {match.innings1.totalRuns}/{match.innings1.wickets}
              </div>
            </div>
          ) : (
            <div className="text-gray-500 text-sm">Yet to bat</div>
          )}
        </div>
      </div>

      {/* Extras */}
      <div className="flex gap-4 mt-3 text-xs text-gray-400 border-t border-cricket-border pt-2">
        <span>Extras: <strong className="text-white">{innings.extras?.total || 0}</strong></span>
        <span>W: {innings.extras?.wides || 0}</span>
        <span>NB: {innings.extras?.noBalls || 0}</span>
        <span>B: {innings.extras?.byes || 0}</span>
        <span>LB: {innings.extras?.legByes || 0}</span>
      </div>
    </motion.div>
  );
}
