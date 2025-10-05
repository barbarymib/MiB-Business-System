// Simple script to setup users using direct SQLite queries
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
          `INSERT INTO users (email, password, firstName, lastName, phone, role, isApproved, isActive, createdAt, updatedAt) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
          ['test@example.com', hashedPassword, 'Test', 'User', '+1234567890', 'team_member', 1, 1],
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
          "UPDATE users SET isApproved = 1, isActive = 1 WHERE email = 'test@example.com'",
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
      db.get("SELECT * FROM users WHERE email = 'admin@example.com'", (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!adminUserExists) {
      const hashedPassword = await bcrypt.hash('admin123', 12);
      await new Promise((resolve, reject) => {
        db.run(
          `INSERT INTO users (email, password, firstName, lastName, phone, role, isApproved, isActive, createdAt, updatedAt) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
          ['admin@example.com', hashedPassword, 'Admin', 'User', '+1234567890', 'admin', 1, 1],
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