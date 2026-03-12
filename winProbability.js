// AI Win Probability Model

function calculateWinProbability({
  currentScore,
  wickets,
  oversCompleted,
  totalOvers,
  target,
  isInnings2 = false
}) {
  if (!isInnings2) {
    // Innings 1: estimate based on current run rate and wickets in hand
    const runRate = oversCompleted > 0 ? currentScore / oversCompleted : 0;
    const projectedScore = Math.round(runRate * totalOvers);
    const wicketFactor = (10 - wickets) / 10;
    const oversFactor = (totalOvers - oversCompleted) / totalOvers;

    // Estimate probability based on projected score
    const strengthScore = (projectedScore / 150) * 0.6 + wicketFactor * 0.4;
    const team1Prob = Math.min(0.85, Math.max(0.15, strengthScore));

    return {
      team1: Math.round(team1Prob * 100),
      team2: Math.round((1 - team1Prob) * 100)
    };
  }

  // Innings 2: calculate chase probability
  const runsNeeded = target - currentScore;
  const ballsLeft = (totalOvers - oversCompleted) * 6;
  const wicketsLeft = 10 - wickets;

  if (runsNeeded <= 0) return { team1: 0, team2: 100 }; // Chasing team won
  if (ballsLeft <= 0 || wicketsLeft <= 0) return { team1: 100, team2: 0 }; // Defending team won

  const requiredRunRate = (runsNeeded / ballsLeft) * 6;
  const currentRunRate = oversCompleted > 0 ? (currentScore / oversCompleted) : 0;

  // Factors:
  // 1. How achievable is the required run rate
  // 2. Wickets remaining
  // 3. Balls remaining

  const rrFactor = Math.max(0, 1 - (requiredRunRate - 6) / 8); // 6 rpo = neutral
  const wicketFactor = Math.pow(wicketsLeft / 10, 0.5);
  const ballsFactor = Math.min(1, ballsLeft / 60); // 60 balls = 10 overs

  // Composite chase probability
  let chaseProbability = (rrFactor * 0.45 + wicketFactor * 0.35 + ballsFactor * 0.2);
  chaseProbability = Math.min(0.92, Math.max(0.05, chaseProbability));

  // Adjust for momentum
  if (requiredRunRate < 6) chaseProbability = Math.min(0.92, chaseProbability + 0.1);
  if (requiredRunRate > 12) chaseProbability = Math.max(0.05, chaseProbability - 0.15);

  return {
    team1: Math.round((1 - chaseProbability) * 100),
    team2: Math.round(chaseProbability * 100)
  };
}

function determineMatchResult({ innings1, innings2, team1Name, team2Name }) {
  const score1 = innings1.totalRuns;
  const score2 = innings2.totalRuns;
  const wickets2 = innings2.wickets;

  if (score2 >= score1) {
    // Team2 (chasing) wins
    const wicketsLeft = 10 - wickets2;
    return {
      winner: team2Name,
      margin: `${wicketsLeft} wickets`,
      description: `${team2Name} won by ${wicketsLeft} wickets`
    };
  } else {
    // Team1 (defending) wins
    const runMargin = score1 - score2;
    return {
      winner: team1Name,
      margin: `${runMargin} runs`,
      description: `${team1Name} won by ${runMargin} runs`
    };
  }
}

function determineManOfMatch(innings1BatStats, innings1BowlStats, innings2BatStats, innings2BowlStats) {
  // Merge bat + bowl stats per player across both innings
  const playerMap = {};

  const mergeBat = (stats) => {
    (stats || []).forEach(p => {
      if (!playerMap[p.name]) playerMap[p.name] = { name: p.name, runs: 0, balls: 0, fours: 0, sixes: 0, wickets: 0, economy: 0, wicketRuns: 0, wicketBalls: 0 };
      playerMap[p.name].runs += p.runs || 0;
      playerMap[p.name].balls += p.balls || 0;
      playerMap[p.name].fours += p.fours || 0;
      playerMap[p.name].sixes += p.sixes || 0;
    });
  };

  const mergeBowl = (stats) => {
    (stats || []).forEach(p => {
      if (!playerMap[p.name]) playerMap[p.name] = { name: p.name, runs: 0, balls: 0, fours: 0, sixes: 0, wickets: 0, economy: 0, wicketRuns: 0, wicketBalls: 0 };
      playerMap[p.name].wickets += p.wickets || 0;
      playerMap[p.name].wicketRuns += p.runs || 0;
      playerMap[p.name].wicketBalls += Math.floor(p.overs || 0) * 6 + Math.round(((p.overs || 0) % 1) * 10);
    });
  };

  mergeBat(innings1BatStats);
  mergeBat(innings2BatStats);
  mergeBowl(innings1BowlStats);
  mergeBowl(innings2BowlStats);

  let topPerformer = null;
  let topScore = -1;

  Object.values(playerMap).forEach(p => {
    const runs = p.runs || 0;
    const balls = p.balls || 0;
    const wickets = p.wickets || 0;
    const wicketBalls = p.wicketBalls || 0;

    // ── Batting component ──────────────────────────────────────
    const strikeRateBonus = balls > 10 ? Math.max(0, ((runs / balls) * 100 - 100) * 0.15) : 0;
    const milestoneBonus = runs >= 100 ? 30 : runs >= 50 ? 15 : 0;
    const boundaryBonus = (p.fours || 0) * 0.5 + (p.sixes || 0) * 1.5;
    const battingScore = runs + strikeRateBonus + milestoneBonus + boundaryBonus;

    // ── Bowling component ──────────────────────────────────────
    // Each wicket worth 30 pts; economy bonus: if < 6 rpo add up to 15 pts, if > 10 rpo penalise
    const economy = wicketBalls > 0 ? (p.wicketRuns / (wicketBalls / 6)) : 0;
    const economyBonus = wicketBalls > 12
      ? economy < 6 ? 15 : economy < 8 ? 5 : economy > 10 ? -5 : 0
      : 0;
    const bowlingScore = wickets * 30 + economyBonus;

    const totalScore = battingScore + bowlingScore;

    if (totalScore > topScore) {
      topScore = totalScore;
      topPerformer = p.name;
    }
  });

  return topPerformer;
}

module.exports = { calculateWinProbability, determineMatchResult, determineManOfMatch };
