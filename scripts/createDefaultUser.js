const bcrypt = require('bcryptjs');
const { User } = require('../src/models');

async function createDefaultUser() {
  try {
    // Check if default user already exists
    const existingUser = await User.findOne({ 
      where: { email: 'admin@avyaan.nl' } 
    });

    if (existingUser) {
      console.log('Default user already exists');
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash('password123', 12);

    // Create the default admin user
    const user = await User.create({
      email: 'admin@avyaan.nl',
      password: hashedPassword,
      first_name: 'Admin',
      last_name: 'User',
      role: 'admin',
      is_active: true
    });

    console.log('Default user created successfully:');
    console.log('Email: admin@avyaan.nl');
    console.log('Password: password123');
    console.log('Role: admin');

  } catch (error) {
    console.error('Error creating default user:', error);
  }
}

// Run the script if called directly
if (require.main === module) {
  createDefaultUser().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  });
}

module.exports = createDefaultUser;