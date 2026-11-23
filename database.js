/**
 * GAZZANO FONETECH - RELATIONAL DATABASE MODULE (SQLite Native)
 * Armazenamento persistente de Contas, Produtos e Pedidos em disco.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'gazzano.db');

// Garante que a pasta data/ existe
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let db = null;
let useSQLite = true;

try {
  const { DatabaseSync } = require('node:sqlite');
  db = new DatabaseSync(DB_PATH);
  // Otimizações de performance e integridade referencial SQLite
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
} catch (e) {
  console.warn('node:sqlite indisponível, utilizando fallback em memória/JSON:', e.message);
  useSQLite = false;
}

/**
 * Cria as tabelas relacionais do sistema se não existirem
 */
function initDatabase() {
  if (!useSQLite || !db) return;

  // 1. Tabela de Usuários / Contas
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      password_hash TEXT NOT NULL,
      cep TEXT,
      street TEXT,
      number TEXT,
      neighborhood TEXT,
      city TEXT,
      state TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 2. Tabela de Sessões / Tokens de Autenticação
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // 3. Tabela de Produtos do Catálogo
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subtitle TEXT,
      category TEXT NOT NULL,
      badge TEXT,
      badge_type TEXT,
      original_price REAL,
      price REAL NOT NULL,
      wholesale_price REAL NOT NULL,
      wholesale_min_qty INTEGER DEFAULT 5,
      installments TEXT,
      pix_discount_percent REAL DEFAULT 10,
      rating REAL DEFAULT 5.0,
      reviews_count INTEGER DEFAULT 1,
      stock INTEGER DEFAULT 10,
      featured INTEGER DEFAULT 1,
      sku TEXT,
      hero_image TEXT,
      images_json TEXT,
      colors_json TEXT,
      specs_json TEXT,
      description TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 4. Tabela de Pedidos
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      user_name TEXT NOT NULL,
      user_email TEXT,
      user_phone TEXT NOT NULL,
      address TEXT NOT NULL,
      subtotal REAL NOT NULL,
      discount REAL DEFAULT 0,
      shipping_cost REAL DEFAULT 0,
      total REAL NOT NULL,
      payment TEXT NOT NULL,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'Enviado no WhatsApp',
      items_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  seedInitialData();
}

/**
 * Popula o banco com os dados iniciais caso esteja vazio
 */
function seedInitialData() {
  if (!useSQLite || !db) return;

  // Verifica se a tabela de usuários já tem registros
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    console.log('📦 Inicializando banco com contas padrão da Gazzano Fonetech...');
    const now = new Date().toISOString();
    const defaultPasswordHash = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9'; // admin123

    const insertUser = db.prepare(`
      INSERT INTO users (id, name, email, phone, role, password_hash, cep, street, number, neighborhood, city, state, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Conta Admin do Dono
    insertUser.run(
      'usr_admin_master',
      'Administrador Gazzano',
      'admin@gazzanofonetech.com.br',
      '(16) 99446-3387',
      'admin',
      defaultPasswordHash,
      '14010-000',
      'Rua General Osório',
      '550',
      'Centro',
      'Ribeirão Preto',
      'SP',
      now,
      now
    );

    // Conta Demonstrativa Lojista / Atacado
    insertUser.run(
      'usr_demo_wholesale',
      'Carlos Tech Celulares',
      'lojista@teste.com',
      '(16) 99888-7777',
      'wholesale',
      defaultPasswordHash,
      '14400-000',
      'Av. Brasil',
      '1200',
      'Vila Nova',
      'Franca',
      'SP',
      now,
      now
    );

    // Conta Demonstrativa Cliente / Varejo
    insertUser.run(
      'usr_demo_customer',
      'Mariana Silva',
      'cliente@teste.com',
      '(16) 99111-2222',
      'customer',
      defaultPasswordHash,
      '14085-000',
      'Rua Florêncio de Abreu',
      '310',
      'Centro',
      'Ribeirão Preto',
      'SP',
      now,
      now
    );
    console.log('✓ 3 contas iniciais inseridas com sucesso!');
  }

  // Verifica se a tabela de produtos já tem itens
  const prodCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  if (prodCount === 0) {
    console.log('📦 Inserindo catálogo inicial de produtos no banco SQLite...');
    try {
      const { PRODUCTS } = require('./assets/js/products.js');
      if (Array.isArray(PRODUCTS) && PRODUCTS.length > 0) {
        const insertProduct = db.prepare(`
          INSERT INTO products (
            id, name, subtitle, category, badge, badge_type, original_price, price,
            wholesale_price, wholesale_min_qty, installments, pix_discount_percent,
            rating, reviews_count, stock, featured, sku, hero_image, images_json,
            colors_json, specs_json, description, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const now = new Date().toISOString();
        for (const p of PRODUCTS) {
          insertProduct.run(
            p.id,
            p.name,
            p.subtitle || '',
            p.category,
            p.badge || '',
            p.badgeType || 'quality',
            p.originalPrice || p.price,
            p.price,
            p.wholesalePrice || p.price,
            p.wholesaleMinQty || 5,
            p.installments || '',
            p.pixDiscountPercent || 10,
            p.rating || 5.0,
            p.reviewsCount || 1,
            p.stock || 10,
            p.featured ? 1 : 0,
            p.sku || '',
            p.heroImage || '',
            JSON.stringify(p.images || [p.heroImage]),
            JSON.stringify(p.colors || [{ name: 'Preto', hex: '#171717', inStock: true }]),
            JSON.stringify(p.specs || {}),
            p.description || '',
            now,
            now
          );
        }
        console.log(`✓ ${PRODUCTS.length} produtos inseridos no SQLite!`);
      }
    } catch (e) {
      console.warn('Aviso ao carregar produtos padrão:', e.message);
    }
  }
}

/* ==========================================================================
   OPERAÇÕES DE USUÁRIOS
   ========================================================================== */

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    address: {
      cep: row.cep || '',
      street: row.street || '',
      number: row.number || '',
      neighborhood: row.neighborhood || '',
      city: row.city || '',
      state: row.state || ''
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function getUserByEmail(email) {
  if (!email) return null;
  const row = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
  return row || null;
}

function getUserById(id) {
  if (!id) return null;
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  return sanitizeUser(row);
}

function createUser({ id, name, email, phone, role, passwordHash, address }) {
  const now = new Date().toISOString();
  const userId = id || 'usr_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
  const addr = address || {};

  db.prepare(`
    INSERT INTO users (id, name, email, phone, role, password_hash, cep, street, number, neighborhood, city, state, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    name.trim(),
    email.trim().toLowerCase(),
    phone.trim(),
    role || 'customer',
    passwordHash,
    addr.cep || '',
    addr.street || '',
    addr.number || '',
    addr.neighborhood || '',
    addr.city || '',
    addr.state || '',
    now,
    now
  );

  return getUserById(userId);
}

function updateUserProfile(id, { name, phone, address }) {
  const now = new Date().toISOString();
  const addr = address || {};

  db.prepare(`
    UPDATE users SET
      name = COALESCE(?, name),
      phone = COALESCE(?, phone),
      cep = ?,
      street = ?,
      number = ?,
      neighborhood = ?,
      city = ?,
      state = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    name ? name.trim() : null,
    phone ? phone.trim() : null,
    addr.cep || '',
    addr.street || '',
    addr.number || '',
    addr.neighborhood || '',
    addr.city || '',
    addr.state || '',
    now,
    id
  );

  return getUserById(id);
}

function updateUserPassword(id, newPasswordHash) {
  const now = new Date().toISOString();
  db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(newPasswordHash, now, id);
  return true;
}

function updateUserRole(id, newRole) {
  const now = new Date().toISOString();
  db.prepare('UPDATE users SET role = ?, updated_at = ? WHERE id = ?').run(newRole, now, id);
  return getUserById(id);
}

function deleteUser(id) {
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  return true;
}

function getAllUsers() {
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
  return rows.map(sanitizeUser);
}

/* ==========================================================================
   OPERAÇÕES DE SESSÃO (TOKENS)
   ========================================================================== */

function createSession(userId, hours = 72) {
  const crypto = require('crypto');
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + hours * 3600 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (token, user_id, expires_at, created_at)
    VALUES (?, ?, ?, ?)
  `).run(token, userId, expiresAt, now.toISOString());

  return { token, expiresAt };
}

function getSession(token) {
  if (!token) return null;
  const now = new Date().toISOString();
  const row = db.prepare(`
    SELECT s.*, u.id as u_id, u.name, u.email, u.phone, u.role, u.cep, u.street, u.number, u.neighborhood, u.city, u.state, u.created_at as u_created
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.token = ? AND s.expires_at > ?
  `).get(token, now);

  if (!row) return null;

  return {
    token: row.token,
    expiresAt: row.expires_at,
    user: {
      id: row.u_id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: row.role,
      address: {
        cep: row.cep || '',
        street: row.street || '',
        number: row.number || '',
        neighborhood: row.neighborhood || '',
        city: row.city || '',
        state: row.state || ''
      },
      createdAt: row.u_created
    }
  };
}

function deleteSession(token) {
  if (!token) return;
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

/* ==========================================================================
   OPERAÇÕES DE PRODUTOS
   ========================================================================== */

function formatProductRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle || '',
    category: row.category,
    badge: row.badge || '',
    badgeType: row.badge_type || 'quality',
    originalPrice: row.original_price,
    price: row.price,
    wholesalePrice: row.wholesale_price,
    wholesaleMinQty: row.wholesale_min_qty,
    installments: row.installments || '',
    pixDiscountPercent: row.pix_discount_percent,
    rating: row.rating,
    reviewsCount: row.reviews_count,
    stock: row.stock,
    featured: Boolean(row.featured),
    sku: row.sku || '',
    heroImage: row.hero_image,
    images: row.images_json ? JSON.parse(row.images_json) : [row.hero_image],
    colors: row.colors_json ? JSON.parse(row.colors_json) : [],
    specs: row.specs_json ? JSON.parse(row.specs_json) : {},
    description: row.description || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function getAllProducts() {
  const rows = db.prepare('SELECT * FROM products ORDER BY featured DESC, created_at DESC').all();
  return rows.map(formatProductRow);
}

function getProductById(id) {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  return formatProductRow(row);
}

function createProduct(p) {
  const now = new Date().toISOString();
  const id = p.id || 'prod_' + Date.now().toString(36);
  const sku = p.sku || 'GZ-' + Math.floor(1000 + Math.random() * 9000);

  db.prepare(`
    INSERT INTO products (
      id, name, subtitle, category, badge, badge_type, original_price, price,
      wholesale_price, wholesale_min_qty, installments, pix_discount_percent,
      rating, reviews_count, stock, featured, sku, hero_image, images_json,
      colors_json, specs_json, description, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    p.name,
    p.subtitle || '',
    p.category || 'audio',
    p.badge || '',
    p.badgeType || 'quality',
    p.originalPrice || p.price,
    p.price,
    p.wholesalePrice || p.price,
    p.wholesaleMinQty || 5,
    p.installments || '',
    p.pixDiscountPercent || 10,
    p.rating || 5.0,
    p.reviewsCount || 1,
    p.stock || 10,
    p.featured ? 1 : 0,
    sku,
    p.heroImage || '',
    JSON.stringify(p.images || [p.heroImage]),
    JSON.stringify(p.colors || []),
    JSON.stringify(p.specs || {}),
    p.description || '',
    now,
    now
  );

  return getProductById(id);
}

function updateProduct(id, p) {
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE products SET
      name = ?,
      subtitle = ?,
      category = ?,
      badge = ?,
      badge_type = ?,
      original_price = ?,
      price = ?,
      wholesale_price = ?,
      wholesale_min_qty = ?,
      installments = ?,
      stock = ?,
      hero_image = ?,
      images_json = ?,
      colors_json = ?,
      specs_json = ?,
      description = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    p.name,
    p.subtitle || '',
    p.category,
    p.badge || '',
    p.badgeType || 'quality',
    p.originalPrice || p.price,
    p.price,
    p.wholesalePrice || p.price,
    p.wholesaleMinQty || 5,
    p.installments || '',
    p.stock || 10,
    p.heroImage || '',
    JSON.stringify(p.images || [p.heroImage]),
    JSON.stringify(p.colors || []),
    JSON.stringify(p.specs || {}),
    p.description || '',
    now,
    id
  );

  return getProductById(id);
}

function deleteProduct(id) {
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return true;
}

function resetProducts(defaultProductsList) {
  db.exec('DELETE FROM products;');
  const now = new Date().toISOString();
  const insertProduct = db.prepare(`
    INSERT INTO products (
      id, name, subtitle, category, badge, badge_type, original_price, price,
      wholesale_price, wholesale_min_qty, installments, pix_discount_percent,
      rating, reviews_count, stock, featured, sku, hero_image, images_json,
      colors_json, specs_json, description, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of defaultProductsList) {
    insertProduct.run(
      p.id,
      p.name,
      p.subtitle || '',
      p.category,
      p.badge || '',
      p.badgeType || 'quality',
      p.originalPrice || p.price,
      p.price,
      p.wholesalePrice || p.price,
      p.wholesaleMinQty || 5,
      p.installments || '',
      p.pixDiscountPercent || 10,
      p.rating || 5.0,
      p.reviewsCount || 1,
      p.stock || 10,
      p.featured ? 1 : 0,
      p.sku || '',
      p.heroImage || '',
      JSON.stringify(p.images || [p.heroImage]),
      JSON.stringify(p.colors || []),
      JSON.stringify(p.specs || {}),
      p.description || '',
      now,
      now
    );
  }

  return getAllProducts();
}

/* ==========================================================================
   OPERAÇÕES DE PEDIDOS
   ========================================================================== */

function formatOrderRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    userEmail: row.user_email || '',
    userPhone: row.user_phone,
    address: row.address,
    subtotal: row.subtotal,
    discount: row.discount,
    shippingCost: row.shipping_cost,
    total: row.total,
    payment: row.payment,
    notes: row.notes || '',
    status: row.status,
    items: row.items_json ? JSON.parse(row.items_json) : [],
    date: row.created_at
  };
}

function createOrder(order) {
  const id = order.id || 'PED-' + Date.now().toString(36).toUpperCase();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO orders (
      id, user_id, user_name, user_email, user_phone, address, subtotal,
      discount, shipping_cost, total, payment, notes, status, items_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    order.userId || null,
    order.userName,
    order.userEmail || '',
    order.userPhone,
    order.address,
    order.subtotal || 0,
    order.discount || 0,
    order.shippingCost || 0,
    order.total || 0,
    order.payment || 'PIX',
    order.notes || '',
    order.status || 'Enviado no WhatsApp',
    JSON.stringify(order.items || []),
    order.date || now
  );

  return getOrderById(id);
}

function getOrderById(id) {
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  return formatOrderRow(row);
}

function getOrdersByUserId(userId) {
  const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(userId);
  return rows.map(formatOrderRow);
}

function getAllOrders() {
  const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  return rows.map(formatOrderRow);
}

/* ==========================================================================
   METADADOS E ESTATÍSTICAS DO BANCO
   ========================================================================== */

function getDatabaseStats() {
  let dbFileSize = 0;
  try {
    if (fs.existsSync(DB_PATH)) {
      dbFileSize = fs.statSync(DB_PATH).size;
    }
  } catch (e) {}

  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const prodCount = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
  const sessionCount = db.prepare('SELECT COUNT(*) as count FROM sessions').get().count;

  return {
    engine: 'SQLite 3 (WAL Mode)',
    sqliteAvailable: true,
    dbPath: DB_PATH,
    path: DB_PATH,
    sizeBytes: dbFileSize,
    sizeKb: (dbFileSize / 1024).toFixed(2),
    users: userCount,
    usersCount: userCount,
    products: prodCount,
    productsCount: prodCount,
    orders: orderCount,
    ordersCount: orderCount,
    activeSessions: sessionCount,
    updatedAt: new Date().toISOString()
  };
}

module.exports = {
  DB_PATH,
  initDatabase,
  getUserByEmail,
  getUserById,
  createUser,
  updateUserProfile,
  updateUserPassword,
  updateUserRole,
  deleteUser,
  getAllUsers,
  createSession,
  getSession,
  deleteSession,
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  resetProducts,
  createOrder,
  getOrderById,
  getOrdersByUserId,
  getAllOrders,
  getDatabaseStats
};
