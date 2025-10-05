import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../connection';
import User from './User';

export interface MessageAttributes {
  id: number;
  content: string;
  type: 'text' | 'image' | 'file';
  fileUrl?: string;
  senderId: number;
  receiverId?: number;
  groupId?: number;
  isBroadcast: boolean;
  broadcastGroup?: string[];
  isRead: boolean;
  readAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface MessageCreationAttributes extends Optional<MessageAttributes, 'id' | 'type' | 'isBroadcast' | 'isRead' | 'createdAt' | 'updatedAt'> {}

class Message extends Model<MessageAttributes, MessageCreationAttributes> implements MessageAttributes {
  public id!: number;
  public content!: string;
  public type!: 'text' | 'image' | 'file';
  public fileUrl?: string;
  public senderId!: number;
  public receiverId?: number;
  public groupId?: number;
  public isBroadcast!: boolean;
  public broadcastGroup?: string[];
  public isRead!: boolean;
  public readAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public sender?: User;
  public receiver?: User;
}

Message.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('text', 'image', 'file'),
      defaultValue: 'text'
    },
    fileUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    senderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    receiverId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    groupId: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    isBroadcast: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    broadcastGroup: {
      type: DataTypes.JSON,
      allowNull: true
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    readAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    tableName: 'messages',
    indexes: [
      { fields: ['sender_id'] },
      { fields: ['receiver_id'] },
      { fields: ['group_id'] },
      { fields: ['is_broadcast'] },
      { fields: ['is_read'] },
      { fields: ['created_at'] }
    ]
  }
);

export default Message;