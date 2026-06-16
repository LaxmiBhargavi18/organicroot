const admin = require('../config/firebase');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Verify Firebase token
async function auth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = header.split(' ')[1];
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Check role
function requireRole(...roles) {
  return async (req, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { firebaseUid: req.user.uid }
      });
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      if (!roles.includes(user.role)) {
        return res.status(403).json({ error: 'Access denied' });
      }
      req.dbUser = user;
      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = { auth, requireRole };