import express from 'express';
import { Notification } from '../database/models';
import { Request, Response } from 'express';

const router = express.Router();

// Get all notifications
router.get('/', async (req: Request, res: Response): Promise<any> => {
  try {
    const { userId, type, isRead, page = 1, limit = 20 } = req.query;
    
    const where: any = {};
    if (userId) where.userId = userId;
    if (type) where.type = type;
    if (isRead !== undefined) where.isRead = isRead === 'true';

    const notifications = await Notification.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    return res.json({
      notifications: notifications.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: notifications.count,
        pages: Math.ceil(notifications.count / Number(limit))
      }
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Get notification by ID
router.get('/:id', async (req: Request, res: Response): Promise<any> => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    
    return res.json(notification);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch notification' });
  }
});

// Create notification
router.post('/', async (req: Request, res: Response): Promise<any> => {
  try {
    const { userId, type, title, message, data } = req.body;

    if (!userId || !type || !title || !message) {
      return res.status(400).json({ error: 'User ID, type, title, and message are required' });
    }

    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      data: data || {},
      isRead: false,
      createdAt: new Date()
    });

    return res.status(201).json(notification);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create notification' });
  }
});

// Mark notification as read
router.put('/:id/read', async (req: Request, res: Response): Promise<any> => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    await notification.update({ isRead: true });
    return res.json(notification);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// Mark all notifications as read for a user
router.put('/mark-all-read', async (req: Request, res: Response): Promise<any> => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    await Notification.update(
      { isRead: true },
      { where: { userId, isRead: false } }
    );

    return res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
});

// Delete notification
router.delete('/:id', async (req: Request, res: Response): Promise<any> => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    await notification.destroy();
    return res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete notification' });
  }
});

export default router;