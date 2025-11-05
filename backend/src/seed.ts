import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { initDatabase, query } from './models/database';

dotenv.config();

const seedAdmin = async () => {
  try {
    await initDatabase();

    const email = 'admin@example.com';
    const username = 'admin';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const existingUser = await query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (existingUser.rows.length > 0) {
      console.log('Admin user already exists');
      return;
    }

    await query(
      `INSERT INTO users (email, username, password, role, status)
       VALUES ($1, $2, $3, $4, $5)`,
      [email, username, hashedPassword, 'admin', 'active']
    );

    console.log('Admin user created successfully!');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');
    console.log('\nPlease change the password after first login.');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin user:', error);
    process.exit(1);
  }
};

seedAdmin();
