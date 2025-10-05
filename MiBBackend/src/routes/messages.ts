import express from 'express';
import { body, validationResult } from 'express-validator';
import { Message, User } from '../database/models';
import { Op } from 'sequelize';

const router = express.Router();

// Get messages with filters
router.get('/', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const { senderId, receiverId, type, isBroadcast, page = 1, limit = 20 } = req.query;
    
    const where: any = {};
    if (senderId) where.senderId = senderId;
    if (receiverId) where.receiverId = receiverId;
    if (type) where.type = type;
    if (isBroadcast) where.isBroadcast = isBroadcast === 'true';

    const messages = await Message.findAndCountAll({
      where,
      include: [
        { model: User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'receiver', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ],
      order: [['createdAt', 'ASC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    return res.json({
      messages: messages.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: messages.count,
        pages: Math.ceil(messages.count / Number(limit))
      }
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Get message by ID
router.get('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const message = await Message.findByPk(req.params.id, {
      include: [
        { model: User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'receiver', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    return res.json(message);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch message' });
  }
});

// Create new message
router.post('/', [
  body('content').notEmpty().withMessage('Content is required'),
  body('senderId').isInt().withMessage('Sender ID is required'),
  body('type').optional().isIn(['text', 'image', 'file']).withMessage('Invalid message type')
], async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content, senderId, receiverId, type = 'text', fileUrl, isBroadcast = false, broadcastGroup } = req.body;

    // Verify sender exists
    const sender = await User.findByPk(senderId);
    if (!sender) {
      return res.status(404).json({ error: 'Sender not found' });
    }

    // Verify receiver exists if provided
    if (receiverId) {
      const receiver = await User.findByPk(receiverId);
      if (!receiver) {
        return res.status(404).json({ error: 'Receiver not found' });
      }
    }

    const message = await Message.create({
      content,
      senderId,
      receiverId: receiverId || null,
      type,
      fileUrl: fileUrl || null,
      isBroadcast,
      broadcastGroup: broadcastGroup || null,
      isRead: false,
      createdAt: new Date()
    });

    const messageWithRelations = await Message.findByPk(message.id, {
      include: [
        { model: User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'receiver', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });

    return res.status(201).json(messageWithRelations);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create message' });
  }
});

// Update message
router.put('/:id', [
  body('content').optional().notEmpty().withMessage('Content cannot be empty'),
  body('isRead').optional().isBoolean().withMessage('isRead must be a boolean'),
  body('readAt').optional().isISO8601().withMessage('Invalid readAt timestamp')
], async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content, isRead, readAt } = req.body;
    const message = await Message.findByPk(req.params.id);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Update allowed fields
    if (content !== undefined) message.content = content;
    if (isRead !== undefined) message.isRead = isRead;
    if (readAt !== undefined) message.readAt = readAt;

    await message.save();

    const updatedMessage = await Message.findByPk(message.id, {
      include: [
        { model: User, as: 'sender', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: User, as: 'receiver', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });

    return res.json(updatedMessage);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update message' });
  }
});

// Delete message
router.delete('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const message = await Message.findByPk(req.params.id);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    await message.destroy();
    return res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete message' });
  }
});

export default router;