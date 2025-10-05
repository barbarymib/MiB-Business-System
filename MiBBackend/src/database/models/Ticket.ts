import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../connection';
import User from './User';

export interface TicketAttributes {
  id: number;
  title: string;
  description: string;
  status: 'new' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  clientName: string;
  clientPhone: string;
  clientLocation: string;
  clientLatitude?: number;
  clientLongitude?: number;
  assignedToId?: number;
  createdById: number;
  photos?: string[];
  notes?: string;
  estimatedHours?: number;
  actualHours?: number;
  completedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface TicketCreationAttributes extends Optional<TicketAttributes, 'id' | 'status' | 'priority' | 'photos' | 'createdAt' | 'updatedAt'> {}

class Ticket extends Model<TicketAttributes, TicketCreationAttributes> implements TicketAttributes {
  public id!: number;
  public title!: string;
  public description!: string;
  public status!: 'new' | 'in_progress' | 'resolved' | 'closed';
  public priority!: 'low' | 'medium' | 'high' | 'urgent';
  public clientName!: string;
  public clientPhone!: string;
  public clientLocation!: string;
  public clientLatitude?: number;
  public clientLongitude?: number;
  public assignedToId?: number;
  public createdById!: number;
  public photos?: string[];
  public notes?: string;
  public estimatedHours?: number;
  public actualHours?: number;
  public completedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations will be defined here
  public assignedTo?: User;
  public createdBy?: User;
}

Ticket.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('new', 'in_progress', 'resolved', 'closed'),
      defaultValue: 'new'
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      defaultValue: 'medium'
    },
    clientName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    clientPhone: {
      type: DataTypes.STRING,
      allowNull: false
    },
    clientLocation: {
      type: DataTypes.STRING,
      allowNull: false
    },
    clientLatitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true
    },
    clientLongitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true
    },
    assignedToId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    createdById: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    photos: {
      type: DataTypes.JSON,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    estimatedHours: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },
    actualHours: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'tickets',
    indexes: [
      { fields: ['status'] },
      { fields: ['priority'] },
      { fields: ['assigned_to_id'] },
      { fields: ['created_by_id'] },
      { fields: ['completed_at'] }
    ]
  }
);

export default Ticket;