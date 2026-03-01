/**
 * Seed admin default. Jalankan: node database/seed.js
 * Password default: admin123
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function seed() {
  const password_hash = await bcrypt.hash('admin123', 10);
  await db.execute(
    'INSERT INTO admin (username, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
    ['admin', password_hash]
  );
  console.log('Admin default: username=admin, password=admin123');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
