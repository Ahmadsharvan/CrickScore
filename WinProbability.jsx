import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';
import { motion } from 'framer-motion';

export default function WinProbability({ match, innings, isInnings2, target }) {
  const wp = match.winProbability || { team1: 50, team2: 50 };
  const team1Name = match.team1.name;
  const team2Name = match.team2.name;

  // Build probability history from ball data
  const buildHistory = (ballHistory) => {
    if (!ballHistory || ballHistory.length === 0) return [];
    const data = [];
    let runs = 0;
    let wickets = 0;

    ballHistory.forEach((ball, i) => {
      runs += ball.runs || 0;
      if (ball.wicket?.type) wickets++;
      const overLabel = `${ball.over}.${ball.ball}`;

      // Simplified probability based on runs and wickets
      const progress = (i + 1) / ballHistory.length;
      const wicketPenalty = wickets * 3;
      const runBonus = (runs / (match.overs * 7)) * 30;

      const t1 = Math.min(90, Math.max(10, 50 + runBonus - wicketPenalty));

      if (i % 3 === 0 || i === ballHistory.length - 1) {
        data.push({
          ball: overLabel,
          [team1Name]: Math.round(t1),
          [team2Name]: Math.round(100 - t1)
        });
      }
    });
    return data;
  };

  const currentInnings = isInnings2 ? match.innings2 : match.innings1;
  const historyData = buildHistory(currentInnings?.ballHistory);

  // Build run rate comparison data (over by over)
  const buildRunRateData = () => {
    const data = [];
    const balls = currentInnings?.ballHistory || [];
    let overRuns = 0;
    let currentOver = 0;

    balls.forEach(ball => {
      if (ball.over !== currentOver) {
        if (currentOver > 0) {
          data.push({
            over: `Ov ${currentOver}`,
            runs: overRuns,
            runRate: parseFloat((overRuns).toFixed(1))
          });
        }
        currentOver = ball.over;
        overRuns = 0;
      }
      overRuns += ball.runs || 0;
    });
    if (overRuns > 0) {
      data.push({ over: `Ov ${currentOver}`, runs: overRuns, runRate: overRuns });
    }
    return data;
  };

  const runRateData = buildRunRateData();

  const pieData = [
    { name: team1Name, value: wp.team1, color: '#f97316' },
    { name: team2Name, value: wp.team2, color: '#3b82f6' }
  ];

  return (
    <div className="space-y-4">
      {/* Win Probability Gauge */}
      <div className="card">
        <h3 className="font-display text-xl text-cricket-accent mb-4">WIN PROBABILITY</h3>
        <div className="flex items-center gap-6 mb-4">
          {/* Pie Chart */}
          <div className="w-32 h-32 flex-shrink-0">
            <PieChart width={128} height={128}>
              <Pie data={pieData} cx={60} cy={60} innerRadius={35} outerRadius={55} dataKey="value">
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </div>
          {/* Numbers */}
          <div className="flex-1 space-y-3">
            {pieData.map(d => (
              <div key={d.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold">{d.name}</span>
                  <span className="font-display text-2xl" style={{ color: d.color }}>{d.value}%</span>
                </div>
                <div className="h-3 bg-cricket-dark rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${d.value}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: d.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Win Probability Chart */}
      {historyData.length > 1 && (
        <div className="card">
          <h3 className="font-display text-lg mb-3">PROBABILITY TREND</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={historyData}>
              <defs>
                <linearGradient id="t1Grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="t2Grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="ball" tick={{ fill: '#666', fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#666', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#161b22', border: '1px solid #30363d', borderRadius: '8px' }}
                labelStyle={{ color: '#fff' }}
                formatter={(val) => `${val}%`}
              />
              <Legend />
              <Area type="monotone" dataKey={team1Name} stroke="#f97316" fill="url(#t1Grad)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey={team2Name} stroke="#3b82f6" fill="url(#t2Grad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Run Rate Chart */}
      {runRateData.length > 0 && (
        <div className="card">
          <h3 className="font-display text-lg mb-3">RUNS PER OVER</h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={runRateData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <defs>
                <linearGradient id="runsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="over" tick={{ fill: '#888', fontSize: 10 }} />
              <YAxis tick={{ fill: '#888', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#161b22', border: '1px solid #30363d', borderRadius: '8px' }}
                formatter={(val) => `${val} runs`}
              />
              <Area type="monotone" dataKey="runs" stroke="#f97316" fill="url(#runsGrad)" strokeWidth={2} dot={{ fill: '#f97316', r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Current Match Situation */}
      {isInnings2 && target && (
        <div className="card">
          <h3 className="font-display text-lg mb-3">MATCH SITUATION</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Target', value: target, color: 'text-cricket-accent' },
              { label: 'Current', value: `${innings.totalRuns}/${innings.wickets}`, color: 'text-white' },
              { label: 'Required', value: `${Math.max(0, target - innings.totalRuns)} runs`, color: 'text-yellow-400' },
              { label: 'Wickets Left', value: 10 - innings.wickets, color: innings.wickets >= 7 ? 'text-red-400' : 'text-green-400' }
            ].map(item => (
              <div key={item.label} className="bg-cricket-dark rounded-lg p-3 text-center">
                <div className="label mb-1">{item.label}</div>
                <div className={`font-display text-2xl ${item.color}`}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
