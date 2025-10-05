import User from './models/User';
import Ticket from './models/Ticket';
import Message from './models/Message';
import Customer from './models/Customer';
import KnowledgeBase from './models/KnowledgeBase';
import Notification from './models/Notification';

export function setupAssociations() {
  // User has many Tickets (assigned to)
  User.hasMany(Ticket, { 
    foreignKey: 'assignedToId', 
    as: 'assignedTickets' 
  });
  
  // Ticket belongs to User (assigned to)
  Ticket.belongsTo(User, { 
    foreignKey: 'assignedToId', 
    as: 'assignedTo' 
  });
  
  // User has many Tickets (created by)
  User.hasMany(Ticket, { 
    foreignKey: 'createdById', 
    as: 'createdTickets' 
  });
  
  // Ticket belongs to User (created by)
  Ticket.belongsTo(User, { 
    foreignKey: 'createdById', 
    as: 'createdBy' 
  });
  
  // Ticket has many Messages
  Ticket.hasMany(Message, { 
    foreignKey: 'groupId', 
    as: 'messages' 
  });
  
  // Message belongs to Ticket
  Message.belongsTo(Ticket, { 
    foreignKey: 'groupId', 
    as: 'ticket' 
  });
  
  // User has many Messages (as sender)
  User.hasMany(Message, { 
    foreignKey: 'senderId', 
    as: 'sentMessages'
  });
  
  // User has many Messages (as receiver)
  User.hasMany(Message, { 
    foreignKey: 'receiverId', 
    as: 'receivedMessages'
  });
  
  // Message belongs to User (as sender)
  Message.belongsTo(User, { 
    foreignKey: 'senderId', 
    as: 'sender'
  });
  
  // Message belongs to User (as receiver)
  Message.belongsTo(User, { 
    foreignKey: 'receiverId', 
    as: 'receiver'
  });
  
  // User has many Notifications
  User.hasMany(Notification, { 
    foreignKey: 'userId', 
    as: 'notifications' 
  });
  
  // Notification belongs to User
  Notification.belongsTo(User, { 
    foreignKey: 'userId', 
    as: 'user' 
  });

  // KnowledgeBase belongs to User
  KnowledgeBase.belongsTo(User, { 
    foreignKey: 'createdById', 
    as: 'createdBy' 
  });
  
  // User has many KnowledgeBase items
  User.hasMany(KnowledgeBase, { 
    foreignKey: 'createdById', 
    as: 'knowledgeBaseItems' 
  });
  
  console.log('Database associations configured successfully');
}

export { User, Ticket, Message, Customer, KnowledgeBase, Notification };