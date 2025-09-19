const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { createSession, listAllSessions, listUserSessions, findSessionById, cancelSession, joinSession, leaveSession, getSessionPlayers, getUserJoinedSessions } = require('../models/session');
const { listSports } = require('../models/sport');

// Create new session
router.get('/sessions/new', requireAuth, async (req, res) => {
  const sports = await listSports();
  res.render('sessions/new', { sports });
});

router.post('/sessions', requireAuth, async (req, res) => {
  const { sportId, teamAName, teamBName, extraPlayersNeeded, dateTime, venue } = req.body;
  
  if (!sportId || !teamAName || !teamBName || !dateTime || !venue) {
    const sports = await listSports();
    return res.status(400).render('sessions/new', { 
      sports, 
      error: 'All fields are required' 
    });
  }

  try {
    await createSession({
      sportId,
      creatorId: req.session.user.id,
      teamAName,
      teamBName,
      extraPlayersNeeded: parseInt(extraPlayersNeeded) || 0,
      dateTime,
      venue
    });
    res.redirect('/sessions/my');
  } catch (err) {
    console.error(err);
    const sports = await listSports();
    res.status(500).render('sessions/new', { 
      sports, 
      error: 'Failed to create session' 
    });
  }
});

// List all available sessions
router.get('/sessions', async (req, res) => {
  const sessions = await listAllSessions();
  res.render('sessions/list', { sessions });
});

// List user's own sessions
router.get('/sessions/my', requireAuth, async (req, res) => {
  const sessions = await listUserSessions(req.session.user.id);
  res.render('sessions/my', { sessions });
});

// List sessions user has joined
router.get('/sessions/joined', requireAuth, async (req, res) => {
  const sessions = await getUserJoinedSessions(req.session.user.id);
  res.render('sessions/joined', { sessions });
});

// Cancel session
router.get('/sessions/:id/cancel', requireAuth, async (req, res) => {
  const session = await findSessionById(req.params.id);
  if (!session) return res.status(404).send('Session not found');
  if (session.creator_id !== req.session.user.id) return res.status(403).send('Forbidden');
  res.render('sessions/cancel', { session });
});

router.post('/sessions/:id/cancel', requireAuth, async (req, res) => {
  const { reason } = req.body;
  const session = await findSessionById(req.params.id);
  
  if (!session) return res.status(404).send('Session not found');
  if (session.creator_id !== req.session.user.id) return res.status(403).send('Forbidden');
  
  await cancelSession(req.params.id, reason);
  res.redirect('/sessions/my');
});

// Join session
router.post('/sessions/:id/join', requireAuth, async (req, res) => {
  const sessionId = req.params.id;
  const userId = req.session.user.id;
  
  try {
    const session = await findSessionById(sessionId);
    if (!session) return res.status(404).send('Session not found');
    if (session.status !== 'scheduled') return res.status(400).send('Session is not available');
    if (new Date(session.date_time) <= new Date()) return res.status(400).send('Cannot join past sessions');
    
    await joinSession(sessionId, userId);
    res.redirect('/sessions/joined');
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to join session');
  }
});

// Leave session
router.post('/sessions/:id/leave', requireAuth, async (req, res) => {
  const sessionId = req.params.id;
  const userId = req.session.user.id;
  
  try {
    await leaveSession(sessionId, userId);
    res.redirect('/sessions/joined');
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to leave session');
  }
});

module.exports = router;
