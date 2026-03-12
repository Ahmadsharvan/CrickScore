const mongoose = require('mongoose');

const PlayerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  jerseyNumber: { type: Number, required: true },
  role: {
    type: String,
    enum: ['Batsman', 'Bowler', 'All Rounder', 'Wicket Keeper'],
    required: true
  },
  photo: { type: String, default: null } // base64 data-URL or file path
});

const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  logo: { type: String, default: null },
  players: {
    type: [PlayerSchema],
    validate: {
      validator: v => v.length >= 2 && v.length <= 11,
      message: 'Team must have between 2 and 11 players'
    }
  }
}, { timestamps: true });

module.exports = mongoose.model('Team', TeamSchema);
