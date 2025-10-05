import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Temporary SQLite connection to get system working
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: 'database.sqlite',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
});

export default sequelize;