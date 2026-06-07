const express = require('express');
const Show = require('../models/Show');
const Movie = require('../models/Movie');
const Theater = require('../models/Theater');
const adminAuth = require('../middleware/admin');
const router = express.Router();

// ── Helpers ───────────────────────────────────────────────────────
const getFutureDates = (days = 7) => {
  const today = new Date();
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d.toISOString().split('T')[0];
  });
};

// ── Seed ──────────────────────────────────────────────────────────
const seedShows = async () => {
  const count = await Show.countDocuments();
  if (count > 0) {
    // Fix existing shows that may have isActive=undefined or past dates
    const today = new Date().toISOString().split('T')[0];
    await Show.updateMany(
      { isActive: { $exists: false } },
      { $set: { isActive: true } }
    );
    // Re-date any shows that are all in the past (stale seed)
    const futureCount = await Show.countDocuments({ date: { $gte: today } });
    if (futureCount === 0) {
      console.log('All shows have past dates — re-seeding with fresh dates...');
      await Show.deleteMany({});
      await createSeedShows();
    }
    return;
  }
  await createSeedShows();
};

const createSeedShows = async () => {
  const movies = await Movie.find().limit(6);
  const theaters = await Theater.find();
  if (!movies.length || !theaters.length) {
    console.log('No movies or theaters yet — shows will seed on next startup');
    return;
  }

  const dates = getFutureDates(7);
  const timeSlots = [
    { time: '10:00 AM', format: '2D' },
    { time: '1:30 PM',  format: '3D' },
    { time: '5:00 PM',  format: '2D' },
    { time: '9:00 PM',  format: 'IMAX' },
  ];

  const shows = [];
  for (const date of dates) {
    for (const movie of movies) {
      const theaterSubset = theaters.slice(0, 3);
      for (const theater of theaterSubset) {
        for (let i = 0; i < timeSlots.length; i++) {
          const ts = timeSlots[i];
          shows.push({
            movie: movie._id,
            theater: theater._id,
            date,
            time: ts.time,
            screen: (i % theater.screens) + 1,
            language: movie.language || 'English',
            format: ts.format,
            totalSeats: theater.totalSeats || 120,
            bookedSeats: [],
            basePrice: theater.seatCategories?.[1]?.price || 250,
            isActive: true,
          });
        }
      }
    }
  }

  try {
    await Show.insertMany(shows, { ordered: false });
    console.log(`${shows.length} shows seeded!`);
  } catch (e) {
    console.log('Shows seeded (some duplicates skipped)');
  }
};

// Seed after a short delay to let movies/theaters seed first
setTimeout(() => seedShows().catch(console.error), 3500);

// ── PUBLIC: GET shows for a movie, grouped by theater ─────────────
// IMPORTANT: this must be defined BEFORE the /:id route
router.get('/movie/:movieId', async (req, res) => {
  try {
    const { date } = req.query;
    const today = new Date().toISOString().split('T')[0];

    const query = {
      movie: req.params.movieId,
      isActive: { $ne: false },   // include both true and undefined (legacy)
    };

    if (date) {
      query.date = date;
    } else {
      query.date = { $gte: today };
    }

    const shows = await Show.find(query)
      .populate('theater', 'name location city seatCategories amenities rows seatsPerRow screens')
      .sort({ date: 1, time: 1 });

    // Group by theater
    const grouped = {};
    for (const show of shows) {
      if (!show.theater) continue; // skip orphaned shows
      const tid = show.theater._id.toString();
      if (!grouped[tid]) grouped[tid] = { theater: show.theater, shows: [] };
      grouped[tid].shows.push(show);
    }

    res.json(Object.values(grouped));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PUBLIC: GET single show with full seat + theater info ─────────
router.get('/:id', async (req, res) => {
  try {
    const show = await Show.findById(req.params.id)
      .populate('movie', 'title poster duration rating genre language')
      .populate('theater', 'name location city address seatCategories rows seatsPerRow amenities screens');
    if (!show) return res.status(404).json({ message: 'Show not found' });
    res.json(show);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── ADMIN: GET all shows with filters ────────────────────────────
router.get('/', adminAuth, async (req, res) => {
  try {
    const { movieId, theaterId, date } = req.query;
    const query = {};
    if (movieId) query.movie = movieId;
    if (theaterId) query.theater = theaterId;
    if (date) query.date = date;

    const shows = await Show.find(query)
      .populate('movie', 'title poster')
      .populate('theater', 'name location city')
      .sort({ date: 1, time: 1 })
      .limit(300);
    res.json(shows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── ADMIN: POST create show ───────────────────────────────────────
router.post('/', adminAuth, async (req, res) => {
  try {
    const { movie, theater, date, time, screen, language, format, basePrice } = req.body;
    const theaterDoc = await Theater.findById(theater);
    if (!theaterDoc) return res.status(404).json({ message: 'Theater not found' });

    const show = await Show.create({
      movie, theater, date, time,
      screen: screen || 1,
      language: language || 'English',
      format: format || '2D',
      totalSeats: theaterDoc.totalSeats,
      basePrice: basePrice || 250,
      isActive: true,
    });
    await show.populate('movie', 'title poster');
    await show.populate('theater', 'name location');
    res.status(201).json(show);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Show already exists for this slot' });
    res.status(500).json({ message: err.message });
  }
});

// ── ADMIN: PUT update show ────────────────────────────────────────
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const show = await Show.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('movie', 'title poster')
      .populate('theater', 'name location');
    if (!show) return res.status(404).json({ message: 'Show not found' });
    res.json(show);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── ADMIN: DELETE show ────────────────────────────────────────────
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    await Show.findByIdAndDelete(req.params.id);
    res.json({ message: 'Show deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── ADMIN: Force re-seed shows (wipes old ones) ───────────────────
router.post('/admin/reseed', adminAuth, async (req, res) => {
  try {
    await Show.deleteMany({});
    await createSeedShows();
    const count = await Show.countDocuments();
    res.json({ message: `Re-seeded successfully. ${count} shows created.` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
