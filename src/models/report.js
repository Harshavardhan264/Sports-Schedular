const { pool } = require('../db');

async function getSessionCounts(startDate, endDate) {
  const { rows } = await pool.query(`
    SELECT 
      COUNT(*) as total_sessions,
      COUNT(CASE WHEN status = 'scheduled' THEN 1 END) as scheduled_sessions,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_sessions,
      COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_sessions
    FROM sessions 
    WHERE date_time >= $1 AND date_time <= $2
  `, [startDate, endDate]);
  return rows[0];
}

async function getPopularSports(startDate, endDate) {
  const { rows } = await pool.query(`
    SELECT 
      s.name as sport_name,
      COUNT(*) as session_count
    FROM sessions sess
    JOIN sports s ON sess.sport_id = s.id
    WHERE sess.date_time >= $1 AND sess.date_time <= $2
    GROUP BY s.id, s.name
    ORDER BY session_count DESC
  `, [startDate, endDate]);
  return rows;
}

async function getSessionTrends(startDate, endDate) {
  const { rows } = await pool.query(`
    SELECT 
      DATE(date_time) as session_date,
      COUNT(*) as daily_sessions
    FROM sessions 
    WHERE date_time >= $1 AND date_time <= $2
    GROUP BY DATE(date_time)
    ORDER BY session_date
  `, [startDate, endDate]);
  return rows;
}

module.exports = { getSessionCounts, getPopularSports, getSessionTrends };
