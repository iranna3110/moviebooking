const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema({
  date: String,
  times: [String],
});

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  genre: [String],
  duration: Number, // minutes
  rating: { type: Number, default: 0 },
  description: String,
  poster: String,
  language: { type: String, default: 'English' },
  releaseDate: String,
  cast: [String],
  showtimes: [showtimeSchema],
  totalSeats: { type: Number, default: 120 },
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);
