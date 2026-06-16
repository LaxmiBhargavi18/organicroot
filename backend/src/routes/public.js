const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/public/products
router.get('/products', async (req, res, next) => {
  try {
    const { category, district, state, search, page = 1, limit = 24 } = req.query;

    const where = {
      isActive: true,
      farmer: { verifyStatus: 'APPROVED' }
    };

    if (category) where.category = category;
    if (district) where.farmer = { ...where.farmer, district };
    if (state) where.farmer = { ...where.farmer, state };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { nameTe: { contains: search, mode: 'insensitive' } },
        { nameHi: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        farmer: {
          include: { user: true }
        },
        reviews: {
          select: { rating: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    // Calculate average rating
    const productsWithRating = products.map(p => ({
      ...p,
      avgRating: p.reviews.length
        ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
        : null,
      reviewCount: p.reviews.length
    }));

    res.json({ products: productsWithRating });
  } catch (error) {
    next(error);
  }
});

// GET /api/public/products/:id
router.get('/products/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        farmer: { include: { user: true } },
        reviews: {
          include: { customer: true },
          orderBy: { createdAt: 'desc' },
          take: 20
        }
      }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const avgRating = product.reviews.length
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : null;

    res.json({ product: { ...product, avgRating } });
  } catch (error) {
    next(error);
  }
});

// GET /api/public/categories
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await prisma.product.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: { category: true }
    });

    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

// GET /api/public/farmers
router.get('/farmers', async (req, res, next) => {
  try {
    const { district, state } = req.query;

    const farmers = await prisma.farmer.findMany({
      where: {
        verifyStatus: 'APPROVED',
        district: district || undefined,
        state: state || undefined
      },
      include: {
        user: true,
        products: {
          where: { isActive: true },
          select: { id: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ farmers });
  } catch (error) {
    next(error);
  }
});

module.exports = router;