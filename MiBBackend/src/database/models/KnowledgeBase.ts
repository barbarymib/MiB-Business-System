import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../connection';
import User from './User';

export interface KnowledgeBaseAttributes {
  id: number;
  title: string;
  content: string;
  category: string;
  tags: string[];
  fileUrl?: string;
  fileType?: string;
  fileSize?: number;
  isActive: boolean;
  viewCount: number;
  createdById: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface KnowledgeBaseCreationAttributes extends Optional<KnowledgeBaseAttributes, 'id' | 'tags' | 'isActive' | 'viewCount' | 'createdAt' | 'updatedAt'> {}

class KnowledgeBase extends Model<KnowledgeBaseAttributes, KnowledgeBaseCreationAttributes> implements KnowledgeBaseAttributes {
  public id!: number;
  public title!: string;
  public content!: string;
  public category!: string;
  public tags!: string[];
  public fileUrl?: string;
  public fileType?: string;
  public fileSize?: number;
  public isActive!: boolean;
  public viewCount!: number;
  public createdById!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Associations
  public createdBy?: User;
}

KnowledgeBase.init(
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
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    tags: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    fileUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    fileType: {
      type: DataTypes.STRING,
      allowNull: true
    },
    fileSize: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    createdById: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    }
  },
  {
    sequelize,
    tableName: 'knowledge_base',
    indexes: [
      { fields: ['category'] },
      { fields: ['is_active'] },
      { fields: ['created_by_id'] },
      { fields: ['created_at'] }
    ]
  }
);

export default KnowledgeBase;