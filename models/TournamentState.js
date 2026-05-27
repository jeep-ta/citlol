const mongoose = require('mongoose');

const tournamentStateSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'main' },
  teams: { type: [mongoose.Schema.Types.Mixed], default: [] },
  matches: { type: [mongoose.Schema.Types.Mixed], default: [] },
  settings: { type: mongoose.Schema.Types.Mixed, default: {} }
}, {
  timestamps: true
});

module.exports = mongoose.model('TournamentState', tournamentStateSchema);
