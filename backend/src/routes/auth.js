const router = require('express').Router();
const admin = require('../config/firebase');
const { PrismaClient } = require('@prisma/client');
const { auth } = require('../middleware/auth');
const prisma = new PrismaClient();

// POST /api/auth/register
router.post('/register', auth, async (req, res, next) => {
  try {
    const { name, phone, role, language } = req.body;

    if (!name || !phone || !role) {
      return res.status(400).json({ error: 'name, phone, role are required' });
    }

    if (!['CUSTOMER', 'FARMER', 'AGENT'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { firebaseUid: req.user.uid }
    });
    if (existing) {
      return res.status(409).json({ error: 'User already registered' });
    }

    // Check if phone already taken
    const phoneExists = await prisma.user.findUnique({
      where: { phone }
    });
    if (phoneExists) {
      return res.status(409).json({ error: 'Phone already registered' });
    }

    // Create user in database
    const user = await prisma.user.create({
      data: {
        firebaseUid: req.user.uid,
        name,
        phone,
        email: req.user.email || null,
        role,
        language: language || 'en'
      }
    });

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get('/me', auth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { firebaseUid: req.user.uid },
      include: { farmer: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found. Please register.' });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/auth/language
router.patch('/language', auth, async (req, res, next) => {
  try {
    const { language } = req.body;
    await prisma.user.update({
      where: { firebaseUid: req.user.uid },
      data: { language }
    });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;