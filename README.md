# AI Cricket Match Engine
### Professional Cricket Scoring · AI Commentary · Real-time Analytics

A full-stack web app that replicates a professional cricket broadcast UI with AI-powered commentary, umpire decisions, 3D visualizations, and win probability modelling.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | TailwindCSS |
| Animations | Framer Motion |
| 3D Graphics | Three.js / React Three Fiber |
| Charts | Recharts |
| State | Redux Toolkit |
| Backend | Node.js + Express |
| Database | MongoDB |
| Speech | Web Speech API |

---

## Prerequisites

Install these before running the project:

1. **Node.js** (v18+) — https://nodejs.org
2. **MongoDB** (v6+) — https://www.mongodb.com/try/download/community
   - OR use MongoDB Atlas (cloud): update `MONGO_URI` in `backend/.env`

---

## Local Setup

### Step 1 — Clone or open the project
```
cd SCOREHERO
```

### Step 2 — Install Backend Dependencies
```bash
cd backend
npm install
cd ..
```

### Step 3 — Install Frontend Dependencies
```bash
cd frontend
npm install
cd ..
```

### Step 4 — Start MongoDB
Make sure MongoDB is running locally:
```bash
# Windows
net start MongoDB

# macOS/Linux
mongod --dbpath /data/db
```

### Step 5 — Configure Backend (optional)
Edit `backend/.env`:
```
MONGO_URI=mongodb://127.0.0.1:27017/ai_cricket
PORT=5000
```

### Step 6 — Start the Backend
```bash
cd backend
npm run dev
```
Backend runs at: http://localhost:5000

### Step 7 — Start the Frontend (new terminal)
```bash
cd frontend
npm run dev
```
Frontend runs at: http://localhost:3000

---

## Application Flow

```
1. HOME DASHBOARD
   └── View live and recent matches

2. TEAM BUILDER  (/teams)
   └── Create two teams with 11–15 players
   └── Assign names, jersey numbers, roles

3. CREATE MATCH  (/create-match)
   └── Select Team 1 & Team 2
   └── Choose match format (T5/T10/T20/ODI)

4. 3D COIN TOSS  (/toss/:id)
   └── Choose calling team and call (Heads/Tails)
   └── Watch 3D coin animation
   └── Toss winner selects bat or bowl
   └── Select opening batsmen and bowler

5. LIVE MATCH    (/live/:id)
   └── Score ball-by-ball
   └── View AI commentary
   └── Track win probability
   └── See ball trajectory in 3D
   └── AI Umpire decisions on wickets

6. MATCH SUMMARY (/summary/:id)
   └── Full scorecard, stats, analytics

7. ARCHIVE       (/archive)
   └── All completed and live matches
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Server health check |
| GET | /api/teams | List all teams |
| POST | /api/teams | Create a team |
| GET | /api/teams/:id | Get team details |
| PUT | /api/teams/:id | Update a team |
| DELETE | /api/teams/:id | Delete a team |
| GET | /api/matches | List all matches |
| POST | /api/matches | Create a match |
| GET | /api/matches/:id | Get match details |
| POST | /api/matches/:id/toss | Record toss result |
| POST | /api/matches/:id/init-innings | Set opening players |
| POST | /api/matches/:id/ball | Record a ball |
| POST | /api/matches/:id/end-innings | End current innings |
| POST | /api/matches/:id/end-match | Finalise match |

---

## Features

### Scoring Console
- Runs: 0, 1, 2, 3, 4, 6
- Extras: Wide, No Ball, Bye, Leg Bye
- Wickets: Bowled, Caught, LBW, Run Out, Stumped, Hit Wicket
- Fielder selection for Caught and Run Out dismissals

### AI Commentary Engine
- Rule-based template system with 100+ phrases
- Contextual commentary per event type
- Milestone announcements (50, 100)
- Web Speech API text-to-speech toggle

### AI Umpire
- Decision simulation for LBW, Run Out, Stumping
- "Decision Pending" animation
- Confidence percentage display
- Reasoning breakdown

### 3D Visualizations
- Three.js + React Three Fiber
- Coin toss: realistic spinning animation
- Ball trajectory: 3D field with animated ball paths
  - SIX: high arc over boundary
  - FOUR: ground-level boundary
  - WICKET: direct hit trajectory
  - WIDE: off-line delivery

### Win Probability Model
- Innings 1: projection from run rate + wickets
- Innings 2: required run rate analysis
- Real-time area chart updating per ball
- Runs per over bar chart

### Statistics Engine
- Batsman: Runs, Balls, 4s, 6s, Strike Rate
- Bowler: Overs, Runs, Wickets, Economy
- Extras breakdown
- Over-by-over history with color-coded balls

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| MongoDB not connecting | Make sure MongoDB service is running |
| Frontend proxy error | Ensure backend is running on port 5000 |
| 3D not rendering | Update GPU drivers or use Chrome/Edge |
| Speech not working | Browser must support Web Speech API (Chrome/Edge) |
| Port conflict | Change PORT in `backend/.env` and `frontend/vite.config.js` |

---

## Project Structure

```
SCOREHERO/
├── backend/
│   ├── server.js              # Express server
│   ├── .env                   # Environment variables
│   ├── models/
│   │   ├── Team.js            # Team schema
│   │   └── Match.js           # Match schema (innings, balls, stats)
│   ├── routes/
│   │   ├── teams.js
│   │   └── matches.js
│   ├── controllers/
│   │   ├── teamController.js
│   │   └── matchController.js # Core ball-by-ball engine
│   └── utils/
│       ├── commentary.js      # AI commentary templates
│       ├── umpire.js          # AI umpire logic
│       └── winProbability.js  # Win probability model
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── index.css            # Global styles + Tailwind
        ├── store/
        │   ├── store.js
        │   └── slices/
        │       ├── matchSlice.js
        │       ├── teamSlice.js
        │       └── uiSlice.js
        ├── pages/
        │   ├── Home.jsx
        │   ├── TeamBuilder.jsx
        │   ├── CreateMatch.jsx
        │   ├── TossSystem.jsx   # 3D coin toss
        │   ├── LiveMatch.jsx    # Main scoring console
        │   ├── MatchSummary.jsx
        │   └── Archive.jsx
        └── components/
            ├── Navbar.jsx
            ├── Scoreboard.jsx
            ├── CommentaryFeed.jsx
            ├── PlayerStats.jsx
            ├── WinProbability.jsx
            ├── BallTrajectory.jsx  # 3D visualization
            ├── AiUmpire.jsx
            ├── OverHistory.jsx
            └── Confetti.jsx
```
