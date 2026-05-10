// scripts/init-db.js
// Run once: node scripts/init-db.js
// This creates tables and inserts a default admin user

const { sql } = require('@vercel/postgres');
const bcrypt = require('bcryptjs');

async function main() {
  console.log('Creating tables...');

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      phone VARCHAR(20) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name VARCHAR(100) NOT NULL,
      role VARCHAR(30) NOT NULL CHECK (role IN ('admin','upozela','pouroshova_union','unit')),
      area_name VARCHAR(100),
      created_by INT REFERENCES users(id),
      created_at TIMESTAMPTZ DEFAULT NOW(),
      is_active BOOLEAN DEFAULT TRUE
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS reports (
      id SERIAL PRIMARY KEY,
      type VARCHAR(30) NOT NULL CHECK (type IN ('unit_male','unit_female','pouroshova_union','upozela')),
      submitted_by INT REFERENCES users(id) NOT NULL,
      area_name VARCHAR(100),
      report_month VARCHAR(20),
      data JSONB NOT NULL,
      submitted_at TIMESTAMPTZ DEFAULT NOW(),
      status VARCHAR(20) DEFAULT 'submitted'
    );
  `;

  console.log('Tables created.');

  // Create default admin
  const existing = await sql`SELECT id FROM users WHERE phone='01700000000'`;
  if (existing.rows.length === 0) {
    const hash = await bcrypt.hash('Admin@1234', 12);
    await sql`
      INSERT INTO users (phone, password_hash, name, role, area_name)
      VALUES ('01700000000', ${hash}, 'System Admin', 'admin', 'সদর দপ্তর')
    `;
    console.log('✅ Default admin created:');
    console.log('   Phone: 01700000000');
    console.log('   Password: Admin@1234');
    console.log('   ⚠️  Change this password immediately after first login!');
  } else {
    console.log('Admin already exists, skipping.');
  }
}

main().catch(console.error);
