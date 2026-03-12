import { Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import TeamBuilder from './pages/TeamBuilder';
import CreateMatch from './pages/CreateMatch';
import TossSystem from './pages/TossSystem';
import LiveMatch from './pages/LiveMatch';
import MatchSummary from './pages/MatchSummary';
import Archive from './pages/Archive';

function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/teams" element={<TeamBuilder />} />
          <Route path="/create-match" element={<CreateMatch />} />
          <Route path="/toss/:matchId" element={<TossSystem />} />
          <Route path="/live/:matchId" element={<LiveMatch />} />
          <Route path="/summary/:matchId" element={<MatchSummary />} />
          <Route path="/archive" element={<Archive />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}

export default App;
