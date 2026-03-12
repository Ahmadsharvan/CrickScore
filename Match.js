const mongoose = require('mongoose');

const BallSchema = new mongoose.Schema({
  over: Number,
  ball: Number,
  runs: Number,
  extras: { type: String, default: null }, // wide, noball, bye, legbye
  wicket: {
    type: { type: String, default: null }, // bowled, caught, lbw, runout, stumped, hitwicked
    batsman: { type: String, default: null },
    fielder: { type: String, default: null }
  },
  batsman: String,
  bowler: String,
  commentary: String,
  isWide: { type: Boolean, default: false },
  isNoBall: { type: Boolean, default: false },
  isBye: { type: Boolean, default: false },
  isLegBye: { type: Boolean, default: false },
  trajectoryType: { type: String, default: 'normal' } // normal, boundary4, six, wicket, wide
});

const BatsmanStatsSchema = new mongoose.Schema({
  name: String,
  runs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  fours: { type: Number, default: 0 },
  sixes: { type: Number, default: 0 },
  strikeRate: { type: Number, default: 0 },
  status: { type: String, default: 'not out' }, // not out, batting, out
  dismissal: { type: String, default: null }
});

const BowlerStatsSchema = new mongoose.Schema({
  name: String,
  overs: { type: Number, default: 0 },
  ballsBowled: { type: Number, default: 0 },
  runs: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  economy: { type: Number, default: 0 },
  wides: { type: Number, default: 0 },
  noBalls: { type: Number, default: 0 }
});

const InningsSchema = new mongoose.Schema({
  battingTeam: String,
  bowlingTeam: String,
  totalRuns: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  overs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  extras: {
    wides: { type: Number, default: 0 },
    noBalls: { type: Number, default: 0 },
    byes: { type: Number, default: 0 },
    legByes: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  runRate: { type: Number, default: 0 },
  ballHistory: [BallSchema],
  batsmanStats: [BatsmanStatsSchema],
  bowlerStats: [BowlerStatsSchema],
  currentStriker: { type: String, default: null },
  currentNonStriker: { type: String, default: null },
  currentBowler: { type: String, default: null },
  partnerships: [{
    player1: String,
    player2: String,
    runs: Number,
    balls: Number
  }],
  isCompleted: { type: Boolean, default: false }
});

const MatchSchema = new mongoose.Schema({
  matchId: { type: String, unique: true, required: true },
  team1: {
    id: String,
    name: String,
    logo: String,
    players: Array
  },
  team2: {
    id: String,
    name: String,
    logo: String,
    players: Array
  },
  overs: { type: Number, default: 20 },
  toss: {
    winner: String,
    choice: String // bat or bowl
  },
  battingFirst: String,
  bowlingFirst: String,
  innings1: InningsSchema,
  innings2: InningsSchema,
  currentInnings: { type: Number, default: 1 },
  status: {
    type: String,
    enum: ['setup', 'toss', 'innings1', 'innings2', 'completed'],
    default: 'setup'
  },
  result: {
    winner: { type: String, default: null },
    margin: { type: String, default: null },
    manOfMatch: { type: String, default: null }
  },
  winProbability: {
    team1: { type: Number, default: 50 },
    team2: { type: Number, default: 50 }
  }
}, { timestamps: true });

module.exports = mongoose.model('Match', MatchSchema);
