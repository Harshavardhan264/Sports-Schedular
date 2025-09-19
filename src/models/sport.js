const { pool } = require('../db');

async function createSport({ name, userId }) {
  const { rows } = await pool.query(
    'INSERT INTO sports(name, created_by) VALUES ($1,$2) RETURNING *',
    [name, userId]
  );
  return rows[0];
}

async function listSports() {
  const { rows } = await pool.query('SELECT * FROM sports ORDER BY name');
  return rows;
}

async function findSportById(id) {
  const { rows } = await pool.query('SELECT * FROM sports WHERE id=$1', [id]);
  return rows[0] || null;
}

async function updateSport(id, { name }) {
  const { rows } = await pool.query('UPDATE sports SET name=$1 WHERE id=$2 RETURNING *', [name, id]);
  return rows[0] || null;
}

module.exports = { createSport, listSports, findSportById, updateSport };


