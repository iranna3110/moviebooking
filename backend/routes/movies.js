const express = require('express');
const Theater = require('../models/Theater');
const Show = require('../models/Show');
const Movie = require('../models/Movie');
const Booking = require('../models/Booking');
const adminAuth = require('../middleware/admin');
const router = express.Router();

// Seed movies if none exist
const seedMovies = async () => {
  const count = await Movie.countDocuments();
  if (count > 0) return;

  const today = new Date();
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  const movies = [
    {
      title: 'Dune: Part Three', genre: ['Sci-Fi', 'Adventure'], duration: 166, rating: 8.9,
      description: 'Paul Atreides continues his messianic journey across the desert planet Arrakis.',
      poster: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&h=600&fit=crop',
      language: 'English', releaseDate: dates[0], cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson'],
      showtimes: dates.map(d => ({ date: d, times: ['10:00 AM', '1:30 PM', '5:00 PM', '9:00 PM'] })), totalSeats: 120,
    },
    {
      title: 'The Last Horizon', genre: ['Thriller', 'Drama'], duration: 142, rating: 8.2,
      description: 'A deep-space mission goes wrong when the crew discovers an alien signal.',
      poster: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=600&fit=crop',
      language: 'English', releaseDate: dates[0], cast: ['Cillian Murphy', 'Florence Pugh', 'Oscar Isaac'],
      showtimes: dates.map(d => ({ date: d, times: ['11:00 AM', '3:00 PM', '7:30 PM'] })), totalSeats: 100,
    },
    {
      title: 'Neon Tokyo', genre: ['Action', 'Cyberpunk'], duration: 128, rating: 7.8,
      description: 'A rogue hacker unravels a corporate conspiracy in a hyper-connected megacity.',
      poster: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=600&fit=crop',
      language: 'English', releaseDate: dates[1], cast: ['Simu Liu', 'Karen Fukuhara', 'John Cho'],
      showtimes: dates.slice(1).map(d => ({ date: d, times: ['12:00 PM', '4:00 PM', '8:00 PM', '11:00 PM'] })), totalSeats: 110,
    },
    {
      title: 'Monsoon Wedding 2', genre: ['Drama', 'Romance'], duration: 138, rating: 8.0,
      description: 'The Verma family reunites for another grand celebration, navigating modern love and secrets.',
      poster: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=600&fit=crop',
      language: 'Hindi', releaseDate: dates[0], cast: ['Naseeruddin Shah', 'Konkona Sen Sharma'],
      showtimes: dates.map(d => ({ date: d, times: ['10:30 AM', '2:00 PM', '6:30 PM'] })), totalSeats: 130,
    },
    {
      title: 'Iron Veil', genre: ['Action', 'Superhero'], duration: 152, rating: 7.5,
      description: 'A forgotten Cold War weapon is reactivated, threatening civilization.',
      poster: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400&h=600&fit=crop',
      language: 'English', releaseDate: dates[2], cast: ['Idris Elba', 'Anya Taylor-Joy', 'Michael B. Jordan'],
      showtimes: dates.slice(2).map(d => ({ date: d, times: ['11:30 AM', '3:30 PM', '7:00 PM', '10:30 PM'] })), totalSeats: 115,
    },
    {
      title: 'Whispers in the Jungle', genre: ['Mystery', 'Thriller'], duration: 118, rating: 7.9,
      description: 'A wildlife photographer stumbles onto a decades-old mystery someone wants buried.',
      poster: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&h=600&fit=crop',
      language: 'English', releaseDate: dates[1], cast: ['Dev Patel', 'Priyanka Chopra', 'Ben Kingsley'],
      showtimes: dates.slice(1).map(d => ({ date: d, times: ['9:30 AM', '1:00 PM', '5:30 PM', '9:00 PM'] })), totalSeats: 95,
    },
  ];

  await Movie.insertMany(movies);
  console.log('Movies seeded!');
};

seedMovies().catch(console.error);

// GET all movies (public)
router.get('/', async (req, res) => {
  try {
    const { genre, language, search } = req.query;
    let query = {};
    if (genre) query.genre = { $in: [genre] };
    if (language) query.language = language;
    if (search) query.title = { $regex: search, $options: 'i' };
    const movies = await Movie.find(query).select('-showtimes');
    res.json(movies);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET admin stats — must be before /:id
router.get('/admin/stats', adminAuth, async (req, res) => {
  try {
    const [totalMovies, totalBookings, revenueData, totalTheaters, totalShows] = await Promise.all([
      Movie.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.aggregate([{ $match: { status: 'confirmed' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Theater.countDocuments(),
      Show.countDocuments({ isActive: true }),
    ]);
    res.json({ totalMovies, totalBookings, totalRevenue: revenueData[0]?.total || 0, totalTheaters, totalShows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single movie (public)
router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    res.json(movie);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create movie (admin)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { title, genre, duration, rating, description, poster, language, releaseDate, cast, totalSeats } = req.body;
    if (!title || !duration) return res.status(400).json({ message: 'Title and duration are required' });

    const today = new Date();
    const defaultDates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      return d.toISOString().split('T')[0];
    });

    const movie = await Movie.create({
      title,
      genre: Array.isArray(genre) ? genre : (genre ? genre.split(',').map(g => g.trim()) : []),
      duration: Number(duration),
      rating: Number(rating) || 0,
      description,
      poster,
      language: language || 'English',
      releaseDate,
      cast: Array.isArray(cast) ? cast : (cast ? cast.split(',').map(c => c.trim()) : []),
      showtimes: defaultDates.map(d => ({ date: d, times: ['10:00 AM', '2:00 PM', '6:00 PM', '9:30 PM'] })),
      totalSeats: Number(totalSeats) || 120,
    });
    res.status(201).json(movie);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update movie (admin)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const update = { ...req.body };
    if (update.genre && !Array.isArray(update.genre))
      update.genre = update.genre.split(',').map(g => g.trim());
    if (update.cast && !Array.isArray(update.cast))
      update.cast = update.cast.split(',').map(c => c.trim());

    const movie = await Movie.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    res.json(movie);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE movie (admin)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    await Booking.updateMany({ movie: req.params.id }, { status: 'cancelled' });
    res.json({ message: 'Movie deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
