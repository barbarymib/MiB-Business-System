// Simple script to check database structure and setup users
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

async function setupUsers() {
  const dbPath = path.join(__dirname, 'database.sqlite');
  const db = new sqlite3.Database(dbPath);

  try {
    // First, let's check the table structure
    console.log('Checking users table structure...');
    
    await new Promise((resolve, reject) => {
      db.all("PRAGMA table_info(users)", (err, rows) => {
        if (err) reject(err);
        else {
          console.log('Users table columns:');
          rows.forEach(row => {
            console.log(`${row.cid}: ${row.name} (${row.type})`);
          });
          resolve(rows);
        }
      });
    });

    // Check if test user exists
    const testUserExists = await new Promise((resolve, reject) => {
      db.get("SELECT * FROM users WHERE email = 'test@example.com'", (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });

    if (!testUserExists) {
      const hashedPassword = await bcrypt.hash('password123', 12);
      
      // Try to insert with the correct column names (using firstName, lastName as in the model)
      await new Promise((resolve, reject) => {
        db.run(
          `INSERT INTO users (email, password, "firstName", "lastName", phone, role, "isApproved", "isActive", "createdAt", "updatedAt") 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
          ['test@example.com', hashedPassword, 'Test', 'User', '+1234567890', 'team_member', 1, 1],
          (err) => {
            if (err) {
              console.log('First insert failed, trying with underscore columns...');
              // Try with underscore column names
              db.run(
                `INSERT INTO users (email, password, first_name, last_name, phone, role, is_approved, is_active, created_at, updated_at) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
                ['test@example.com', hashedPassword, 'Test', 'User', '+1234567890', 'team_member', 1, 1],
                (err2) => {
                  if (err2) {
                    console.log('Both inserts failed:', err2.message);
                    reject(err2);
                  } else {
                    resolve();
                  }
                }
              );
            } else {
              resolve();
            }
          }
        );
      });
      console.log('Test user created and approved');
    } else {
      // Update existing test user to approved
      await new Promise((resolve, reject) => {
        db.run(
          "UPDATE users SET \"isApproved\" = 1, \"isActive\" = 1 WHERE email = 'test@example.com'",
          (err) => {
            if (err) {
              // Try with underscore
              db.run(
                "UPDATE users SET is_approved = 1, is_active = 1 WHERE email = 'test@example.com'",
                (err2) => {
                  if (err2) reject(err2);
                  else resolve();
                }
              );
            } else {
              resolve();
            }
          }
        );
      });
      console.log('Test user approved');
    }

    console.log('Users setup completed successfully');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    db.close();
  }
}

setupUsers();