require('dotenv').config();
const { pool, initializeDatabase } = require('./index');
const { createSport } = require('../models/sport');

async function seedSampleData() {
  try {
    await initializeDatabase();
    
    // Check if we already have sports
    const { rows: existingSports } = await pool.query('SELECT COUNT(*) as count FROM sports');
    if (existingSports[0].count > 0) {
      console.log('Sample data already exists, skipping seed');
      return;
    }
    
    // Create sample sports (assuming admin user with ID 1 exists)
    const sampleSports = [
      'Football',
      'Basketball', 
      'Tennis',
      'Volleyball',
      'Badminton',
      'Cricket',
      'Baseball',
      'Soccer'
    ];
    
    for (const sportName of sampleSports) {
      try {
        await createSport({ name: sportName, userId: 1 });
        console.log(`Created sport: ${sportName}`);
      } catch (err) {
        console.log(`Sport ${sportName} might already exist`);
      }
    }
    
    console.log('Sample data seeded successfully');
  } catch (err) {
    console.error('Error seeding data:', err);
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  seedSampleData();
}

module.exports = { seedSampleData };
