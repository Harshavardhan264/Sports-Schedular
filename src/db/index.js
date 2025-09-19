require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool, Client } = require('pg');
const bcrypt = require('bcrypt');

// First connect to default postgres database to create our database if needed
async function createDatabaseIfNotExists() {
  const defaultUrl = process.env.DATABASE_URL.replace('/sports_scheduler', '/postgres');
  const client = new Client({ connectionString: defaultUrl });
  
  try {
    await client.connect();
    
    // Check if sports_scheduler database exists
    const result = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = 'sports_scheduler'"
    );
    
    if (result.rows.length === 0) {
      // Create the database
      await client.query('CREATE DATABASE sports_scheduler');
      console.log('Created sports_scheduler database');
    }
  } catch (error) {
    console.log('Database creation check:', error.message);
  } finally {
    await client.end();
  }
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function initializeDatabase() {
  // First ensure the database exists
  await createDatabaseIfNotExists();
  
  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  await pool.query(schemaSql);

  // Seed default admin if env vars provided
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'Admin';
  if (adminEmail && adminPassword) {
    const existing = await pool.query('SELECT id FROM users WHERE email=$1', [adminEmail]);
    if (existing.rows.length === 0) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await pool.query(
        'INSERT INTO users(name,email,password_hash,role) VALUES ($1,$2,$3,$4)',
        [adminName, adminEmail, passwordHash, 'admin']
      );
      console.log('Seeded admin user:', adminEmail);
    }
  }
}

module.exports = { pool, initializeDatabase };


