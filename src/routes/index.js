const express = require('express');
const router = express.Router();
const authRoutes = require('./auth');
const sportsRoutes = require('./sports');
const sessionsRoutes = require('./sessions');
const reportsRoutes = require('./reports');

router.get('/', (req, res) => {
  res.render('home');
});

router.get('/signin', (req, res) => res.render('auth/signin'));
router.get('/signup', (req, res) => res.render('auth/signup'));
router.use('/', authRoutes);
router.use('/', sportsRoutes);
router.use('/', sessionsRoutes);
router.use('/', reportsRoutes);

module.exports = router;


