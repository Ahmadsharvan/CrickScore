import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { createTeam, fetchTeams, deleteTeam, updateTeam } from '../store/slices/teamSlice';

const ROLES = ['Batsman', 'Bowler', 'All Rounder', 'Wicket Keeper'];
const ROLE_COLORS = {
  'Batsman': 'bg-blue-900 text-blue-300',
  'Bowler': 'bg-red-900 text-red-300',
  'All Rounder': 'bg-green-900 text-green-300',
  'Wicket Keeper': 'bg-yellow-900 text-yellow-300'
};

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 11;

const emptyPlayer = (num) => ({ name: '', jerseyNumber: num, role: 'Batsman', photo: null });

function PlayerRow({ player, index, onChange, onRemove, canRemove }) {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.warn('Image must be under 2 MB'); return; }
    const reader = new FileReader();
    reader.onload = () => onChange(index, 'photo', reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      className="flex items-center gap-2 bg-cricket-dark px-3 py-2 rounded-lg"
    >
      {/* Avatar */}
      <div className="flex-shrink-0 relative group cursor-pointer">
        {player.photo ? (
          <img src={player.photo} alt={player.name || 'player'}
            className="w-9 h-9 rounded-full object-cover border-2 border-cricket-border" />
        ) : (
          <div className="w-9 h-9 rounded-full bg-cricket-card border-2 border-dashed border-cricket-border flex items-center justify-center text-gray-500 text-sm font-bold select-none">
            {player.name ? player.name[0].toUpperCase() : index + 1}
          </div>
        )}
        <div className="absolute inset-0 rounded-full bg-black/65 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
          <button type="button" title="Camera" onClick={() => cameraInputRef.current?.click()} className="text-white text-[11px] hover:text-cricket-accent">📷</button>
          <button type="button" title="Gallery" onClick={() => fileInputRef.current?.click()} className="text-white text-[11px] hover:text-cricket-accent">🖼</button>
        </div>
        <input ref={cameraInputRef} type="file" accept="image/*" capture="user" className="hidden" onChange={handleFile} onClick={e => { e.target.value = ''; }} />
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} onClick={e => { e.target.value = ''; }} />
      </div>

      <span className="text-gray-500 font-bold text-xs w-4 text-center flex-shrink-0">{index + 1}</span>

      <input className="input-field flex-1 min-w-0 text-sm" placeholder="Player Name"
        value={player.name} onChange={e => onChange(index, 'name', e.target.value)} />

      <input className="input-field w-14 flex-shrink-0 text-sm" type="number" placeholder="#"
        min={1} max={99} value={player.jerseyNumber}
        onChange={e => onChange(index, 'jerseyNumber', Number(e.target.value))} />

      <select className="select-field w-36 flex-shrink-0 text-sm" value={player.role}
        onChange={e => onChange(index, 'role', e.target.value)}>
        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
      </select>

      <button type="button" onClick={() => onRemove(index)}
        disabled={!canRemove}
        className={`text-xl font-bold flex-shrink-0 leading-none transition-colors ${canRemove ? 'text-red-500 hover:text-red-400' : 'text-gray-700 cursor-not-allowed'}`}>
        ×
      </button>
    </motion.div>
  );
}

function TeamForm({ initial, onSave, onCancel, loading, isEdit }) {
  const [teamName, setTeamName] = useState(initial?.name || '');
  const [logo, setLogo] = useState(initial?.logo || '');
  const [players, setPlayers] = useState(
    initial?.players?.length
      ? initial.players.map(p => ({ name: p.name, jerseyNumber: p.jerseyNumber, role: p.role, photo: p.photo || null }))
      : [emptyPlayer(1), emptyPlayer(2)]
  );

  const addPlayer = () => {
    if (players.length >= MAX_PLAYERS) return toast.warn(`Max ${MAX_PLAYERS} players per team`);
    setPlayers([...players, emptyPlayer(players.length + 1)]);
  };

  const removePlayer = (idx) => {
    if (players.length <= MIN_PLAYERS) return toast.warn(`Min ${MIN_PLAYERS} players required`);
    setPlayers(players.filter((_, i) => i !== idx));
  };

  const updatePlayer = (idx, field, value) => {
    const updated = [...players];
    updated[idx] = { ...updated[idx], [field]: value };
    setPlayers(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!teamName.trim()) return toast.error('Team name is required');
    if (players.some(p => !p.name.trim())) return toast.error('All player names are required');
    onSave({ name: teamName.trim(), logo, players });
  };

  const roleCount = (role) => players.filter(p => p.role === role).length;

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div>
          <label className="label block mb-2">Team Name *</label>
          <input className="input-field" placeholder="e.g. Mumbai Warriors"
            value={teamName} onChange={e => setTeamName(e.target.value)} required />
        </div>
        <div>
          <label className="label block mb-2">Team Logo (emoji or URL)</label>
          <input className="input-field" placeholder="e.g. 🦁 or image URL"
            value={logo} onChange={e => setLogo(e.target.value)} />
        </div>
      </div>

      {/* Role counts + player count */}
      <div className="flex gap-2 mb-3 flex-wrap items-center">
        {ROLES.map(r => (
          <span key={r} className={`text-xs px-2 py-0.5 rounded ${ROLE_COLORS[r]}`}>
            {r[0]}: {roleCount(r)}
          </span>
        ))}
        <span className={`text-xs px-2 py-0.5 rounded ml-auto font-semibold ${
          players.length < MIN_PLAYERS || players.length > MAX_PLAYERS
            ? 'bg-red-900 text-red-300'
            : 'bg-gray-700 text-gray-300'
        }`}>
          {players.length}/{MAX_PLAYERS} players
        </span>
      </div>

      <p className="text-xs text-gray-500 mb-3 flex items-center gap-1">
        <span>📷</span> Hover the avatar to take a photo or pick from gallery
      </p>

      {/* Column headers */}
      <div className="flex gap-2 mb-1 px-3 text-xs">
        <div className="w-9 flex-shrink-0"></div>
        <div className="w-4 flex-shrink-0"></div>
        <div className="flex-1 label">Name</div>
        <div className="w-14 label flex-shrink-0">Jersey</div>
        <div className="w-36 label flex-shrink-0">Role</div>
        <div className="w-5 flex-shrink-0"></div>
      </div>

      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 mb-4">
        <AnimatePresence>
          {players.map((p, i) => (
            <PlayerRow key={i} player={p} index={i}
              onChange={updatePlayer} onRemove={removePlayer}
              canRemove={players.length > MIN_PLAYERS} />
          ))}
        </AnimatePresence>
      </div>

      <div className="flex gap-3 mt-2">
        <button type="button" onClick={addPlayer}
          disabled={players.length >= MAX_PLAYERS}
          className="btn-secondary flex-1 text-sm disabled:opacity-40 disabled:cursor-not-allowed">
          + Add Player {players.length < MAX_PLAYERS ? `(${MAX_PLAYERS - players.length} left)` : '(max)'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary px-5 text-sm">Cancel</button>
        )}
        <button type="submit" disabled={loading} className="btn-primary px-8 text-sm">
          {loading ? (isEdit ? 'Saving...' : 'Creating...') : (isEdit ? '💾 Save Changes' : '✅ Create Team')}
        </button>
      </div>
    </form>
  );
}

export default function TeamBuilder() {
  const dispatch = useDispatch();
  const { teams, loading } = useSelector(s => s.team);
  const [editingTeam, setEditingTeam] = useState(null); // holds the team being edited

  useEffect(() => { dispatch(fetchTeams()); }, [dispatch]);

  const handleCreate = async (data) => {
    try {
      await dispatch(createTeam(data)).unwrap();
      toast.success(`Team "${data.name}" created!`);
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Failed to create team');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await dispatch(updateTeam({ id: editingTeam._id, ...data })).unwrap();
      toast.success(`Team "${data.name}" updated!`);
      setEditingTeam(null);
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Failed to update team');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete team "${name}"?`)) {
      await dispatch(deleteTeam(id));
      toast.info(`Team "${name}" deleted`);
      if (editingTeam?._id === id) setEditingTeam(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-display text-4xl gradient-text mb-1">TEAM BUILDER</h1>
      <p className="text-gray-400 mb-8">
        Each team: <span className="text-cricket-accent font-semibold">{MIN_PLAYERS}–{MAX_PLAYERS} players</span>
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left — Create / Edit Form */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {editingTeam ? (
              /* ── EDIT PANEL ── */
              <motion.div key="edit" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }} className="card border-cricket-accent">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-display text-2xl text-cricket-accent">EDIT TEAM</h2>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{editingTeam.logo || '🏏'}</span>
                    <span className="text-gray-400 text-sm font-semibold">{editingTeam.name}</span>
                  </div>
                </div>
                <TeamForm
                  key={editingTeam._id}
                  initial={editingTeam}
                  onSave={handleUpdate}
                  onCancel={() => setEditingTeam(null)}
                  loading={loading}
                  isEdit
                />
              </motion.div>
            ) : (
              /* ── CREATE PANEL ── */
              <motion.div key="create" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }} className="card">
                <h2 className="font-display text-2xl mb-5 text-cricket-accent">CREATE NEW TEAM</h2>
                <TeamForm onSave={handleCreate} loading={loading} isEdit={false} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right — Teams list */}
        <div>
          <h2 className="font-display text-2xl mb-4">TEAMS ({teams.length})</h2>
          <div className="space-y-3 max-h-[640px] overflow-y-auto">
            {teams.length === 0 && (
              <div className="card text-center text-gray-500 py-8">No teams yet.</div>
            )}
            {teams.map(team => (
              <motion.div key={team._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className={`card transition-all ${editingTeam?._id === team._id ? 'border-cricket-accent' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{team.logo || '🏏'}</span>
                    <span className="font-bold">{team.name}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingTeam(editingTeam?._id === team._id ? null : team)}
                      className={`text-sm font-semibold transition-colors ${
                        editingTeam?._id === team._id
                          ? 'text-gray-400 hover:text-gray-300'
                          : 'text-cricket-accent hover:text-orange-400'
                      }`}>
                      {editingTeam?._id === team._id ? 'Cancel' : '✏️ Edit'}
                    </button>
                    <button onClick={() => handleDelete(team._id, team.name)}
                      className="text-red-500 hover:text-red-400 text-sm">
                      🗑 Delete
                    </button>
                  </div>
                </div>

                <div className="flex gap-1 flex-wrap mb-2">
                  {ROLES.map(r => {
                    const count = team.players.filter(p => p.role === r).length;
                    return count > 0 ? (
                      <span key={r} className={`text-xs px-1.5 py-0.5 rounded ${ROLE_COLORS[r]}`}>
                        {r[0]}: {count}
                      </span>
                    ) : null;
                  })}
                  <span className="text-xs px-1.5 py-0.5 rounded bg-gray-700 text-gray-400 ml-auto">
                    {team.players.length} players
                  </span>
                </div>

                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {team.players.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      {p.photo ? (
                        <img src={p.photo} alt={p.name}
                          className="w-5 h-5 rounded-full object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-cricket-border flex items-center justify-center text-[10px] text-gray-400 flex-shrink-0 font-bold">
                          {p.name?.[0]?.toUpperCase() || '?'}
                        </div>
                      )}
                      <span className="text-gray-500 w-5 text-right text-xs">{p.jerseyNumber}</span>
                      <span className="flex-1 truncate">{p.name}</span>
                      <span className={`text-xs px-1 rounded ${ROLE_COLORS[p.role]}`}>{p.role[0]}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
