import express from 'express';
import { body, validationResult } from 'express-validator';
import { Ticket, User, Customer } from '../database/models';

const router = express.Router();

// Get all tickets with filters
router.get('/', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const { status, priority, assignedToId, createdById, page = 1, limit = 20 } = req.query;
    
    const where: any = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignedToId) where.assignedToId = assignedToId;
    if (createdById) where.createdById = createdById;

    const tickets = await Ticket.findAndCountAll({
      where,
      include: [
        { model: User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ],
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    return res.json({
      tickets: tickets.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: tickets.count,
        pages: Math.ceil(tickets.count / Number(limit))
      }
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

// Get ticket by ID
router.get('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const ticket = await Ticket.findByPk(req.params.id, {
      include: [
        { model: User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    return res.json(ticket);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch ticket' });
  }
});

// Create new ticket
router.post('/', [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('clientName').notEmpty().withMessage('Client name is required'),
  body('clientPhone').notEmpty().withMessage('Client phone is required'),
  body('clientLocation').notEmpty().withMessage('Client location is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority')
], async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, clientName, clientPhone, clientLocation, priority = 'medium', createdById } = req.body;

    const ticket = await Ticket.create({
      title,
      description,
      clientName,
      clientPhone,
      clientLocation,
      priority,
      status: 'new',
      createdById: createdById || 1, // Default to user 1 if not provided
      createdAt: new Date(),
      updatedAt: new Date()
    });

    const ticketWithRelations = await Ticket.findByPk(ticket.id, {
      include: [
        { model: User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });

    return res.status(201).json(ticketWithRelations);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create ticket' });
  }
});

// Update ticket
router.put('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const { status, priority, assignedToId, title, description } = req.body;
    
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    await ticket.update({
      ...(status && { status }),
      ...(priority && { priority }),
      ...(assignedToId !== undefined && { assignedToId }),
      ...(title && { title }),
      ...(description && { description }),
      updatedAt: new Date()
    });

    const updatedTicket = await Ticket.findByPk(ticket.id, {
      include: [
        { model: User, as: 'assignedTo', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });

    return res.json(updatedTicket);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update ticket' });
  }
});

// Delete ticket
router.delete('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    await ticket.destroy();
    return res.json({ message: 'Ticket deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete ticket' });
  }
});

export default router;