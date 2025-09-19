const bcrypt = require('bcrypt');
const { pool } = require('../db');

async function findUserByEmail(email) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
  return rows[0] || null;
}

async function createUser({ name, email, password, role = 'player' }) {
  const passwordHash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    'INSERT INTO users(name,email,password_hash,role) VALUES ($1,$2,$3,$4) RETURNING id,name,email,role,created_at',
    [name, email, passwordHash, role]
  );
  return rows[0];
}

async function verifyPassword(user, password) {
  return bcrypt.compare(password, user.password_hash);
}

module.exports = { findUserByEmail, createUser, verifyPassword };


