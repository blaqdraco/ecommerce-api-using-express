const express = require('express');
const Joi = require('joi');
const { getDb } = require('../db/sqlite');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.use(auth());

function ensureCart(db, userId) {
  let cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(userId);
  if (!cart) {
    const info = db.prepare('INSERT INTO carts (user_id) VALUES (?)').run(userId);
    cart = { id: info.lastInsertRowid, user_id: userId };
  }
  return cart;
}

router.get('/', (req, res) => {
  const db = getDb();
  const cart = ensureCart(db, req.user.id);
  const items = db
    .prepare(`SELECT ci.id, ci.product_id, p.name, ci.quantity, p.price_cents
              FROM cart_items ci JOIN products p ON p.id = ci.product_id
              WHERE ci.cart_id = ?`)
    .all(cart.id);
  const total_cents = items.reduce((sum, i) => sum + i.price_cents * i.quantity, 0);
  res.json({ cart_id: cart.id, items, total_cents });
});

const addSchema = Joi.object({
  product_id: Joi.number().integer().required(),
  quantity: Joi.number().integer().min(1).required()
});

router.post('/items', (req, res) => {
  const { error, value } = addSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const { product_id, quantity } = value;
  const db = getDb();
  const cart = ensureCart(db, req.user.id);

  const product = db.prepare('SELECT id, stock FROM products WHERE id = ?').get(product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (product.stock < quantity) return res.status(400).json({ error: 'Insufficient stock' });

  const existing = db
    .prepare('SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?')
    .get(cart.id, product_id);

  if (existing) {
    const newQty = existing.quantity + quantity;
    if (newQty > product.stock) return res.status(400).json({ error: 'Insufficient stock' });
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(newQty, existing.id);
  } else {
    db.prepare('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)')
      .run(cart.id, product_id, quantity);
  }

  return res.status(201).json({ message: 'Item added' });
});

router.put('/items/:id', (req, res) => {
  const schema = Joi.object({ quantity: Joi.number().integer().min(1).required() });
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const { quantity } = value;
  const db = getDb();
  const cart = ensureCart(db, req.user.id);

  const item = db
    .prepare(`SELECT ci.id, ci.product_id, p.stock FROM cart_items ci JOIN products p ON p.id = ci.product_id
              WHERE ci.id = ? AND ci.cart_id = ?`)
    .get(req.params.id, cart.id);
  if (!item) return res.status(404).json({ error: 'Cart item not found' });
  if (quantity > item.stock) return res.status(400).json({ error: 'Insufficient stock' });

  db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, req.params.id);
  res.json({ message: 'Item updated' });
});

router.delete('/items/:id', (req, res) => {
  const db = getDb();
  const cart = ensureCart(db, req.user.id);
  const info = db.prepare('DELETE FROM cart_items WHERE id = ? AND cart_id = ?').run(req.params.id, cart.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Cart item not found' });
  res.status(204).send();
});

module.exports = router;
