const sequelize = require('./src/database/connection.ts').default;
const bcrypt = require('bcryptjs');

async function setupUsers() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    
    // Check if test user exists and approve them
    const [testUser] = await sequelize.query(
      "SELECT * FROM users WHERE email = 'test@example.com'"
    );
    
    if (testUser && testUser.length > 0) {
      await sequelize.query(
        "UPDATE users SET isApproved = 1, isActive = 1 WHERE email = 'test@example.com'"
      );
      console.log('Test user approved successfully');
    } else {
      console.log('Test user not found, creating...');
      const hashedPassword = await bcrypt.hash('password123', 12);
      await sequelize.query(
        `INSERT INTO users (email, password, "firstName", "lastName", phone, role, "isApproved", "isActive") 
         VALUES ('test@example.com', :password, 'Test', 'User', '+1234567890', 'team_member', 1, 1)`,
        {
          replacements: { password: hashedPassword }
        }
      );
      console.log('Test user created and approved');
    }
    
    // Create admin user
    const [adminUser] = await sequelize.query(
      "SELECT * FROM users WHERE email = 'admin@example.com'"
    );
    
    if (!adminUser || adminUser.length === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 12);
      await sequelize.query(
        `INSERT INTO users (email, password, "firstName", "lastName", phone, role, "isApproved", "isActive") 
         VALUES ('admin@example.com', :password, 'Admin', 'User', '+1234567890', 'admin', 1, 1)`,
        {
          replacements: { password: hashedPassword }
        }
      );
      console.log('Admin user created successfully');
    } else {
      console.log('Admin user already exists');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

setupUsers();