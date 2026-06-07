const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
const mongoose = require('mongoose');

const showSchema = new mongoose.Schema({
  movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
  theater: { type: mongoose.Schema.Types.ObjectId, ref: 'Theater', required: true },
  date: { type: String, required: true },    // "2024-12-01"
  time: { type: String, required: true },    // "10:00 AM"
  screen: { type: Number, default: 1 },
  language: { type: String, default: 'English' },
  format: { type: String, enum: ['2D', '3D', 'IMAX', '4DX', 'Dolby'], default: '2D' },
  totalSeats: { type: Number, default: 120 },
  bookedSeats: [String],  // array of seat IDs like ["A1","B3"]
  basePrice: { type: Number, default: 200 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Compound index to avoid duplicate shows
showSchema.index({ movie: 1, theater: 1, date: 1, time: 1, screen: 1 }, { unique: true });

module.exports = mongoose.model('Show', showSchema);
