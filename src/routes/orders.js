const express = require('express');
const { getDb } = require('../db/sqlite');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.use(auth());

router.post('/', (req, res) => {
  const db = getDb();
  const userId = req.user.id;

  // Get cart
  const cart = db.prepare('SELECT id FROM carts WHERE user_id = ?').get(userId);
  if (!cart) return res.status(400).json({ error: 'Cart is empty' });

  const items = db
    .prepare(`SELECT ci.product_id, ci.quantity, p.price_cents, p.stock
              FROM cart_items ci JOIN products p ON p.id = ci.product_id
              WHERE ci.cart_id = ?`)
    .all(cart.id);
  if (items.length === 0) return res.status(400).json({ error: 'Cart is empty' });

  // Validate stock
  for (const it of items) {
    if (it.stock < it.quantity) return res.status(400).json({ error: 'Insufficient stock for some items' });
  }

  const total_cents = items.reduce((sum, it) => sum + it.price_cents * it.quantity, 0);

  // Create order transaction
  const createOrder = db.transaction(() => {
    const info = db.prepare('INSERT INTO orders (user_id, total_cents, status) VALUES (?, ?, ?)')
      .run(userId, total_cents, 'paid');
    const orderId = info.lastInsertRowid;

    for (const it of items) {
      db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price_cents) VALUES (?, ?, ?, ?)')
        .run(orderId, it.product_id, it.quantity, it.price_cents);
      db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?')
        .run(it.quantity, it.product_id);
    }

    // Clear cart
    db.prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cart.id);
    return orderId;
  });

  const orderId = createOrder();
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);
  res.status(201).json({ order, items: orderItems });
});

router.get('/', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  res.json({ order, items });
});

module.exports = router;
