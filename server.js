/**
 * GAZZANO FONETECH - BACKEND SERVER & API REST (Node.js + SQLite)
 * Porta padrão: 3000
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const db = require('./database.js');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;

// Inicializa o banco de dados relacional SQLite
db.initDatabase();

// Tabela de tipos MIME para arquivos estáticos
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.db': 'application/octet-stream'
};

/**
 * Lê o corpo da requisição HTTP como JSON
 */
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 5 * 1024 * 1024) { // limite 5MB
        reject(new Error('Payload muito grande'));
      }
    });
    req.on('end', () => {
      if (!body.trim()) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Resposta JSON padronizada
 */
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
  });
  res.end(JSON.stringify(data));
}

/**
 * Extrai o usuário da sessão autenticada (via cabeçalho Authorization ou Cookie)
 */
function getAuthUser(req) {
  const authHeader = req.headers['authorization'];
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (req.headers['cookie']) {
    const match = req.headers['cookie'].match(/gazzano_session=([^;]+)/);
    if (match) token = match[1];
  }

  if (!token) return null;
  const session = db.getSession(token);
  return session ? session.user : null;
}

/**
 * Servidor de arquivos estáticos
 */
function serveStaticFile(req, res, filePath) {
  // Impede path traversal
  const safePath = path.normalize(filePath);
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Acesso proibido');
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback para index.html se for navegação SPA
      const indexPath = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(indexPath, (err2, content) => {
        if (err2) {
          res.writeHead(404);
          return res.end('Arquivo não encontrado');
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(content);
      });
      return;
    }

    const ext = path.extname(safePath).toLowerCase();
    const mimeType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': mimeType,
      'Content-Length': stats.size,
      'Cache-Control': ['.html', '.css', '.js'].includes(ext) ? 'no-cache' : 'public, max-age=86400'
    });

    const stream = fs.createReadStream(safePath);
    stream.pipe(res);
  });
}

// Criação do servidor HTTP
const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });
    return res.end();
  }

  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  // Log resumido da requisição
  console.log(`[${new Date().toLocaleTimeString('pt-BR')}] ${req.method} ${pathname}`);

  /* ==========================================================================
     API REST ENDPOINTS (/api/*)
     ========================================================================== */
  if (pathname.startsWith('/api/')) {
    try {
      // 1. Healthcheck e Status do Banco
      if (pathname === '/api/health' && req.method === 'GET') {
        return sendJson(res, 200, {
          status: 'ok',
          service: 'Gazzano Fonetech Backend API',
          database: db.getDatabaseStats()
        });
      }

      // 2. Autenticação: Registrar Usuário
      if (pathname === '/api/auth/register' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const { name, email, phone, role, passwordHash, address } = body;

        if (!name || !email || !phone || !passwordHash) {
          return sendJson(res, 400, { error: 'Campos obrigatórios ausentes.' });
        }

        const existing = db.getUserByEmail(email);
        if (existing) {
          return sendJson(res, 409, { error: 'Este e-mail já está cadastrado no sistema.' });
        }

        const newUser = db.createUser({
          name,
          email,
          phone,
          role: role || 'customer',
          passwordHash,
          address: address || {}
        });

        const { token, expiresAt } = db.createSession(newUser.id);
        return sendJson(res, 201, {
          success: true,
          user: newUser,
          token,
          expiresAt
        });
      }

      // 3. Autenticação: Login
      if (pathname === '/api/auth/login' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const { email, passwordHash } = body;

        if (!email || !passwordHash) {
          return sendJson(res, 400, { error: 'Informe e-mail e senha.' });
        }

        const userRow = db.getUserByEmail(email);
        if (!userRow || userRow.password_hash !== passwordHash) {
          return sendJson(res, 401, { error: 'E-mail ou senha incorretos.' });
        }

        const user = db.getUserById(userRow.id);
        const { token, expiresAt } = db.createSession(user.id);

        return sendJson(res, 200, {
          success: true,
          user,
          token,
          expiresAt
        });
      }

      // 4. Autenticação: Obter Usuário Atual (Me)
      if (pathname === '/api/auth/me' && req.method === 'GET') {
        const user = getAuthUser(req);
        if (!user) {
          return sendJson(res, 401, { error: 'Não autenticado' });
        }
        return sendJson(res, 200, { user });
      }

      // 5. Autenticação: Logout
      if (pathname === '/api/auth/logout' && req.method === 'POST') {
        const authHeader = req.headers['authorization'];
        if (authHeader && authHeader.startsWith('Bearer ')) {
          db.deleteSession(authHeader.substring(7).trim());
        }
        return sendJson(res, 200, { success: true });
      }

      // 6. Autenticação: Atualizar Perfil & Endereço
      if (pathname === '/api/auth/profile' && req.method === 'PUT') {
        const user = getAuthUser(req);
        if (!user) return sendJson(res, 401, { error: 'Não autenticado' });

        const body = await readJsonBody(req);
        const updated = db.updateUserProfile(user.id, body);
        return sendJson(res, 200, { success: true, user: updated });
      }

      // 7. Autenticação: Alterar Senha
      if (pathname === '/api/auth/change-password' && req.method === 'POST') {
        const user = getAuthUser(req);
        if (!user) return sendJson(res, 401, { error: 'Não autenticado' });

        const body = await readJsonBody(req);
        const { currentPasswordHash, newPasswordHash } = body;

        const userRow = db.getUserByEmail(user.email);
        if (userRow.password_hash !== currentPasswordHash) {
          return sendJson(res, 400, { error: 'Senha atual incorreta.' });
        }

        db.updateUserPassword(user.id, newPasswordHash);
        return sendJson(res, 200, { success: true });
      }

      // 8. Autenticação: Esqueci Minha Senha
      if (pathname === '/api/auth/forgot-password' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const { email, newPasswordHash } = body;

        const userRow = db.getUserByEmail(email);
        if (!userRow) {
          return sendJson(res, 404, { error: 'E-mail não encontrado.' });
        }

        db.updateUserPassword(userRow.id, newPasswordHash);
        return sendJson(res, 200, { success: true });
      }

      // 9. Admin: Listar Todos os Usuários
      if (pathname === '/api/admin/users' && req.method === 'GET') {
        const user = getAuthUser(req);
        if (!user || user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Acesso negado: apenas administradores.' });
        }
        return sendJson(res, 200, { users: db.getAllUsers() });
      }

      // 10. Admin: Alterar Role do Usuário
      if (pathname.startsWith('/api/admin/users/') && pathname.endsWith('/role') && req.method === 'PUT') {
        const user = getAuthUser(req);
        if (!user || user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Acesso negado: apenas administradores.' });
        }

        const parts = pathname.split('/');
        const targetUserId = parts[4];
        const body = await readJsonBody(req);

        const updated = db.updateUserRole(targetUserId, body.role);
        return sendJson(res, 200, { success: true, user: updated });
      }

      // 11. Admin: Excluir Usuário
      if (pathname.startsWith('/api/admin/users/') && req.method === 'DELETE') {
        const user = getAuthUser(req);
        if (!user || user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Acesso negado: apenas administradores.' });
        }

        const parts = pathname.split('/');
        const targetUserId = parts[4];
        if (targetUserId === user.id) {
          return sendJson(res, 400, { error: 'Você não pode excluir sua própria conta.' });
        }

        db.deleteUser(targetUserId);
        return sendJson(res, 200, { success: true });
      }

      // 12. Produtos: Listar
      if (pathname === '/api/products' && req.method === 'GET') {
        return sendJson(res, 200, { products: db.getAllProducts() });
      }

      // 13. Produtos: Criar (Admin Only)
      if (pathname === '/api/products' && req.method === 'POST') {
        const user = getAuthUser(req);
        if (!user || user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Acesso negado: apenas administradores.' });
        }

        const body = await readJsonBody(req);
        const created = db.createProduct(body);
        return sendJson(res, 201, { success: true, product: created });
      }

      // 14. Produtos: Atualizar (Admin Only)
      if (pathname.startsWith('/api/products/') && req.method === 'PUT') {
        const user = getAuthUser(req);
        if (!user || user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Acesso negado: apenas administradores.' });
        }

        const id = pathname.substring('/api/products/'.length);
        const body = await readJsonBody(req);
        const updated = db.updateProduct(id, body);
        return sendJson(res, 200, { success: true, product: updated });
      }

      // 15. Produtos: Excluir (Admin Only)
      if (pathname.startsWith('/api/products/') && req.method === 'DELETE') {
        const user = getAuthUser(req);
        if (!user || user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Acesso negado: apenas administradores.' });
        }

        const id = pathname.substring('/api/products/'.length);
        db.deleteProduct(id);
        return sendJson(res, 200, { success: true });
      }

      // 16. Produtos: Restaurar Catálogo de Fábrica (Admin Only)
      if (pathname === '/api/products/reset' && req.method === 'POST') {
        const user = getAuthUser(req);
        if (!user || user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Acesso negado: apenas administradores.' });
        }

        const { PRODUCTS } = require('./assets/js/products.js');
        const resetList = db.resetProducts(PRODUCTS);
        return sendJson(res, 200, { success: true, products: resetList });
      }

      // 17. Pedidos: Salvar Pedido Realizado
      if (pathname === '/api/orders' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const user = getAuthUser(req);
        if (user && !body.userId) body.userId = user.id;

        const order = db.createOrder(body);
        return sendJson(res, 201, { success: true, order });
      }

      // 18. Pedidos: Listar Pedidos
      if (pathname === '/api/orders' && req.method === 'GET') {
        const user = getAuthUser(req);
        if (!user) return sendJson(res, 401, { error: 'Não autenticado' });

        if (user.role === 'admin') {
          // Admin vê todos os pedidos
          return sendJson(res, 200, { orders: db.getAllOrders() });
        } else {
          // Cliente só vê seus próprios pedidos
          return sendJson(res, 200, { orders: db.getOrdersByUserId(user.id) });
        }
      }

      // 19. Admin: Estatísticas do Banco
      if (pathname === '/api/admin/stats' && req.method === 'GET') {
        const user = getAuthUser(req);
        if (!user || user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Acesso negado: apenas administradores.' });
        }
        return sendJson(res, 200, db.getDatabaseStats());
      }

      // 20. Admin: Download do Arquivo SQLite
      if (pathname === '/api/admin/backup' && req.method === 'GET') {
        const user = getAuthUser(req);
        if (!user || user.role !== 'admin') {
          return sendJson(res, 403, { error: 'Acesso negado: apenas administradores.' });
        }

        if (fs.existsSync(db.DB_PATH)) {
          const stat = fs.statSync(db.DB_PATH);
          res.writeHead(200, {
            'Content-Type': 'application/octet-stream',
            'Content-Disposition': 'attachment; filename="gazzano_backup.db"',
            'Content-Length': stat.size
          });
          return fs.createReadStream(db.DB_PATH).pipe(res);
        } else {
          return sendJson(res, 404, { error: 'Arquivo de banco não encontrado.' });
        }
      }

      return sendJson(res, 404, { error: 'Rota de API não encontrada' });
    } catch (err) {
      console.error('Erro na API:', err);
      return sendJson(res, 500, { error: 'Erro interno do servidor', details: err.message });
    }
  }

  /* ==========================================================================
     ARQUIVOS ESTÁTICOS DO SITE
     ========================================================================== */
  let reqPath = pathname;
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
  const filePath = path.join(PUBLIC_DIR, reqPath);
  serveStaticFile(req, res, filePath);
});

// Inicialização do Servidor
server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 SERVIDOR GAZZANO FONETECH INICIADO COM SUCESSO!`);
  console.log(`🌐 URL da Loja: http://localhost:${PORT}`);
  console.log(`💾 Banco de Dados: SQLite 3 em ${db.DB_PATH}`);
  console.log(`👑 Admin Inicial: admin@gazzanofonetech.com.br`);
  console.log(`======================================================\n`);
});

// Fechamento gracioso
process.on('SIGINT', () => {
  console.log('\nEncerrando servidor Gazzano...');
  server.close(() => process.exit(0));
});
