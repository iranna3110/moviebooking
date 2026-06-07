const express = require('express');
const Theater = require('../models/Theater');
const Show = require('../models/Show');
const Booking = require('../models/Booking');
const adminAuth = require('../middleware/admin');
const router = express.Router();

// ── Seed ──────────────────────────────────────────────────────────
const seedTheaters = async () => {
  const count = await Theater.countDocuments();
  if (count > 0) return;

  const theaters = [
    {
      name: 'PVR IMAX Nexus',
      location: 'Koramangala',
      city: 'Bengaluru',
      address: '3rd Floor, Nexus Mall, Koramangala, Bengaluru - 560034',
      screens: 6,
      totalSeats: 180,
      rows: 10,
      seatsPerRow: 18,
      seatCategories: [
        { name: 'Recliner', rows: ['A', 'B'], price: 650, color: '#e8b86d' },
        { name: 'Gold',     rows: ['C', 'D', 'E'], price: 400, color: '#60a5fa' },
        { name: 'Silver',   rows: ['F', 'G', 'H', 'I', 'J'], price: 250, color: '#a3a3a3' },
      ],
      amenities: ['IMAX', 'Dolby Atmos', '4K Laser', 'Recliner Seats', 'Premium F&B'],
    },
    {
      name: 'INOX Garuda Mall',
      location: 'MG Road',
      city: 'Bengaluru',
      address: 'Garuda Mall, Magrath Road, MG Road, Bengaluru - 560001',
      screens: 4,
      totalSeats: 140,
      rows: 8,
      seatsPerRow: 15,
      seatCategories: [
        { name: 'Platinum', rows: ['A', 'B'], price: 500, color: '#e8b86d' },
        { name: 'Gold',     rows: ['C', 'D', 'E'], price: 320, color: '#60a5fa' },
        { name: 'Silver',   rows: ['F', 'G', 'H'], price: 200, color: '#a3a3a3' },
      ],
      amenities: ['Dolby Digital', '3D', 'Rooftop View', 'Gourmet Cafe'],
    },
    {
      name: 'Cinepolis Forum',
      location: 'Whitefield',
      city: 'Bengaluru',
      address: 'Forum Shantiniketan Mall, Whitefield Main Road, Bengaluru - 560048',
      screens: 8,
      totalSeats: 160,
      rows: 9,
      seatsPerRow: 16,
      seatCategories: [
        { name: 'VIP',    rows: ['A'], price: 700, color: '#e8b86d' },
        { name: 'Gold',   rows: ['B', 'C', 'D'], price: 350, color: '#60a5fa' },
        { name: 'Silver', rows: ['E', 'F', 'G', 'H', 'I'], price: 220, color: '#a3a3a3' },
      ],
      amenities: ['4DX', 'ScreenX', 'Dolby Atmos', 'Luxury Seating', 'Bar & Lounge'],
    },
    {
      name: 'PVR Orion Mall',
      location: 'Rajajinagar',
      city: 'Bengaluru',
      address: 'Orion Mall, Dr Rajkumar Road, Rajajinagar, Bengaluru - 560010',
      screens: 5,
      totalSeats: 150,
      rows: 9,
      seatsPerRow: 15,
      seatCategories: [
        { name: 'Gold',   rows: ['A', 'B', 'C'], price: 380, color: '#60a5fa' },
        { name: 'Silver', rows: ['D', 'E', 'F', 'G', 'H', 'I'], price: 230, color: '#a3a3a3' },
      ],
      amenities: ['Dolby Atmos', '3D', 'Cafe Coffee Day', 'Kids Zone'],
    },
    {
      name: 'SPI Palazzo',
      location: 'Cunningham Road',
      city: 'Bengaluru',
      address: 'The Palladium, Cunningham Road, Bengaluru - 560052',
      screens: 3,
      totalSeats: 120,
      rows: 8,
      seatsPerRow: 15,
      seatCategories: [
        { name: 'Luxe',   rows: ['A', 'B'], price: 600, color: '#e8b86d' },
        { name: 'Silver', rows: ['C', 'D', 'E', 'F', 'G', 'H'], price: 280, color: '#a3a3a3' },
      ],
      amenities: ['4K Laser', 'D-Box Motion Seats', 'Fine Dining', 'Valet Parking'],
    },
  ];

  await Theater.insertMany(theaters);
  console.log('Theaters seeded!');
};

seedTheaters().catch(console.error);

// ── Public Routes ──────────────────────────────────────────────────

// GET all theaters
router.get('/', async (req, res) => {
  try {
    const { city } = req.query;
    const query = { isActive: true };
    if (city) query.city = { $regex: city, $options: 'i' };
    const theaters = await Theater.find(query);
    res.json(theaters);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single theater
router.get('/:id', async (req, res) => {
  try {
    const theater = await Theater.findById(req.params.id);
    if (!theater) return res.status(404).json({ message: 'Theater not found' });
    res.json(theater);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Admin Routes ───────────────────────────────────────────────────

// POST create theater
router.post('/', adminAuth, async (req, res) => {
  try {
    const theater = await Theater.create(req.body);
    res.status(201).json(theater);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update theater
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const theater = await Theater.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!theater) return res.status(404).json({ message: 'Theater not found' });
    res.json(theater);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE theater
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await Theater.findByIdAndDelete(req.params.id);
    await Show.deleteMany({ theater: req.params.id });
    res.json({ message: 'Theater deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
