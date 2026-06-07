const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
const mongoose = require('mongoose');

const seatCategorySchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g. "Gold", "Silver", "Platinum"
  rows: [String],                          // e.g. ["A","B","C"]
  price: { type: Number, required: true },
  color: { type: String, default: '#e8b86d' },
});

const theaterSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  location: { type: String, required: true },
  city: { type: String, required: true },
  address: { type: String },
  screens: { type: Number, default: 1 },
  totalSeats: { type: Number, default: 120 },
  rows: { type: Number, default: 8 },        // number of seat rows
  seatsPerRow: { type: Number, default: 15 }, // seats per row
  seatCategories: [seatCategorySchema],
  amenities: [String],  // e.g. ["Dolby Atmos", "4K", "Recliner"]
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Theater', theaterSchema);
