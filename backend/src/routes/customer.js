const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { auth, requireRole } = require('../middleware/auth');
const prisma = new PrismaClient();

// POST /api/customer/orders
router.post('/orders', auth, requireRole('CUSTOMER'), async (req, res, next) => {
  try {
    const { items, deliveryAddress, deliveryLat, deliveryLng, paymentMethod, notes } = req.body;

    if (!items || !items.length || !deliveryAddress) {
      return res.status(400).json({ error: 'items and deliveryAddress are required' });
    }

    // Validate all items and calculate total
    let totalAmount = 0;
    const itemDetails = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { farmer: true }
      });

      if (!product) {
        return res.status(404).json({ error: `Product not found: ${item.productId}` });
      }
      if (!product.isActive) {
        return res.status(400).json({ error: `Product is no longer available: ${product.name}` });
      }
      if (product.stockKg < item.quantityKg) {
        return res.status(400).json({ 
          error: `Not enough stock for ${product.name}. Available: ${product.stockKg} kg` 
        });
      }

      const subtotal = product.pricePerKg * item.quantityKg;
      totalAmount += subtotal;
      itemDetails.push({ product, subtotal, quantityKg: item.quantityKg });
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        customerId: req.dbUser.id,
        totalAmount,
        deliveryAddress,
        deliveryLat: deliveryLat ? parseFloat(deliveryLat) : null,
        deliveryLng: deliveryLng ? parseFloat(deliveryLng) : null,
        paymentMethod: paymentMethod || 'upi',
        notes: notes || null,
        items: {
          create: itemDetails.map(({ product, subtotal, quantityKg }) => ({
            productId: product.id,
            farmerId: product.farmerId,
            quantityKg,
            pricePerKg: product.pricePerKg,
            subtotal
          }))
        }
      }
    });

    // Deduct stock and create transactions
    for (const { product, subtotal, quantityKg } of itemDetails) {
      // Deduct stock
      await prisma.product.update({
        where: { id: product.id },
        data: { stockKg: { decrement: quantityKg } }
      });

      // Create farmer transaction
      await prisma.transaction.create({
        data: {
          orderId: order.id,
          farmerId: product.farmerId,
          amount: subtotal,
          type: 'sale',
          status: 'pending'
        }
      });
    }

    // Create initial tracking event
    await prisma.trackingEvent.create({
      data: {
        orderId: order.id,
        status: 'PLACED',
        description: 'Order placed successfully'
      }
    });

    // Generate UPI link
    const upiLink = `upi://pay?pa=organicroot@upi&pn=OrganicRoot&am=${totalAmount}&tn=Order_${order.id.slice(0, 8)}`;

    res.json({ success: true, order, upiLink });
  } catch (error) {
    next(error);
  }
});

// GET /api/customer/orders
router.get('/orders', auth, requireRole('CUSTOMER'), async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { customerId: req.dbUser.id },
      include: {
        items: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ orders });
  } catch (error) {
    next(error);
  }
});

// GET /api/customer/orders/:id
router.get('/orders/:id', auth, requireRole('CUSTOMER'), async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        items: {
          include: {
            product: true,
            farmer: { include: { user: true } }
          }
        },
        tracking: { orderBy: { createdAt: 'asc' } }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    if (order.customerId !== req.dbUser.id) {
      return res.status(403).json({ error: 'Not your order' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/customer/orders/:id/pay
router.patch('/orders/:id/pay', auth, requireRole('CUSTOMER'), async (req, res, next) => {
  try {
    const { txnId } = req.body;

    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: {
        paymentStatus: 'PAID',
        txnId: txnId || `TXN_${Date.now()}`,
        status: 'CONFIRMED'
      }
    });

    // Add tracking event
    await prisma.trackingEvent.create({
      data: {
        orderId: order.id,
        status: 'CONFIRMED',
        description: 'Payment confirmed'
      }
    });

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/customer/orders/:id/status
router.patch('/orders/:id/status', auth, async (req, res, next) => {
  try {
    const { status, lat, lng, description } = req.body;
    const validStatuses = ['CONFIRMED', 'PACKED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status }
    });

    // Add tracking event
    await prisma.trackingEvent.create({
      data: {
        orderId: order.id,
        status,
        lat: lat ? parseFloat(lat) : null,
        lng: lng ? parseFloat(lng) : null,
        description: description || `Order ${status.toLowerCase()}`
      }
    });

    // If delivered, complete transactions
    if (status === 'DELIVERED') {
      await prisma.transaction.updateMany({
        where: { orderId: order.id },
        data: { status: 'completed' }
      });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
});

// POST /api/customer/reviews
router.post('/reviews', auth, requireRole('CUSTOMER'), async (req, res, next) => {
  try {
    const { orderId, productId, rating, comment } = req.body;

    if (!orderId || !productId || !rating) {
      return res.status(400).json({ error: 'orderId, productId, rating are required' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check order belongs to customer
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    });

    if (!order || order.customerId !== req.dbUser.id) {
      return res.status(403).json({ error: 'Not your order' });
    }
    if (order.status !== 'DELIVERED') {
      return res.status(400).json({ error: 'Can only review delivered orders' });
    }

    // Check product was in order
    const orderItem = order.items.find(i => i.productId === productId);
    if (!orderItem) {
      return res.status(404).json({ error: 'Product not in this order' });
    }

    // Check not already reviewed
    const existing = await prisma.review.findFirst({
      where: { orderId, productId, customerId: req.dbUser.id }
    });
    if (existing) {
      return res.status(409).json({ error: 'Already reviewed this product' });
    }

    const review = await prisma.review.create({
      data: {
        orderId,
        productId,
        customerId: req.dbUser.id,
        farmerId: orderItem.farmerId,
        rating: parseInt(rating),
        comment: comment || null
      }
    });

    res.json({ success: true, review });
  } catch (error) {
    next(error);
  }
});

module.exports = router;