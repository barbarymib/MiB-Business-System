import bcrypt from 'bcryptjs';
import { User, Ticket, Message, Customer, KnowledgeBase, Notification } from './models';

const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminUser = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@mibtek.net',
      password: adminPassword,
      phone: '+1234567890',
      role: 'admin',
      isApproved: true,
      isActive: true
    });
    console.log('Admin user created:', adminUser.email);

    // Create team member
    const memberPassword = await bcrypt.hash('member123', 10);
    const teamMember = await User.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@mibtek.net',
      password: memberPassword,
      phone: '+1234567891',
      role: 'team_member',
      isApproved: true,
      isActive: true
    });
    console.log('Team member created:', teamMember.email);

    // Create customers
    const customers = await Customer.bulkCreate([
      {
        name: 'Alice Johnson',
        email: 'alice@company.com',
        phone: '+1234567892',
        address: '123 Main St, City, State 12345',
        company: 'ABC Corporation'
      },
      {
        name: 'Bob Smith',
        email: 'bob@business.com',
        phone: '+1234567893',
        address: '456 Oak Ave, Town, State 67890',
        company: 'Business Solutions Inc'
      }
    ]);
    console.log('Customers created:', customers.length);

    // Create tickets
    const tickets = await Ticket.bulkCreate([
      {
        title: 'Website Login Issue',
        description: 'Cannot login to the customer portal',
        status: 'new',
        priority: 'high',
        clientName: 'Alice Johnson',
        clientPhone: '+1234567892',
        clientLocation: '123 Main St, City',
        assignedToId: teamMember.id,
        createdById: adminUser.id
      },
      {
        title: 'Payment Processing Error',
        description: 'Credit card payments are not going through',
        status: 'in_progress',
        priority: 'urgent',
        clientName: 'Bob Smith',
        clientPhone: '+1234567893',
        clientLocation: '456 Oak Ave, Town',
        assignedToId: adminUser.id,
        createdById: teamMember.id
      }
    ]);
    console.log('Tickets created:', tickets.length);

    // Create messages
    const messages = await Message.bulkCreate([
      {
        content: 'I am having trouble logging into my account. It keeps saying invalid password.',
        type: 'text',
        senderId: customers[0].id,
        receiverId: teamMember.id,
        isRead: false,
        createdAt: new Date()
      },
      {
        content: 'I will help you reset your password. Please check your email for reset instructions.',
        type: 'text',
        senderId: teamMember.id,
        receiverId: customers[0].id,
        isRead: true,
        createdAt: new Date()
      }
    ]);
    console.log('Messages created:', messages.length);

    // Create knowledge base articles
    const articles = await KnowledgeBase.bulkCreate([
      {
        title: 'How to Reset Your Password',
        content: 'Step-by-step guide to reset your account password...',
        category: 'Account Management',
        tags: ['password', 'account', 'reset'],
        isActive: true,
        viewCount: 15,
        createdById: adminUser.id
      },
      {
        title: 'Payment Troubleshooting Guide',
        content: 'Common payment issues and their solutions...',
        category: 'Billing',
        tags: ['payment', 'billing', 'troubleshooting'],
        isActive: true,
        viewCount: 8,
        createdById: teamMember.id
      }
    ]);
    console.log('Knowledge base articles created:', articles.length);

    // Create notifications
    const notifications = await Notification.bulkCreate([
      {
        userId: adminUser.id,
        type: 'ticket',
        title: 'New Ticket Created',
        message: 'A new ticket "Website Login Issue" has been created',
        data: { ticketId: tickets[0].id },
        isRead: false
      },
      {
        userId: teamMember.id,
        type: 'ticket',
        title: 'Ticket Assigned',
        message: 'You have been assigned ticket #1',
        data: { ticketId: tickets[0].id },
        isRead: false
      }
    ]);
    console.log('Notifications created:', notifications.length);

    console.log('Database seeding completed successfully!');
    console.log('\nLogin credentials:');
    console.log('Admin: admin@mibtek.net / admin123');
    console.log('Team Member: john@mibtek.net / member123');

  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};

if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}

export default seedDatabase;