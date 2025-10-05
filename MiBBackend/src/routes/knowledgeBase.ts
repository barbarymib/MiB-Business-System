import express from 'express';
import { KnowledgeBase, User } from '../database/models';
import { Op } from 'sequelize';

const router = express.Router();

// Get all knowledge base articles
router.get('/', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    
    const where: any = {};
    if (category) where.category = category;
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { content: { [Op.like]: `%${search}%` } }
      ];
    }

    const articles = await KnowledgeBase.findAndCountAll({
      where,
      include: [
        { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ],
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: (Number(page) - 1) * Number(limit)
    });

    return res.json({
      articles: articles.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: articles.count,
        pages: Math.ceil(articles.count / Number(limit))
      }
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch knowledge base articles' });
  }
});

// Get article by ID
router.get('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const article = await KnowledgeBase.findByPk(req.params.id, {
      include: [
        { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });
    
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }
    
    return res.json(article);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch article' });
  }
});

// Create new article
router.post('/', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const { title, content, category, tags, createdById } = req.body;

    if (!title || !content || !createdById) {
      return res.status(400).json({ error: 'Title, content, and createdById are required' });
    }

    // Verify user exists
    const user = await User.findByPk(createdById);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const article = await KnowledgeBase.create({
      title,
      content,
      category: category || 'general',
      tags: tags || [],
      createdById,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    const articleWithCreator = await KnowledgeBase.findByPk(article.id, {
      include: [
        { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });

    return res.status(201).json(articleWithCreator);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create article' });
  }
});

// Update article
router.put('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const { title, content, category, tags } = req.body;
    
    const article = await KnowledgeBase.findByPk(req.params.id, {
      include: [
        { model: User, as: 'createdBy', attributes: ['id', 'firstName', 'lastName', 'email'] }
      ]
    });
    
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    await article.update({
      ...(title && { title }),
      ...(content && { content }),
      ...(category && { category }),
      ...(tags && { tags }),
      updatedAt: new Date()
    });

    return res.json(article);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update article' });
  }
});

// Delete article
router.delete('/:id', async (req: express.Request, res: express.Response): Promise<any> => {
  try {
    const article = await KnowledgeBase.findByPk(req.params.id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    await article.destroy();
    return res.json({ message: 'Article deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete article' });
  }
});

export default router;