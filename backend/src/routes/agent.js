const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { auth, requireRole } = require('../middleware/auth');
const prisma = new PrismaClient();

// POST /api/agent/verify-code
// Check if agent code is valid
router.post('/verify-code', async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ error: 'Code is required' });
    }

    const agentCode = await prisma.agentCode.findUnique({
      where: { code },
      include: { agent: true }
    });

    if (!agentCode) {
      return res.status(404).json({ error: 'Invalid access code' });
    }

    res.json({
      valid: true,
      isUsed: agentCode.isUsed,
      hasAgent: !!agentCode.agentId
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/agent/register
// Register agent with access code
router.post('/register', auth, async (req, res, next) => {
  try {
    const { code, name, phone } = req.body;

    if (!code || !name || !phone) {
      return res.status(400).json({ error: 'code, name, phone are required' });
    }

    // Check code exists
    const agentCode = await prisma.agentCode.findUnique({
      where: { code }
    });
    if (!agentCode) {
      return res.status(404).json({ error: 'Invalid access code' });
    }
    if (agentCode.isUsed) {
      return res.status(409).json({ error: 'Code already used' });
    }

    // Check phone not taken
    const phoneExists = await prisma.user.findUnique({
      where: { phone }
    });
    if (phoneExists) {
      return res.status(409).json({ error: 'Phone already registered' });
    }

    // Create agent user
    const user = await prisma.user.create({
      data: {
        firebaseUid: req.user.uid,
        name,
        phone,
        email: req.user.email || null,
        role: 'AGENT'
      }
    });

    // Link code to agent
    await prisma.agentCode.update({
      where: { code },
      data: { agentId: user.id, isUsed: true }
    });

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

// GET /api/agent/dashboard
router.get('/dashboard', auth, requireRole('AGENT'), async (req, res, next) => {
  try {
    const pendingCount = await prisma.verifyRequest.count({
      where: { status: 'pending' }
    });

    const approvedCount = await prisma.farmer.count({
      where: { verifiedById: req.dbUser.id, verifyStatus: 'APPROVED' }
    });

    const groupsCount = await prisma.farmerGroup.count({
      where: { agentId: req.dbUser.id }
    });

    const groupFarmersCount = await prisma.farmer.count({
      where: { group: { agentId: req.dbUser.id } }
    });

    const recentRequests = await prisma.verifyRequest.findMany({
      include: {
        farmer: { include: { user: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 15
    });

    res.json({
      stats: {
        pendingVerifications: pendingCount,
        farmersApproved: approvedCount,
        groupsCreated: groupsCount,
        groupFarmers: groupFarmersCount
      },
      recentRequests
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/agent/verifications
router.get('/verifications', auth, requireRole('AGENT'), async (req, res, next) => {
  try {
    const { district, state, status } = req.query;

    const requests = await prisma.verifyRequest.findMany({
      where: {
        status: status || 'pending',
        farmer: {
          district: district || undefined,
          state: state || undefined
        }
      },
      include: {
        farmer: { include: { user: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ requests });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/agent/verifications/:id/decide
router.patch('/verifications/:id/decide', auth, requireRole('AGENT'), async (req, res, next) => {
  try {
    const { decision, notes } = req.body;

    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ error: 'decision must be approved or rejected' });
    }

    const request = await prisma.verifyRequest.findUnique({
      where: { id: req.params.id }
    });
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Update verification request
    await prisma.verifyRequest.update({
      where: { id: req.params.id },
      data: {
        status: decision,
        agentId: req.dbUser.id,
        agentNotes: notes || null
      }
    });

    // Update farmer status
    await prisma.farmer.update({
      where: { id: request.farmerId },
      data: {
        verifyStatus: decision === 'approved' ? 'APPROVED' : 'REJECTED',
        verifiedById: req.dbUser.id,
        verifiedAt: new Date()
      }
    });

    res.json({ success: true, decision });
  } catch (error) {
    next(error);
  }
});

// GET /api/agent/cert-review
router.get('/cert-review', auth, requireRole('AGENT'), async (req, res, next) => {
  try {
    const farmers = await prisma.farmer.findMany({
      where: {
        verifyMethod: 'CERTIFICATE',
        verifyStatus: 'PENDING'
      },
      include: { user: true },
      orderBy: { createdAt: 'asc' }
    });

    res.json({ farmers });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/agent/cert-review/:farmerId
router.patch('/cert-review/:farmerId', auth, requireRole('AGENT'), async (req, res, next) => {
  try {
    const { decision, notes } = req.body;

    if (!['APPROVED', 'REJECTED'].includes(decision)) {
      return res.status(400).json({ error: 'decision must be APPROVED or REJECTED' });
    }

    await prisma.farmer.update({
      where: { id: req.params.farmerId },
      data: {
        verifyStatus: decision,
        verifiedById: req.dbUser.id,
        verifiedAt: new Date()
      }
    });

    res.json({ success: true, decision });
  } catch (error) {
    next(error);
  }
});

// POST /api/agent/groups
router.post('/groups', auth, requireRole('AGENT'), async (req, res, next) => {
  try {
    const { name, district, state } = req.body;

    if (!name || !district || !state) {
      return res.status(400).json({ error: 'name, district, state are required' });
    }

    const group = await prisma.farmerGroup.create({
      data: {
        name,
        district,
        state,
        agentId: req.dbUser.id
      }
    });

    res.json({ success: true, group });
  } catch (error) {
    next(error);
  }
});

// GET /api/agent/groups
router.get('/groups', auth, requireRole('AGENT'), async (req, res, next) => {
  try {
    const groups = await prisma.farmerGroup.findMany({
      where: { agentId: req.dbUser.id },
      include: { farmers: { include: { user: true } } },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ groups });
  } catch (error) {
    next(error);
  }
});

// POST /api/agent/groups/:groupId/farmers
router.post('/groups/:groupId/farmers', auth, requireRole('AGENT'), async (req, res, next) => {
  try {
    const { name, phone, village, pincode, upiId } = req.body;

    if (!name || !phone || !village || !pincode) {
      return res.status(400).json({ error: 'name, phone, village, pincode are required' });
    }

    const group = await prisma.farmerGroup.findUnique({
      where: { id: req.params.groupId }
    });
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Check phone not taken
    const phoneExists = await prisma.user.findUnique({
      where: { phone }
    });
    if (phoneExists) {
      return res.status(409).json({ error: 'Phone already registered' });
    }

    // Create user for farmer
    const user = await prisma.user.create({
      data: {
        firebaseUid: `group_${Date.now()}_${phone}`,
        name,
        phone,
        role: 'FARMER'
      }
    });

    // Create farmer profile — auto approved
    const farmer = await prisma.farmer.create({
      data: {
        userId: user.id,
        village,
        district: group.district,
        state: group.state,
        pincode,
        verifyStatus: 'APPROVED',
        verifyMethod: 'GROUP',
        verifiedById: req.dbUser.id,
        verifiedAt: new Date(),
        groupId: group.id,
        upiId: upiId || null
      }
    });

    res.json({ success: true, user, farmer });
  } catch (error) {
    next(error);
  }
});

module.exports = router;