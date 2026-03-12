const { v4: uuidv4 } = require('uuid');
const Match = require('../models/Match');
const { generateCommentary } = require('../utils/commentary');
const { getUmpireDecision } = require('../utils/umpire');
const { calculateWinProbability, determineMatchResult, determineManOfMatch } = require('../utils/winProbability');

exports.getAllMatches = async (req, res) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });
    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createMatch = async (req, res) => {
  try {
    const { team1, team2, overs = 20 } = req.body;
    const match = new Match({
      matchId: uuidv4(),
      team1,
      team2,
      overs,
      status: 'toss',
      innings1: {
        battingTeam: '',
        bowlingTeam: '',
        batsmanStats: [],
        bowlerStats: [],
        ballHistory: []
      },
      innings2: {
        battingTeam: '',
        bowlingTeam: '',
        batsmanStats: [],
        bowlerStats: [],
        ballHistory: []
      }
    });
    await match.save();
    res.status(201).json(match);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json(match);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.recordToss = async (req, res) => {
  try {
    const { tossWinner, tossChoice } = req.body; // tossChoice: 'bat' or 'bowl'
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });

    const battingFirst = tossChoice === 'bat' ? tossWinner :
      (tossWinner === match.team1.name ? match.team2.name : match.team1.name);
    const bowlingFirst = battingFirst === match.team1.name ? match.team2.name : match.team1.name;

    match.toss = { winner: tossWinner, choice: tossChoice };
    match.battingFirst = battingFirst;
    match.bowlingFirst = bowlingFirst;
    match.innings1.battingTeam = battingFirst;
    match.innings1.bowlingTeam = bowlingFirst;
    match.innings2.battingTeam = bowlingFirst;
    match.innings2.bowlingTeam = battingFirst;
    match.status = 'innings1';

    await match.save();
    res.json(match);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.initInnings = async (req, res) => {
  try {
    const { striker, nonStriker, bowler } = req.body;
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });

    const inningsKey = match.currentInnings === 1 ? 'innings1' : 'innings2';
    const innings = match[inningsKey];

    innings.currentStriker = striker;
    innings.currentNonStriker = nonStriker;
    innings.currentBowler = bowler;

    // Initialize batsman stats
    if (!innings.batsmanStats.find(b => b.name === striker)) {
      innings.batsmanStats.push({ name: striker, runs: 0, balls: 0, fours: 0, sixes: 0, strikeRate: 0, status: 'batting' });
    }
    if (!innings.batsmanStats.find(b => b.name === nonStriker)) {
      innings.batsmanStats.push({ name: nonStriker, runs: 0, balls: 0, fours: 0, sixes: 0, strikeRate: 0, status: 'batting' });
    }

    // Initialize bowler stats
    if (!innings.bowlerStats.find(b => b.name === bowler)) {
      innings.bowlerStats.push({ name: bowler, overs: 0, ballsBowled: 0, runs: 0, wickets: 0, economy: 0 });
    }

    await match.save();
    res.json(match);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.recordBall = async (req, res) => {
  try {
    const { runs, extras, wicket, newBatsman, newBowler } = req.body;
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });

    const inningsKey = match.currentInnings === 1 ? 'innings1' : 'innings2';
    const innings = match[inningsKey];

    const striker = innings.currentStriker;
    const nonStriker = innings.currentNonStriker;
    const bowler = innings.currentBowler;

    const isWide = extras === 'wide';
    const isNoBall = extras === 'noball';
    const isBye = extras === 'bye';
    const isLegBye = extras === 'legbye';

    // Commentary
    const commentary = generateCommentary({
      runs,
      extras,
      wicket,
      batsman: striker,
      bowler,
      fielder: wicket?.fielder
    });

    // Determine ball trajectory
    let trajectoryType = 'normal';
    if (runs === 4) trajectoryType = 'boundary4';
    else if (runs === 6) trajectoryType = 'six';
    else if (wicket?.type) trajectoryType = 'wicket';
    else if (isWide) trajectoryType = 'wide';

    // Add to ball history (only count real deliveries)
    const ballRecord = {
      over: innings.overs,
      ball: innings.balls + 1,
      runs,
      extras: extras || null,
      wicket: wicket || { type: null, batsman: null, fielder: null },
      batsman: striker,
      bowler,
      commentary,
      isWide,
      isNoBall,
      isBye,
      isLegBye,
      trajectoryType
    };
    innings.ballHistory.push(ballRecord);

    // Update totals
    const totalRunsAdded = runs + (isWide || isNoBall ? 1 : 0) + (isBye || isLegBye ? runs : 0);
    innings.totalRuns += runs + (isWide || isNoBall ? 1 : 0);

    // Update extras
    if (isWide) innings.extras.wides += 1;
    if (isNoBall) innings.extras.noBalls += 1;
    if (isBye) innings.extras.byes += runs;
    if (isLegBye) innings.extras.legByes += runs;
    innings.extras.total = innings.extras.wides + innings.extras.noBalls + innings.extras.byes + innings.extras.legByes;

    // Update batsman stats (only on legal deliveries and not byes/legbyes)
    const isLegalDelivery = !isWide && !isNoBall;
    const strikerId = innings.batsmanStats.findIndex(b => b.name === striker);

    if (strikerId !== -1) {
      if (!isBye && !isLegBye) {
        innings.batsmanStats[strikerId].runs += runs;
        if (runs === 4) innings.batsmanStats[strikerId].fours += 1;
        if (runs === 6) innings.batsmanStats[strikerId].sixes += 1;
      }
      if (isLegalDelivery) {
        innings.batsmanStats[strikerId].balls += 1;
      }
      const b = innings.batsmanStats[strikerId];
      innings.batsmanStats[strikerId].strikeRate = b.balls > 0 ? parseFloat(((b.runs / b.balls) * 100).toFixed(2)) : 0;
    }

    // Update bowler stats
    const bowlerId = innings.bowlerStats.findIndex(b => b.name === bowler);
    if (bowlerId !== -1) {
      innings.bowlerStats[bowlerId].runs += runs + (isWide || isNoBall ? 1 : 0);
      if (isWide) innings.bowlerStats[bowlerId].wides += 1;
      if (isNoBall) innings.bowlerStats[bowlerId].noBalls += 1;
      if (!isWide && !isNoBall) {
        innings.bowlerStats[bowlerId].ballsBowled += 1;
        const bb = innings.bowlerStats[bowlerId].ballsBowled;
        innings.bowlerStats[bowlerId].overs = parseFloat(`${Math.floor(bb / 6)}.${bb % 6}`);
      }
      if (wicket?.type && !['runout'].includes(wicket.type)) {
        innings.bowlerStats[bowlerId].wickets += 1;
      }
      const bows = innings.bowlerStats[bowlerId];
      const completeBalls = Math.floor(bows.overs) * 6 + (bows.overs % 1) * 10;
      innings.bowlerStats[bowlerId].economy = completeBalls > 0 ? parseFloat((bows.runs / (completeBalls / 6)).toFixed(2)) : 0;
    }

    // Update overs/balls
    if (isLegalDelivery) {
      innings.balls += 1;
      if (innings.balls >= 6) {
        innings.overs += 1;
        innings.balls = 0;
        // Swap striker/non-striker at end of over
        const temp = innings.currentStriker;
        innings.currentStriker = innings.currentNonStriker;
        innings.currentNonStriker = temp;
      }
    }

    // Rotate strike on odd runs
    if (!isWide && !wicket?.type) {
      if (runs % 2 !== 0) {
        const temp = innings.currentStriker;
        innings.currentStriker = innings.currentNonStriker;
        innings.currentNonStriker = temp;
      }
    }

    // Update run rate
    innings.runRate = innings.overs > 0
      ? parseFloat((innings.totalRuns / (innings.overs + innings.balls / 6)).toFixed(2))
      : 0;

    // Handle wicket
    if (wicket?.type) {
      innings.wickets += 1;
      // Mark batsman as out
      const outIdx = innings.batsmanStats.findIndex(b => b.name === striker);
      if (outIdx !== -1) {
        innings.batsmanStats[outIdx].status = 'out';
        innings.batsmanStats[outIdx].dismissal = wicket.type;
      }

      if (newBatsman) {
        innings.currentStriker = newBatsman;
        innings.batsmanStats.push({
          name: newBatsman, runs: 0, balls: 0, fours: 0, sixes: 0, strikeRate: 0, status: 'batting'
        });
      }
    }

    // Update bowler for next delivery
    if (newBowler && innings.balls === 0) {
      innings.currentBowler = newBowler;
      if (!innings.bowlerStats.find(b => b.name === newBowler)) {
        innings.bowlerStats.push({ name: newBowler, overs: 0, ballsBowled: 0, runs: 0, wickets: 0, economy: 0 });
      }
    }

    // Update milestone commentary
    if (strikerId !== -1) {
      const bStats = innings.batsmanStats[strikerId];
      if (bStats.runs === 50) {
        const milestone50 = generateCommentary({ milestone: 50, batsman: striker });
        innings.ballHistory[innings.ballHistory.length - 1].commentary += ` | ${milestone50}`;
      }
      if (bStats.runs === 100) {
        const milestone100 = generateCommentary({ milestone: 100, batsman: striker });
        innings.ballHistory[innings.ballHistory.length - 1].commentary += ` | ${milestone100}`;
      }
    }

    // Win probability
    const isInnings2 = match.currentInnings === 2;
    const wp = calculateWinProbability({
      currentScore: innings.totalRuns,
      wickets: innings.wickets,
      oversCompleted: innings.overs + innings.balls / 6,
      totalOvers: match.overs,
      target: isInnings2 ? match.innings1.totalRuns + 1 : null,
      isInnings2
    });

    // Map wp correctly: team1 = batting first
    if (match.currentInnings === 1) {
      match.winProbability.team1 = wp.team1;
      match.winProbability.team2 = wp.team2;
    } else {
      // In innings 2, batting team is team2 (chasing)
      // wp.team2 = chasing team probability
      const battingTeamIsTeam2 = innings.battingTeam === match.team2.name;
      match.winProbability.team1 = battingTeamIsTeam2 ? wp.team1 : wp.team2;
      match.winProbability.team2 = battingTeamIsTeam2 ? wp.team2 : wp.team1;
    }

    // Check innings end conditions
    const oversComplete = innings.overs >= match.overs && innings.balls === 0;
    const allOut = innings.wickets >= 10;
    const targetReached = isInnings2 && innings.totalRuns >= (match.innings1.totalRuns + 1);

    if (oversComplete || allOut || targetReached) {
      innings.isCompleted = true;
      if (isInnings2) {
        match.status = 'completed';
        const result = determineMatchResult({
          innings1: match.innings1,
          innings2: match.innings2,
          team1Name: match.battingFirst,
          team2Name: match.bowlingFirst
        });
        match.result = {
          winner: result.winner,
          margin: result.margin,
          manOfMatch: determineManOfMatch(
            match.innings1.batsmanStats, match.innings1.bowlerStats,
            match.innings2.batsmanStats, match.innings2.bowlerStats
          )
        };
      }
    }

    await match.save();
    res.json({
      match,
      lastBall: ballRecord,
      inningsEnded: innings.isCompleted,
      umpireDecision: wicket?.type ? getUmpireDecision(wicket.type) : null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.endInnings = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });

    if (match.currentInnings === 1) {
      match.innings1.isCompleted = true;
      match.currentInnings = 2;
      match.status = 'innings2';
    } else {
      match.innings2.isCompleted = true;
      match.status = 'completed';
      const result = determineMatchResult({
        innings1: match.innings1,
        innings2: match.innings2,
        team1Name: match.battingFirst,
        team2Name: match.bowlingFirst
      });
      match.result = {
        winner: result.winner,
        margin: result.margin,
        manOfMatch: determineManOfMatch(
          match.innings1.batsmanStats, match.innings1.bowlerStats,
          match.innings2.batsmanStats, match.innings2.bowlerStats
        )
      };
    }

    await match.save();
    res.json(match);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.endMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });

    match.status = 'completed';
    if (!match.result.winner) {
      const result = determineMatchResult({
        innings1: match.innings1,
        innings2: match.innings2,
        team1Name: match.battingFirst,
        team2Name: match.bowlingFirst
      });
      match.result = {
        winner: result.winner,
        margin: result.margin,
        manOfMatch: determineManOfMatch(
          match.innings1.batsmanStats, match.innings1.bowlerStats,
          match.innings2.batsmanStats, match.innings2.bowlerStats
        )
      };
    }

    await match.save();
    res.json(match);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
