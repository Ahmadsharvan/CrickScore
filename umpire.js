// Rule-based AI Umpire Decision Engine

function decideLBW({ ballLine, ballHeight, pitchLine, strikerHandedness = 'right' }) {
  // Simulate LBW analysis
  // ballLine: 'outside off', 'on stumps', 'outside leg'
  // ballHeight: 'below stump height', 'above stump height'
  // pitchLine: 'outside off', 'inline', 'outside leg'

  const reasons = [];
  let decision = 'OUT';

  if (ballLine === 'outside leg') {
    decision = 'NOT OUT';
    reasons.push('Ball pitched outside leg stump — not given LBW');
  } else if (ballHeight === 'above stump height') {
    decision = 'NOT OUT';
    reasons.push('Umpire rules ball would have gone over the stumps');
  } else if (pitchLine === 'outside off' && Math.random() > 0.4) {
    decision = 'NOT OUT';
    reasons.push('Ball pitched outside off stump — umpire not convinced');
  } else {
    reasons.push('Ball was in line with stumps');
    reasons.push('Ball would have hit the stumps');
    decision = 'OUT';
  }

  return { decision, reasons, confidence: Math.floor(Math.random() * 20) + 75 };
}

function decideRunOut({ time, distance }) {
  // time: ms difference, distance: cm short
  const margin = Math.floor(Math.random() * 8) - 3; // -3 to +4 cm margin
  const decision = distance + margin > 0 ? 'OUT' : 'NOT OUT';
  return {
    decision,
    margin: Math.abs(margin),
    reasons: [
      decision === 'OUT'
        ? `Bat short of crease by ${Math.abs(distance + margin).toFixed(1)} cm`
        : `Bat behind crease — narrowly safe!`
    ],
    confidence: 90 + Math.floor(Math.random() * 10)
  };
}

function decideStumping({ glovePosition }) {
  const decision = Math.random() > 0.3 ? 'OUT' : 'NOT OUT';
  return {
    decision,
    reasons: [
      decision === 'OUT'
        ? 'Batsman out of crease — stumped!'
        : 'Foot behind line — NOT OUT'
    ],
    confidence: 85 + Math.floor(Math.random() * 15)
  };
}

function getUmpireDecision(wicketType, params = {}) {
  switch (wicketType) {
    case 'lbw':
      return decideLBW({
        ballLine: ['outside off', 'on stumps', 'outside leg'][Math.floor(Math.random() * 3)],
        ballHeight: ['below stump height', 'above stump height'][Math.floor(Math.random() * 2)],
        pitchLine: ['outside off', 'inline', 'outside leg'][Math.floor(Math.random() * 3)],
        ...params
      });
    case 'runout':
      return decideRunOut({ time: Math.random() * 200, distance: Math.random() * 10 - 5, ...params });
    case 'stumped':
      return decideStumping(params);
    default:
      return { decision: 'OUT', reasons: ['Clearly dismissed'], confidence: 100 };
  }
}

module.exports = { getUmpireDecision };
