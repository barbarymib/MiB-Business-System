import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../connection';

export interface UserAttributes {
  id: number;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: 'admin' | 'team_leader' | 'team_member';
  avatar?: string;
  isActive: boolean;
  isApproved: boolean;
  lastLogin?: Date;
  locationLatitude?: number;
  locationLongitude?: number;
  locationUpdatedAt?: Date;
  preferredLanguage: 'ar' | 'en';
  theme: 'light' | 'dark' | 'colorful';
  createdAt?: Date;
  updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'isActive' | 'isApproved' | 'preferredLanguage' | 'theme' | 'createdAt' | 'updatedAt'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: number;
  public email!: string;
  public password!: string;
  public firstName!: string;
  public lastName!: string;
  public phone!: string;
  public role!: 'admin' | 'team_leader' | 'team_member';
  public avatar?: string;
  public isActive!: boolean;
  public isApproved!: boolean;
  public lastLogin?: Date;
  public locationLatitude?: number;
  public locationLongitude?: number;
  public locationUpdatedAt?: Date;
  public preferredLanguage!: 'ar' | 'en';
  public theme!: 'light' | 'dark' | 'colorful';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        is: /^[\+]?[0-9\s\-\(\)]{10,20}$/
      }
    },
    role: {
      type: DataTypes.ENUM('admin', 'team_leader', 'team_member'),
      allowNull: false,
      defaultValue: 'team_member'
    },
    avatar: {
      type: DataTypes.STRING,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    isApproved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    lastLogin: {
      type: DataTypes.DATE,
      allowNull: true
    },
    locationLatitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true
    },
    locationLongitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true
    },
    locationUpdatedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    preferredLanguage: {
      type: DataTypes.ENUM('ar', 'en'),
      defaultValue: 'ar'
    },
    theme: {
      type: DataTypes.ENUM('light', 'dark', 'colorful'),
      defaultValue: 'light'
    }
  },
  {
    sequelize,
    tableName: 'users',
    indexes: [
      { unique: true, fields: ['email'] },
      { fields: ['role'] },
      { fields: ['is_active'] },
      { fields: ['is_approved'] }
    ]
  }
);

export default User;