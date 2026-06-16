const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { auth, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');
const prisma = new PrismaClient();

// POST /api/farmer/profile
router.post('/profile', auth, requireRole('FARMER'), upload.single('certFile'), async (req, res, next) => {
  try {
    const existing = await prisma.farmer.findUnique({
      where: { userId: req.dbUser.id }
    });
    if (existing) {
      return res.status(409).json({ error: 'Farmer profile already exists' });
    }

    const {
      village, mandal, district, state, pincode,
      lat, lng, certType, certNumber,
      verifyMethod, bankName, bankAccount,
      bankIfsc, upiId
    } = req.body;

    if (!village || !district || !state || !pincode) {
      return res.status(400).json({ error: 'village, district, state, pincode are required' });
    }

    const certFile = req.file ? req.file.filename : null;

    // Set verify status based on method
    let verifyStatus = 'PENDING';
    if (verifyMethod === 'AGENT_VISIT') {
      verifyStatus = 'AGENT_REQUESTED';
    }

    const farmer = await prisma.farmer.create({
      data: {
        userId: req.dbUser.id,
        village, 
        mandal,
        district, 
        state, 
        pincode,
        lat: lat ? parseFloat(lat) : null,
        lng: lng ? parseFloat(lng) : null,
        certType, 
        certNumber, 
        certFile,
        verifyStatus,
        verifyMethod,
        bankName, 
        bankAccount, 
        bankIfsc, 
        upiId
      }
    });

    // If agent visit requested, create verification request
    if (verifyMethod === 'AGENT_VISIT') {
      await prisma.verifyRequest.create({
        data: { farmerId: farmer.id }
      });
    }

    res.json({ success: true, farmer });
  } catch (error) {
    next(error);
  }
});

// GET /api/farmer/profile
router.get('/profile', auth, requireRole('FARMER'), async (req, res, next) => {
  try {
    const farmer = await prisma.farmer.findUnique({
      where: { userId: req.dbUser.id },
      include: { user: true, group: true }
    });
    if (!farmer) {
      return res.status(404).json({ error: 'Farmer profile not found' });
    }
    res.json({ farmer });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/farmer/profile
router.patch('/profile', auth, requireRole('FARMER'), async (req, res, next) => {
  try {
    const { bankName, bankAccount, bankIfsc, upiId, village, mandal, district, state, pincode } = req.body;
    const farmer = await prisma.farmer.update({
      where: { userId: req.dbUser.id },
      data: { bankName, bankAccount, bankIfsc, upiId, village, mandal, district, state, pincode }
    });
    res.json({ success: true, farmer });
  } catch (error) {
    next(error);
  }
});

// POST /api/farmer/products
router.post('/products', auth, requireRole('FARMER'), upload.single('image'), async (req, res, next) => {
  try {
    const farmer = await prisma.farmer.findUnique({
      where: { userId: req.dbUser.id }
    });
    if (!farmer) {
      return res.status(404).json({ error: 'Complete farmer profile first' });
    }
    if (farmer.verifyStatus !== 'APPROVED') {
      return res.status(403).json({ error: 'Your account is not verified yet' });
    }

    const {
      name, nameTe, nameHi, nameTa,
      category, description,
      pricePerKg, stockKg, unit,
      harvestDate, shelfLife
    } = req.body;

    if (!name || !category || !pricePerKg || !stockKg) {
      return res.status(400).json({ error: 'name, category, pricePerKg, stockKg are required' });
    }

    const image = req.file ? req.file.filename : null;

    const product = await prisma.product.create({
      data: {
        farmerId: farmer.id,
        name, nameTe, nameHi, nameTa,
        category, description,
        pricePerKg: parseFloat(pricePerKg),
        stockKg: parseFloat(stockKg),
        unit: unit || 'kg',
        harvestDate: harvestDate ? new Date(harvestDate) : null,
        shelfLife,
        image
      }
    });

    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
});

// GET /api/farmer/products
router.get('/products', auth, requireRole('FARMER'), async (req, res, next) => {
  try {
    const farmer = await prisma.farmer.findUnique({
      where: { userId: req.dbUser.id }
    });
    if (!farmer) {
      return res.status(404).json({ error: 'Farmer profile not found' });
    }

    const products = await prisma.product.findMany({
      where: { farmerId: farmer.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ products });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/farmer/products/:id
router.patch('/products/:id', auth, requireRole('FARMER'), async (req, res, next) => {
  try {
    const farmer = await prisma.farmer.findUnique({
      where: { userId: req.dbUser.id }
    });

    const product = await prisma.product.findFirst({
      where: { id: req.params.id, farmerId: farmer.id }
    });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const { name, category, description, pricePerKg, stockKg, isActive } = req.body;

    const updated = await prisma.product.update({
      where: { id: req.params.id },
      data: { name, category, description,
        pricePerKg: pricePerKg ? parseFloat(pricePerKg) : undefined,
        stockKg: stockKg ? parseFloat(stockKg) : undefined,
        isActive
      }
    });

    res.json({ success: true, product: updated });
  } catch (error) {
    next(error);
  }
});

// GET /api/farmer/dashboard
router.get('/dashboard', auth, requireRole('FARMER'), async (req, res, next) => {
  try {
    const farmer = await prisma.farmer.findUnique({
      where: { userId: req.dbUser.id }
    });
    if (!farmer) {
      return res.status(404).json({ error: 'Farmer profile not found' });
    }

    const totalProducts = await prisma.product.count({
      where: { farmerId: farmer.id, isActive: true }
    });

    const totalOrders = await prisma.orderItem.count({
      where: { farmerId: farmer.id }
    });

    const revenue = await prisma.orderItem.aggregate({
      where: { farmerId: farmer.id },
      _sum: { subtotal: true }
    });

    const recentOrders = await prisma.orderItem.findMany({
      where: { farmerId: farmer.id },
      include: {
        order: { include: { customer: true } },
        product: true
      },
      orderBy: { order: { createdAt: 'desc' } },
      take: 10
    });

    const transactions = await prisma.transaction.findMany({
      where: { farmerId: farmer.id },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    res.json({
      farmer,
      stats: {
        totalProducts,
        totalOrders,
        totalRevenue: revenue._sum.subtotal || 0
      },
      recentOrders,
      transactions
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;