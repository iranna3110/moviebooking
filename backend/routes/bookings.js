const express = require('express');
const Booking = require('../models/Booking');
const Show = require('../models/Show');
const Movie = require('../models/Movie');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/admin');
const router = express.Router();

// GET booked seats for a show
router.get('/seats/:showId', async (req, res) => {
  try {
    const show = await Show.findById(req.params.showId);
    if (!show) return res.status(404).json({ message: 'Show not found' });
    res.json({ bookedSeats: show.bookedSeats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create booking (show-based)
router.post('/', auth, async (req, res) => {
  try {
    const { showId, seats } = req.body;
    if (!seats?.length) return res.status(400).json({ message: 'Select at least one seat' });

    const show = await Show.findById(showId)
      .populate('movie', 'title poster')
      .populate('theater', 'name location seatCategories');
    if (!show) return res.status(404).json({ message: 'Show not found' });

    // Check conflicts
    const conflict = seats.some(s => show.bookedSeats.includes(s));
    if (conflict) return res.status(400).json({ message: 'Some seats are already taken' });

    // Calculate price based on seat category
    const getPrice = (seat) => {
      const row = seat[0];
      const cats = show.theater?.seatCategories || [];
      for (const cat of cats) {
        if (cat.rows.includes(row)) return cat.price;
      }
      return show.basePrice;
    };

    const totalAmount = seats.reduce((sum, s) => sum + getPrice(s), 0);

    // Lock seats
    await Show.findByIdAndUpdate(showId, { $push: { bookedSeats: { $each: seats } } });

    const booking = await Booking.create({
      user: req.userId,
      show: showId,
      movie: show.movie._id,
      theater: show.theater._id,
      showDate: show.date,
      showTime: show.time,
      seats,
      totalAmount,
    });

    await booking.populate('movie', 'title poster');
    await booking.populate('theater', 'name location');
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET my bookings
router.get('/my', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.userId })
      .populate('movie', 'title poster genre duration language')
      .populate('theater', 'name location city')
      .populate('show', 'format screen')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH cancel booking
router.patch('/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.userId });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status === 'cancelled') return res.status(400).json({ message: 'Already cancelled' });

    booking.status = 'cancelled';
    await booking.save();

    // Release seats
    if (booking.show) {
      await Show.findByIdAndUpdate(booking.show, {
        $pull: { bookedSeats: { $in: booking.seats } }
      });
    }
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all bookings (admin)
router.get('/all', adminAuth, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('movie', 'title poster')
      .populate('theater', 'name location')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
