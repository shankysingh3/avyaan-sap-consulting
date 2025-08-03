const db = require('../src/models');

async function syncDatabase() {
  try {
    console.log('Testing database connection...');
    await db.sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    console.log('Syncing database models...');
    await db.sequelize.sync({ force: false, alter: true });
    console.log('✅ Database tables created/updated successfully.');

    console.log('Database sync completed!');
  } catch (error) {
    console.error('❌ Database sync failed:', error);
  }
}

// Run the script if called directly
if (require.main === module) {
  syncDatabase().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  });
}

module.exports = syncDatabase;