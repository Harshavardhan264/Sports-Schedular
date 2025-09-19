const { pool } = require('../db');

async function createSession({ sportId, creatorId, teamAName, teamBName, extraPlayersNeeded, dateTime, venue }) {
  const { rows } = await pool.query(
    `INSERT INTO sessions(sport_id, creator_id, team_a_name, team_b_name, extra_players_needed, date_time, venue)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [sportId, creatorId, teamAName, teamBName, extraPlayersNeeded, dateTime, venue]
  );
  return rows[0];
}

async function listAllSessions() {
  const { rows } = await pool.query(`
    SELECT s.*, sp.name as sport_name, u.name as creator_name
    FROM sessions s
    JOIN sports sp ON s.sport_id = sp.id
    JOIN users u ON s.creator_id = u.id
    WHERE s.status = 'scheduled' AND s.date_time > now()
    ORDER BY s.date_time
  `);
  return rows;
}

async function listUserSessions(userId) {
  const { rows } = await pool.query(`
    SELECT s.*, sp.name as sport_name, u.name as creator_name
    FROM sessions s
    JOIN sports sp ON s.sport_id = sp.id
    JOIN users u ON s.creator_id = u.id
    WHERE s.creator_id = $1
    ORDER BY s.date_time DESC
  `, [userId]);
  return rows;
}

async function findSessionById(id) {
  const { rows } = await pool.query(`
    SELECT s.*, sp.name as sport_name, u.name as creator_name
    FROM sessions s
    JOIN sports sp ON s.sport_id = sp.id
    JOIN users u ON s.creator_id = u.id
    WHERE s.id = $1
  `, [id]);
  return rows[0] || null;
}

async function cancelSession(id, reason) {
  const { rows } = await pool.query(
    'UPDATE sessions SET status=$1, cancel_reason=$2 WHERE id=$3 RETURNING *',
    ['cancelled', reason, id]
  );
  return rows[0] || null;
}

async function joinSession(sessionId, userId, team = 'extra') {
  const { rows } = await pool.query(
    'INSERT INTO session_players(session_id, user_id, team) VALUES ($1,$2,$3) RETURNING *',
    [sessionId, userId, team]
  );
  return rows[0];
}

async function leaveSession(sessionId, userId) {
  await pool.query(
    'DELETE FROM session_players WHERE session_id=$1 AND user_id=$2',
    [sessionId, userId]
  );
}

async function getSessionPlayers(sessionId) {
  const { rows } = await pool.query(`
    SELECT sp.*, u.name as player_name
    FROM session_players sp
    JOIN users u ON sp.user_id = u.id
    WHERE sp.session_id = $1
    ORDER BY sp.team, sp.joined_at
  `, [sessionId]);
  return rows;
}

async function getUserJoinedSessions(userId) {
  const { rows } = await pool.query(`
    SELECT s.*, sp.name as sport_name, u.name as creator_name, sp_join.team as user_team
    FROM sessions s
    JOIN sports sp ON s.sport_id = sp.id
    JOIN users u ON s.creator_id = u.id
    JOIN session_players sp_join ON s.id = sp_join.session_id
    WHERE sp_join.user_id = $1 AND s.status = 'scheduled' AND s.date_time > now()
    ORDER BY s.date_time
  `, [userId]);
  return rows;
}

module.exports = { 
  createSession, 
  listAllSessions, 
  listUserSessions, 
  findSessionById, 
  cancelSession,
  joinSession,
  leaveSession,
  getSessionPlayers,
  getUserJoinedSessions
};
