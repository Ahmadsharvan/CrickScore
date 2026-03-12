import { motion } from 'framer-motion';

const BALL_COLORS = {
  4: 'bg-orange-500 text-white',
  6: 'bg-yellow-500 text-black font-bold',
  W: 'bg-red-600 text-white',
  wd: 'bg-purple-600 text-white',
  nb: 'bg-indigo-600 text-white',
  0: 'bg-gray-700 text-gray-300'
};

function getBallDisplay(ball) {
  if (ball.wicket?.type) return { display: 'W', class: BALL_COLORS['W'] };
  if (ball.isWide) return { display: 'WD', class: BALL_COLORS['wd'] };
  if (ball.isNoBall) return { display: 'NB', class: BALL_COLORS['nb'] };
  if (ball.runs === 4) return { display: '4', class: BALL_COLORS[4] };
  if (ball.runs === 6) return { display: '6', class: BALL_COLORS[6] };
  return { display: String(ball.runs || 0), class: BALL_COLORS[ball.runs || 0] || 'bg-gray-700 text-gray-300' };
}

function groupByOver(ballHistory) {
  const overs = {};
  (ballHistory || []).forEach(ball => {
    const ov = ball.over;
    if (!overs[ov]) overs[ov] = [];
    overs[ov].push(ball);
  });
  return overs;
}

export default function OverHistory({ innings }) {
  if (!innings?.ballHistory?.length) return null;
  const overs = groupByOver(innings.ballHistory);
  const overKeys = Object.keys(overs).sort((a, b) => Number(b) - Number(a));

  return (
    <div className="card">
      <h3 className="font-display text-lg text-cricket-accent mb-3">OVER HISTORY</h3>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {overKeys.map(ov => {
          const balls = overs[ov];
          const overRuns = balls.reduce((s, b) => s + (b.runs || 0) + (b.isWide || b.isNoBall ? 1 : 0), 0);
          const wickets = balls.filter(b => b.wicket?.type).length;

          return (
            <div key={ov} className="flex items-center gap-3 py-1 border-b border-cricket-border/30">
              <div className="text-gray-400 text-sm w-16 flex-shrink-0">
                Over {Number(ov) + 1}
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {balls.map((ball, i) => {
                  const { display, class: cls } = getBallDisplay(ball);
                  return (
                    <motion.div
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${cls}`}
                      title={ball.commentary}
                    >
                      {display}
                    </motion.div>
                  );
                })}
              </div>
              <div className="ml-auto text-right text-sm flex-shrink-0">
                <span className="text-white font-bold">{overRuns}</span>
                {wickets > 0 && <span className="text-red-400 ml-1">{wickets}W</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
