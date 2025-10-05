import express from 'express';
import { body, validationResult } from 'express-validator';
import { Customer } from '../database/models';
import { Op } from 'sequelize';

const router = express.Router();

// Get all customers
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    
    const where: any = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } }
      ];
    }

    const customers = await Customer.findAndCountAll({
      where,
      order: [['name', 'ASC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    res.json({
      customers: customers.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: customers.count,
        pages: Math.ceil(customers.count / Number(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// Get customer by ID
router.get('/:id', async (req: express.Request, res: express.Response) => {
  try {
    const customer = await Customer.findByPk(req.params.id);
    
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    return res.json(customer);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch customer' });
  }
});

// Create new customer
router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').optional().isMobilePhone('any').withMessage('Valid phone number required')
], async (req: express.Request, res: express.Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, phone, address, company } = req.body;

    // Check if customer already exists
    const existingCustomer = await Customer.findOne({ where: { email } });
    if (existingCustomer) {
      return res.status(400).json({ error: 'Customer already exists' });
    }

    const customer = await Customer.create({
      name,
      email,
      phone,
      address,
      company,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return res.status(201).json(customer);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create customer' });
  }
});

// Update customer
router.put('/:id', async (req: express.Request, res: express.Response) => {
  try {
    const { name, email, phone, address, company } = req.body;
    
    const customer = await Customer.findByPk(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    await customer.update({
      ...(name && { name }),
      ...(email && { email }),
      ...(phone !== undefined && { phone }),
      ...(address !== undefined && { address }),
      ...(company !== undefined && { company }),
      updatedAt: new Date()
    });

    return res.json(customer);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update customer' });
  }
});

// Delete customer
router.delete('/:id', async (req: express.Request, res: express.Response) => {
  try {
    const customer = await Customer.findByPk(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    await customer.destroy();
    return res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete customer' });
  }
});

export default router;