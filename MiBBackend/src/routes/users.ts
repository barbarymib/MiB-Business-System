import express from 'express';
import { body, validationResult } from 'express-validator';
import { User } from '../database/models';
import bcrypt from 'bcryptjs';

const router = express.Router();

// Get all users
router.get('/', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['firstName', 'ASC']]
    });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID
router.get('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    return res.json(user);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create new user
router.post('/', [
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['admin', 'team_member']).withMessage('Invalid role')
], async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { firstName, lastName, email, password, role = 'team_member', phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role,
      phone,
      isApproved: true,
      isActive: true
    });

    const userResponse = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] }
    });

    return res.status(201).json(userResponse);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user
router.put('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const { firstName, lastName, email, role, phone, isActive } = req.body;
    
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.update({
      ...(firstName && { firstName }),
      ...(lastName && { lastName }),
      ...(email && { email }),
      ...(role && { role }),
      ...(phone !== undefined && { phone }),
      ...(isActive !== undefined && { isActive }),
      updatedAt: new Date()
    });

    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] }
    });

    return res.json(updatedUser);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user
router.delete('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.destroy();
    return res.json({ message: 'User deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete user' });
  }
});

export default router;