// Rule-based AI Commentary Engine
const templates = {
  dot: [
    "Good line and length. {batsman} defends solidly.",
    "Well bowled by {bowler}! Dead bat from {batsman}.",
    "Tight bowling — dot ball. The pressure builds.",
    "{batsman} watches the ball onto the bat and plays it back carefully.",
    "No run. {bowler} is keeping an excellent line."
  ],
  1: [
    "{batsman} nudges it into the gap and sets off for a single.",
    "Quick running between the wickets — {batsman} and partner take one.",
    "Worked away to the leg side for a single.",
    "A deft touch from {batsman} for one run.",
    "Pushed through mid-off — easy single for {batsman}."
  ],
  2: [
    "{batsman} drives firmly and they come back for two!",
    "Good running — two runs to the batting side.",
    "Punched down the ground, well-fielded, but gets two.",
    "A couple of runs as the fielder has to chase that down.",
    "{batsman} finds the gap at cover and sprints back for two!"
  ],
  3: [
    "THREE RUNS! Excellent running between the wickets!",
    "Driven hard — they're going for three! Great call!",
    "A misfield in the outfield and {batsman} takes full advantage — three runs!",
    "Pushed wide of mid-on — they run hard and take THREE!"
  ],
  4: [
    "FOUR! Beautifully timed through the covers by {batsman}!",
    "BOUNDARY! {batsman} slaps that through point — four runs!",
    "FOUR! Driven magnificent by {batsman} — the timing was exquisite!",
    "FOUR RUNS! Whipped off the pads by {batsman} — superb shot!",
    "CRACKING FOUR! {batsman} cuts it hard and it races to the rope!",
    "FOUR! Elegant stroke from {batsman} through extra cover!",
    "The ball runs all the way to the boundary — FOUR!"
  ],
  6: [
    "SIX! That's MASSIVE! {batsman} sends it sailing into the stands!",
    "SIX! Cleared the ropes with ease — what a shot by {batsman}!",
    "MAXIMUM! {batsman} gets under it and launches it into the crowd!",
    "SIX RUNS! {batsman} has absolutely murdered that delivery!",
    "HUGE SIX! The crowd goes wild as {batsman} deposits that into the stands!",
    "WHAT A HIT! {batsman} absolutely smashes it over long-on for SIX!",
    "INTO THE STANDS! {batsman} gets a full-blooded swing and it's gone for SIX!"
  ],
  wide: [
    "WIDE! {bowler} leaks a wide — that's too far down the leg side.",
    "Wide ball. {bowler} hasn't hit the right areas there.",
    "That's called wide — down the leg side. Extra run to the batting team.",
    "WIDE! {bowler} strays outside the tramlines."
  ],
  noball: [
    "NO BALL! {bowler} has overstepped — a free hit coming up!",
    "FRONT FOOT NO BALL! Extra run and a free hit for the batsman!",
    "NO BALL! The umpire's arm is out — {bowler} has transgressed the crease.",
    "Overstepped! No-ball and a free hit — great news for the batting side!"
  ],
  bye: [
    "BYE! The ball scoots through and they run a bye.",
    "It gets past the wicket-keeper — byes are taken!",
    "BYES! The wicket-keeper misjudges that and the batsmen scamper through."
  ],
  legbye: [
    "LEG BYE! Hits the pad and they scurry through for a leg bye.",
    "Off the thigh pad and away — leg bye taken!",
    "Raps the pad and rolls away for a leg bye."
  ],
  bowled: [
    "BOWLED! Clean bowled! The stumps are shattered! {batsman} has to go!",
    "OUT! BOWLED! {bowler} finds the gap between bat and pad — the off stump is knocked back!",
    "TIMBER! {batsman} is cleaned up and the stumps are flying! What a ball from {bowler}!",
    "BOWLED! The ball swings late and removes the middle stump — brilliant delivery!"
  ],
  caught: [
    "CAUGHT! A brilliant catch taken! {batsman} has to walk back to the pavilion!",
    "OUT! CAUGHT! {fielder} takes a stunning catch — {batsman} is on his way!",
    "CAUGHT! {batsman} gets a leading edge and it goes straight to {fielder}!",
    "UP IN THE AIR... AND CAUGHT! Superb work from {fielder} — {batsman} is out!"
  ],
  lbw: [
    "OUT LBW! Plumb in front! The umpire raises the finger — {batsman} has to go!",
    "LBW! Trapped right in front of the stumps — {batsman} is out!",
    "GIVEN OUT! LBW! {batsman} couldn't get his bat down in time — that was hitting the stumps!",
    "LBW! The ball hit {batsman} high on the pad — no hesitation from the umpire!"
  ],
  runout: [
    "RUN OUT! Direct hit! Brilliant fielding from {fielder} — {batsman} is short of his crease!",
    "OUT! RUN OUT! {batsman} didn't ground the bat in time — brilliant throw from {fielder}!",
    "RUN OUT! What a throw! {fielder} hits direct and {batsman} is stranded — OUT!",
    "Oh that's tight! But the third umpire says OUT — {batsman} is run out!"
  ],
  stumped: [
    "STUMPED! Quick as lightning — the wicket-keeper whips off the bails — {batsman} is gone!",
    "OUT! STUMPED! {batsman} went for the big shot, missed, and the keeper does the rest!",
    "STUMPED brilliantly! {batsman} was miles out of his crease — gone!"
  ],
  hitwicked: [
    "HIT WICKET! Oh no! {batsman} has knocked his own stumps down — what a strange dismissal!",
    "OUT HIT WICKET! {batsman} loses balance and disturbs the stumps — extraordinary!"
  ],
  milestone_50: [
    "FIFTY! Magnificent half-century from {batsman}! The crowd is on its feet!",
    "{batsman} reaches fifty with a superb innings! 50 up in style!",
    "WHAT A KNOCK! {batsman} brings up a brilliant fifty!"
  ],
  milestone_100: [
    "CENTURY! UNBELIEVABLE! {batsman} raises the bat for a glorious hundred!",
    "ONE HUNDRED! The crowd goes absolutely berserk as {batsman} completes a sensational century!",
    "MAGNIFICENT! {batsman} has scored a HUNDRED! An innings of pure class!"
  ]
};

function getRandomTemplate(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateCommentary({ runs, extras, wicket, batsman, bowler, fielder, milestone }) {
  let template;

  if (milestone === 50) return getRandomTemplate(templates.milestone_50).replace(/{batsman}/g, batsman);
  if (milestone === 100) return getRandomTemplate(templates.milestone_100).replace(/{batsman}/g, batsman);

  if (wicket && wicket.type) {
    template = getRandomTemplate(templates[wicket.type] || templates.bowled);
  } else if (extras === 'wide') {
    template = getRandomTemplate(templates.wide);
  } else if (extras === 'noball') {
    template = getRandomTemplate(templates.noball);
  } else if (extras === 'bye') {
    template = getRandomTemplate(templates.bye);
  } else if (extras === 'legbye') {
    template = getRandomTemplate(templates.legbye);
  } else {
    template = getRandomTemplate(templates[runs] || templates.dot);
  }

  return template
    .replace(/{batsman}/g, batsman || 'the batsman')
    .replace(/{bowler}/g, bowler || 'the bowler')
    .replace(/{fielder}/g, fielder || wicket?.fielder || 'the fielder');
}

module.exports = { generateCommentary };
