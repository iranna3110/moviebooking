const express = require('express');
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes    = require('./routes/auth');
const movieRoutes   = require('./routes/movies');
const bookingRoutes = require('./routes/bookings');
const theaterRoutes = require('./routes/theaters');
const showRoutes    = require('./routes/shows');
const proxyRoutes   = require('./routes/proxy');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/api/auth',     authRoutes);
app.use('/api/movies',   movieRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/theaters', theaterRoutes);
app.use('/api/shows',    showRoutes);
app.use('/api/proxy',    proxyRoutes);   // image proxy

app.get('/', (req, res) => res.json({ message: 'CineBook API Running' }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch(err => console.error('DB Error:', err));
