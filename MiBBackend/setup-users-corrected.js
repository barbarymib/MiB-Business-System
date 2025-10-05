// Corrected script to setup users using proper database column names
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

async function setupUsers() {
  const dbPath = path.join(__dirname, 'database.sqlite');
  const db = new sqlite3.Database(dbPath);

  try {
    // Check if test user exists
    const testUserExists = await new Promise((resolve, reject) => {
      db.get("SELECT * FROM users WHERE email = 'test@example.com'", (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!testUserExists) {
      const hashedPassword = await bcrypt.hash('password123', 12);
      await new Promise((resolve, reject) => {
        db.run(
          `INSERT INTO users (email, password, first_name, last_name, phone, role, is_approved, is_active, preferred_language, theme, created_at, updated_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
          ['test@example.com', hashedPassword, 'Test', 'User', '+1234567890', 'team_member', 1, 1, 'en', 'light'],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });
      console.log('Test user created and approved');
    } else {
      // Update existing test user to approved
      await new Promise((resolve, reject) => {
        db.run(
          "UPDATE users SET is_approved = 1, is_active = 1 WHERE email = 'test@example.com'",
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });
      console.log('Test user approved');
    }

    // Check if admin user exists
    const adminUserExists = await new Promise((resolve, reject) => {
      db.get("SELECT * FROM users WHERE email = 'admin@mibtek.net'", (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!adminUserExists) {
      const hashedPassword = await bcrypt.hash('password123', 12);
      await new Promise((resolve, reject) => {
        db.run(
          `INSERT INTO users (email, password, first_name, last_name, phone, role, is_approved, is_active, preferred_language, theme, created_at, updated_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
          ['admin@mibtek.net', hashedPassword, 'Admin', 'User', '+1234567890', 'admin', 1, 1, 'ar', 'light'],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      });
      console.log('Admin user created');
    } else {
      console.log('Admin user already exists');
    }

    console.log('Users setup completed successfully');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    db.close();
  }
}

setupUsers();