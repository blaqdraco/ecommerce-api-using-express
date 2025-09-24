const express = require('express');
const Joi = require('joi');
const { getDb } = require('../db/sqlite');
const { auth } = require('../middleware/auth');

const router = express.Router();

const productSchema = Joi.object({
  name: Joi.string().min(2).max(200).required(),
  description: Joi.string().allow('').max(2000),
  price_cents: Joi.number().integer().min(0).required(),
  stock: Joi.number().integer().min(0).required()
});

router.get('/', (req, res) => {
  const { q } = req.query;
  const db = getDb();
  let rows;
  if (q) {
    rows = db.prepare('SELECT * FROM products WHERE name LIKE ? ORDER BY id DESC').all(`%${q}%`);
  } else {
    rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all();
  }
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Product not found' });
  res.json(row);
});

router.post('/', auth('admin'), (req, res) => {
  const { error, value } = productSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const { name, description = '', price_cents, stock } = value;
  const db = getDb();
  const info = db
    .prepare('INSERT INTO products (name, description, price_cents, stock, updated_at) VALUES (?, ?, ?, ?, datetime(\'now\'))')
    .run(name, description, price_cents, stock);
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(product);
});

router.put('/:id', auth('admin'), (req, res) => {
  const { error, value } = productSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const { name, description = '', price_cents, stock } = value;
  const db = getDb();
  const info = db
    .prepare('UPDATE products SET name=?, description=?, price_cents=?, stock=?, updated_at=datetime(\'now\') WHERE id=?')
    .run(name, description, price_cents, stock, req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Product not found' });
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(product);
});

router.delete('/:id', auth('admin'), (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Product not found' });
  res.status(204).send();
});

module.exports = router;
