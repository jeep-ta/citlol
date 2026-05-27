const mongoose = require('mongoose');

const adminLogSchema = new mongoose.Schema({
  username: { type: String, required: true },
  action: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AdminLog', adminLogSchema);
