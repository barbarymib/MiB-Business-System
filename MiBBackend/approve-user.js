const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create connection
const sequelize = new Sequelize(
  process.env.DB_NAME || 'mib_database',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'password',
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    dialect: 'postgres',
    logging: false
  }
);

async function approveUser() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    
    // Update user to approved
    const [result] = await sequelize.query(
      "UPDATE users SET \"isApproved\" = true, \"isActive\" = true WHERE email = 'test@example.com'"
    );
    
    if (result > 0) {
      console.log('User approved successfully');
    } else {
      console.log('User not found');
    }
    
    // Create admin user
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    try {
      await sequelize.query(
        `INSERT INTO users (email, password, \"firstName\", \"lastName\", phone, role, \"isApproved\", \"isActive\") 
         VALUES ('admin@example.com', :password, 'Admin', 'User', '+1234567890', 'admin', true, true)`,
        {
          replacements: { password: hashedPassword },
          type: Sequelize.QueryTypes.INSERT
        }
      );
      console.log('Admin user created successfully');
    } catch (error) {
      console.log('Admin user may already exist');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

approveUser();