import { motion } from 'framer-motion';

const statusColor = (status) => {
  if (status === 'batting') return 'text-green-400 font-bold';
  if (status === 'out') return 'text-red-400';
  return 'text-gray-500';
};

function Avatar({ name, photo }) {
  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        className="w-6 h-6 rounded-full object-cover flex-shrink-0 border border-cricket-border"
      />
    );
  }
  return (
    <div className="w-6 h-6 rounded-full bg-cricket-border flex items-center justify-center text-[10px] font-bold text-gray-400 flex-shrink-0">
      {name?.[0]?.toUpperCase() || '?'}
    </div>
  );
}

export default function PlayerStats({ innings, players = [], detailed = false }) {
  if (!innings) return null;

  const batsmen = innings.batsmanStats || [];
  const bowlers = innings.bowlerStats || [];

  // name → photo lookup built from the combined players list passed by the parent
  const photoMap = {};
  players.forEach(p => { if (p?.name) photoMap[p.name] = p.photo || null; });

  return (
    <div className="space-y-4">
      {/* Batsmen */}
      <div className="card">
        <h3 className="font-display text-lg text-cricket-accent mb-3">BATTING</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-cricket-border">
                <th className="text-left py-2 font-medium">Batter</th>
                <th className="text-center py-2 font-medium px-2">R</th>
                <th className="text-center py-2 font-medium px-2">B</th>
                <th className="text-center py-2 font-medium px-2">4s</th>
                <th className="text-center py-2 font-medium px-2">6s</th>
                <th className="text-center py-2 font-medium px-2">SR</th>
                {detailed && <th className="text-left py-2 font-medium">Status</th>}
              </tr>
            </thead>
            <tbody>
              {batsmen.length === 0 && (
                <tr>
                  <td colSpan={detailed ? 7 : 6} className="text-center py-4 text-gray-500">
                    No batting data yet
                  </td>
                </tr>
              )}
              {batsmen.map((b, i) => (
                <motion.tr
                  key={b.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className={`border-b border-cricket-border/50 ${b.status === 'batting' ? 'bg-green-900/10' : ''}`}
                >
                  <td className="py-1.5">
                    <div className="flex items-center gap-2">
                      <Avatar name={b.name} photo={photoMap[b.name]} />
                      {b.status === 'batting' && (
                        <span className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />
                      )}
                      <span className={statusColor(b.status)}>{b.name}</span>
                    </div>
                  </td>
                  <td className={`text-center py-1.5 px-2 font-bold ${b.runs >= 50 ? 'text-yellow-400' : ''}`}>{b.runs}</td>
                  <td className="text-center py-1.5 px-2 text-gray-400">{b.balls}</td>
                  <td className="text-center py-1.5 px-2 text-orange-400">{b.fours}</td>
                  <td className="text-center py-1.5 px-2 text-yellow-400">{b.sixes}</td>
                  <td className="text-center py-1.5 px-2 text-gray-300">{b.strikeRate}</td>
                  {detailed && (
                    <td className="py-1.5 text-xs text-gray-500 capitalize">
                      {b.dismissal || b.status}
                    </td>
                  )}
                </motion.tr>
              ))}
            </tbody>
            {batsmen.length > 0 && (
              <tfoot>
                <tr className="border-t border-cricket-border text-xs text-gray-400">
                  <td className="py-1">Total</td>
                  <td className="text-center py-1 font-bold text-white">{innings.totalRuns}</td>
                  <td className="text-center py-1">-</td>
                  <td className="text-center py-1 text-orange-400">{batsmen.reduce((s, b) => s + b.fours, 0)}</td>
                  <td className="text-center py-1 text-yellow-400">{batsmen.reduce((s, b) => s + b.sixes, 0)}</td>
                  <td className="text-center py-1">-</td>
                  {detailed && <td></td>}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Bowlers */}
      <div className="card">
        <h3 className="font-display text-lg text-cricket-accent mb-3">BOWLING</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-cricket-border">
                <th className="text-left py-2 font-medium">Bowler</th>
                <th className="text-center py-2 font-medium px-2">O</th>
                <th className="text-center py-2 font-medium px-2">R</th>
                <th className="text-center py-2 font-medium px-2">W</th>
                <th className="text-center py-2 font-medium px-2">Eco</th>
              </tr>
            </thead>
            <tbody>
              {bowlers.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-gray-500">No bowling data yet</td>
                </tr>
              )}
              {bowlers.map((b) => (
                <tr key={b.name} className={`border-b border-cricket-border/50 ${b.name === innings.currentBowler ? 'bg-blue-900/10' : ''}`}>
                  <td className="py-1.5">
                    <div className="flex items-center gap-2">
                      <Avatar name={b.name} photo={photoMap[b.name]} />
                      {b.name === innings.currentBowler && (
                        <span className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0" />
                      )}
                      <span>{b.name}</span>
                    </div>
                  </td>
                  <td className="text-center py-1.5 px-2 text-gray-300">{b.overs}</td>
                  <td className="text-center py-1.5 px-2">{b.runs}</td>
                  <td className="text-center py-1.5 px-2 font-bold text-red-400">{b.wickets}</td>
                  <td className={`text-center py-1.5 px-2 ${b.economy < 6 ? 'text-green-400' : b.economy > 10 ? 'text-red-400' : 'text-yellow-400'
                    }`}>{b.economy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
