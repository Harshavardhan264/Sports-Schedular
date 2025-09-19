const express = require('express');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const { createSport, listSports, findSportById, updateSport } = require('../models/sport');

router.get('/admin/sports', requireAdmin, async (req, res) => {
  const sports = await listSports();
  res.render('sports/list', { sports });
});

router.get('/admin/sports/new', requireAdmin, (req, res) => {
  res.render('sports/new');
});

router.post('/admin/sports', requireAdmin, async (req, res) => {
  const { name } = req.body;
  if (!name?.trim()) return res.status(400).render('sports/new', { error: 'Name is required' });
  await createSport({ name: name.trim(), userId: req.session.user.id });
  res.redirect('/admin/sports');
});

router.get('/admin/sports/:id/edit', requireAdmin, async (req, res) => {
  const sport = await findSportById(req.params.id);
  if (!sport) return res.status(404).send('Not found');
  res.render('sports/edit', { sport });
});

router.post('/admin/sports/:id', requireAdmin, async (req, res) => {
  const { name } = req.body;
  await updateSport(req.params.id, { name });
  res.redirect('/admin/sports');
});

module.exports = router;


