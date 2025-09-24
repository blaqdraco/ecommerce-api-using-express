require('dotenv').config();
const bcrypt = require('bcryptjs');
const { getDb, initDb } = require('../src/db/sqlite');

initDb();
const db = getDb();

function ensureAdmin() {
  const email = 'admin@example.com';
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (!exists) {
    const hash = bcrypt.hashSync('Admin123!', 10);
    db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run('Admin', email, hash, 'admin');
    console.log('Created admin user: admin@example.com / Admin123!');
  } else {
    console.log('Admin user already exists');
  }
}

function seedProducts() {
  const count = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
  if (count === 0) {
    const stmt = db.prepare('INSERT INTO products (name, description, price_cents, stock) VALUES (?, ?, ?, ?)');
    const products = [
      ['T-Shirt', 'Soft cotton tee', 1999, 100],
      ['Jeans', 'Blue denim jeans', 4999, 50],
      ['Sneakers', 'Comfortable sneakers', 6999, 30],
    ];
    const tx = db.transaction(() => {
      for (const p of products) stmt.run(...p);
    });
    tx();
    console.log('Seeded sample products');
  } else {
    console.log('Products already seeded');
  }
}

ensureAdmin();
seedProducts();
console.log('Seeding complete');
