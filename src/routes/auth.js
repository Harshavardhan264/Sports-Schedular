const express = require('express');
const router = express.Router();
const { findUserByEmail, createUser, verifyPassword } = require('../models/user');

router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(400).render('auth/signup', { error: 'Email already in use' });
    }
    const user = await createUser({ name, email, password, role: 'player' });
    req.session.user = user;
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).render('auth/signup', { error: 'Failed to create account' });
  }
});

router.post('/signin', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await findUserByEmail(email);
    if (!user) return res.status(400).render('auth/signin', { error: 'Invalid credentials' });
    const ok = await verifyPassword(user, password);
    if (!ok) return res.status(400).render('auth/signin', { error: 'Invalid credentials' });
    const { password_hash, ...safeUser } = user;
    req.session.user = safeUser;
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).render('auth/signin', { error: 'Failed to sign in' });
  }
});

router.post('/signout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;


