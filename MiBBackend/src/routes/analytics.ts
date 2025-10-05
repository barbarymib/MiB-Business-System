import express from 'express';
import { Ticket, User, Customer } from '../database/models';
import { Op, fn, col, literal } from 'sequelize';
import { Request, Response } from 'express';

const router = express.Router();

// Get dashboard statistics
router.get('/dashboard', async (req: Request, res: Response): Promise<any> => {
  try {
    const { startDate, endDate } = req.query;
    
    const where: any = {};
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate as string), new Date(endDate as string)]
      };
    }

    // Ticket statistics
    const ticketStats = await Ticket.findAll({
      attributes: [
        'status',
        [fn('COUNT', col('id')), 'count']
      ],
      where,
      group: ['status']
    });

    const priorityStats = await Ticket.findAll({
      attributes: [
        'priority',
        [fn('COUNT', col('id')), 'count']
      ],
      where,
      group: ['priority']
    });

    // User statistics
    const userStats = await User.findAll({
      attributes: [
        'role',
        [fn('COUNT', col('id')), 'count']
      ],
      group: ['role']
    });

    // Customer statistics
    const totalCustomers = await Customer.count();

    // Recent tickets
    const recentTickets = await Ticket.findAll({
      where,
      include: [
        { model: User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName'] },
        { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName'] }
      ],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    return res.json({
      tickets: {
        byStatus: ticketStats,
        byPriority: priorityStats
      },
      users: userStats,
      customers: { total: totalCustomers },
      recentTickets
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
});

// Get ticket trends
router.get('/tickets/trends', async (req: Request, res: Response): Promise<any> => {
  try {
    const { period = '7d' } = req.query;
    
    let daysBack: number;
    
    switch (period) {
      case '24h':
        daysBack = 1;
        break;
      case '7d':
        daysBack = 7;
        break;
      case '30d':
        daysBack = 30;
        break;
      default:
        daysBack = 7;
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    // For SQLite, we'll get all tickets and group them in memory
    const tickets = await Ticket.findAll({
      where: {
        createdAt: {
          [Op.gte]: startDate
        }
      },
      attributes: ['id', 'createdAt'],
      order: [['createdAt', 'ASC']]
    });

    // Group by date in memory
    const trends: { date: string; count: number }[] = [];
    const dateGroups = new Map<string, number>();
    
    tickets.forEach(ticket => {
      const date = ticket.createdAt.toISOString().split('T')[0]; // YYYY-MM-DD
      dateGroups.set(date, (dateGroups.get(date) || 0) + 1);
    });
    
    // Convert to array and sort
    dateGroups.forEach((count, date) => {
      trends.push({ date, count });
    });
    
    trends.sort((a, b) => a.date.localeCompare(b.date));

    return res.json(trends);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch ticket trends' });
  }
});

// Get agent performance
router.get('/agents/performance', async (req: Request, res: Response): Promise<any> => {
  try {
    const { startDate, endDate } = req.query;
    
    const where: any = {};
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate as string), new Date(endDate as string)]
      };
    }

    // Get all tickets with assigned users
    const tickets = await Ticket.findAll({
      where: {
        ...where,
        assignedToId: { [Op.not]: null }
      },
      include: [
        { model: User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });

    // Calculate performance metrics in memory
    const agentStats = new Map<string, {
      user: any;
      totalTickets: number;
      resolvedTickets: number;
      totalResolutionTime: number;
    }>();

    tickets.forEach(ticket => {
      const assignedTo = ticket.assignedTo;
      if (!assignedTo) return;

      const userId = assignedTo.id.toString();
      if (!agentStats.has(userId)) {
        agentStats.set(userId, {
          user: assignedTo,
          totalTickets: 0,
          resolvedTickets: 0,
          totalResolutionTime: 0
        });
      }

      const stats = agentStats.get(userId)!;
      stats.totalTickets++;

      if (ticket.status === 'resolved' && (ticket as any).resolvedAt) {
        stats.resolvedTickets++;
        const resolutionTime = (ticket as any).resolvedAt.getTime() - ticket.createdAt.getTime();
        stats.totalResolutionTime += resolutionTime;
      }
    });

    // Convert to final format
    const agentPerformance = Array.from(agentStats.values()).map(stats => ({
      assignedTo: stats.user,
      totalTickets: stats.totalTickets,
      resolvedTickets: stats.resolvedTickets,
      avgResolutionTime: stats.resolvedTickets > 0 
        ? Math.round(stats.totalResolutionTime / stats.resolvedTickets / (1000 * 60 * 60)) // Convert to hours
        : 0
    }));

    return res.json(agentPerformance);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch agent performance' });
  }
});

// Get system health
router.get('/system/health', async (req: Request, res: Response): Promise<any> => {
  try {
    // Check database connection
    const dbHealth = await User.count().then(() => 'healthy').catch(() => 'unhealthy');
    
    // Get system metrics
    const totalTickets = await Ticket.count();
    const openTickets = await Ticket.count({ where: { status: 'new' } });
    const inProgressTickets = await Ticket.count({ where: { status: 'in_progress' } });
    
    return res.json({
      database: dbHealth,
      tickets: {
        total: totalTickets,
        open: openTickets,
        inProgress: inProgressTickets
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch system health' });
  }
});

export default router;