# Gazzano Fonetech - Loja Virtual Completa com Banco de Dados Relacional SQLite

Loja virtual profissional de alta conversão, desenvolvida com estética **Obsidian Luxury Tech** sob medida para a **Gazzano Fonetech**, agora equipada com **Banco de Dados Relacional SQLite** persistente em disco (`data/gazzano.db`) e **API REST** nativa.

---

## 🚀 Como Iniciar a Loja com Banco de Dados

### 1. Iniciar com Node.js / NPM (Recomendado - Com Banco de Dados SQLite Ativo)
No terminal da pasta do projeto, execute:

```bash
npm start
```
*(ou se preferir `node server.js`)*

Acesse no navegador:
👉 **`http://localhost:3000`**

Ao abrir, você verá o indicador no topo:
🟢 **SQLite Ativo** — Todas as contas de clientes, compras e modificações feitas pelo Administrador serão salvas instantaneamente no arquivo `data/gazzano.db` em disco.

### 2. Modo de Desenvolvimento com Auto-Reload
```bash
npm run dev
```

### 3. Modo Local Estático (Offline)
Se preferir abrir diretamente sem iniciar o servidor, basta dar um duplo clique em [`index.html`](file:///c:/Users/Rafa/OneDrive/Área%20de%20Trabalho/site%20helio/index.html). A loja detecta automaticamente o ambiente e opera em modo offline com espelhamento local seguro.

---

## 💾 Banco de Dados Relacional SQLite (`data/gazzano.db`)

O sistema conta com um banco relacional SQLite nativo (WAL Mode com integridade referencial e chaves estrangeiras ativas), com as seguintes tabelas estruturadas:

1. **`users` (Contas de Clientes e Administradores):**
   - `id`: Identificador único (`usr_...`)
   - `name`: Nome completo
   - `email`: E-mail único (com índice rápido)
   - `phone`: Telefone / WhatsApp
   - `role`: Papel de acesso (`admin`, `wholesale`, `customer`)
   - `password_hash`: Hash criptográfico SHA-256 da senha
   - `cep`, `street`, `number`, `neighborhood`, `city`, `state`: Endereço completo de entrega
   - `created_at`, `updated_at`: Timestamps de auditoria

2. **`sessions` (Sessões e Tokens de Autenticação):**
   - `token`: Token seguro gerado a cada login
   - `user_id`: Chave estrangeira ligada à tabela `users` (`ON DELETE CASCADE`)
   - `expires_at`: Data de validade da sessão
   - `created_at`: Data de emissão

3. **`products` (Catálogo de Produtos):**
   - `id`: Identificador amigável do produto
   - `name`, `subtitle`, `category`, `badge`, `badge_type`
   - `price`, `wholesale_price`, `original_price`, `stock`, `wholesale_min_qty`
   - `installments`, `pix_discount_percent`, `rating`, `reviews_count`
   - `hero_image`, `images_json`, `colors_json`, `specs_json`, `description`
   - `created_at`, `updated_at`

4. **`orders` (Histórico de Pedidos de Clientes):**
   - `id`: Código do pedido (`PED-XXXX`)
   - `user_id`: ID do cliente cadastrado (ou nulo se visitante)
   - `user_name`, `user_email`, `user_phone`
   - `subtotal`, `discount`, `shipping_cost`, `total`
   - `payment_method`, `shipping_address`, `notes`, `status`
   - `items_json`: JSON estruturado de todos os produtos comprados
   - `created_at`: Data/hora do fechamento

---

## 🔐 Sistema de Contas & Controle de Permissões

### 👑 Tipos de Contas e Níveis de Acesso:
1. **Administrador (`admin`):**
   - **Exclusividade total de edição:** Somente a conta com papel de Administrador tem permissão para adicionar, editar, alterar fotos, preços, estoques ou excluir produtos do catálogo no SQLite.
   - Acesso à barra dourada superior de ferramentas administrativas.
   - **Modal de Gestão do Banco de Dados SQLite:** Visualização em tempo real de estatísticas (contas cadastradas, produtos no banco, pedidos salvos, caminho do arquivo) e botão de **Download de Backup (.db)**.
   - **Painel de Gerenciamento de Usuários:** Listagem de todas as contas cadastradas no SQLite, promoção/rebaixamento entre Admin, Lojista e Cliente, e exclusão de contas.
   - **Histórico Geral de Pedidos:** Acesso a todos os pedidos efetuados por todos os clientes.

2. **Lojista / Revendedor Atacado (`wholesale`):**
   - Conta voltada para revendedores e lojistas parceiros.
   - Ativa automaticamente a tabela e preços de atacado direto na loja.
   - **Não possui acesso** a ferramentas de edição de produtos (bloqueio estrito de segurança).
   - Acesso ao histórico dos próprios pedidos e perfil com endereço salvo.

3. **Cliente Varejo (`customer`):**
   - Conta padrão para compradores individuais.
   - Cadastro com Nome, E-mail, Telefone e Senha (criptografada).
   - Salva perfil e endereço de entrega completo no SQLite para preenchimento automático no checkout.
   - Acompanha histórico dos próprios pedidos realizados.
   - **Totalmente bloqueado** para qualquer alteração no catálogo.

### 🔑 Credenciais Iniciais Pré-Cadastradas no Banco:
- **Conta Administrador Geral (Dono):**
  - E-mail: `admin@gazzanofonetech.com.br`
  - Senha inicial: `admin123`
- **Conta Lojista (Atacado):**
  - E-mail: `lojista@teste.com`
  - Senha: `admin123`
- **Conta Cliente (Varejo):**
  - E-mail: `cliente@teste.com`
  - Senha: `admin123`

*(Novos clientes podem criar sua própria conta na aba "Criar Conta", e o administrador pode alterar qualquer senha ou permissão no painel a qualquer momento).*

---

## 🛠️ Endpoints da API REST (`/api/*`)

| Método | Rota | Descrição | Acesso |
|---|---|---|---|
| `GET` | `/api/health` | Status da API e métricas do SQLite | Público |
| `POST` | `/api/auth/register` | Cadastra novo cliente no banco | Público |
| `POST` | `/api/auth/login` | Login com e-mail e hash de senha | Público |
| `GET` | `/api/auth/me` | Retorna o usuário da sessão ativa | Autenticado |
| `POST` | `/api/auth/logout` | Invalida a sessão no banco | Autenticado |
| `PUT` | `/api/auth/profile` | Atualiza nome, fone e endereço | Autenticado |
| `POST` | `/api/auth/change-password` | Altera a senha do usuário | Autenticado |
| `POST` | `/api/auth/forgot-password` | Redefine senha por e-mail | Público |
| `GET` | `/api/products` | Lista os produtos persistidos | Público |
| `POST` | `/api/products` | Cria novo produto no banco | 👑 Admin Only |
| `PUT` | `/api/products/:id` | Atualiza produto existente | 👑 Admin Only |
| `DELETE` | `/api/products/:id` | Exclui produto do banco | 👑 Admin Only |
| `POST` | `/api/products/reset` | Restaura catálogo de fábrica | 👑 Admin Only |
| `POST` | `/api/orders` | Registra novo pedido no banco | Público / Autenticado |
| `GET` | `/api/orders` | Lista pedidos (próprios ou todos) | Autenticado |
| `GET` | `/api/admin/users` | Lista todas as contas de clientes | 👑 Admin Only |
| `PUT` | `/api/admin/users/:id/role` | Altera permissão de conta | 👑 Admin Only |
| `DELETE` | `/api/admin/users/:id` | Remove conta de cliente | 👑 Admin Only |
| `GET` | `/api/admin/stats` | Estatísticas detalhadas do SQLite | 👑 Admin Only |
| `GET` | `/api/admin/backup` | Download do arquivo `gazzano.db` | 👑 Admin Only |

---

## 📱 Integração com WhatsApp Oficial: `(16) 99446-3387`

Todos os fluxos de venda continuam interligados com o WhatsApp e agora são registrados no SQLite:
- **Botão de Compra Rápida nos Cards:** Mensagem estruturada com nome do produto, SKU, valor à vista no PIX e cores.
- **Carrinho de Compras Interativo:** Múltiplos itens, quantidades, cupom de desconto (`GAZZANO10`) e cálculo de frete.
- **Checkout Inteligente com Auto-preenchimento:** Carrega endereço e telefone salvos no perfil do usuário no SQLite.
- **Registro de Compras:** Cada pedido concluído recebe ID único (`PED-XXXX`) e é salvo na tabela `orders` do SQLite.

---

## 📁 Estrutura de Arquivos

```
site helio/
├── package.json                 # Configuração do projeto e scripts npm
├── server.js                    # Servidor HTTP nativo e API REST
├── database.js                  # Módulo de Banco de Dados Relacional SQLite nativo
├── data/
│   └── gazzano.db               # Arquivo SQLite persistente em disco (WAL mode)
├── index.html                   # Interface da loja, modais de conta e banco
├── favicon.ico                  # Ícone de favoritos da aba do navegador
├── README.md                    # Documentação completa do projeto
├── scratch/
│   └── test_database_system.js  # Suíte de testes automatizados ponta a ponta
└── assets/
    ├── css/
    │   └── style.css            # Estilos Obsidian Luxury, modais de auth e SQLite
    ├── js/
    │   ├── products.js          # Catálogo semente de produtos
    │   └── app.js               # Core app, cliente API REST, SQLite sync e auth
    └── images/                  # Fotos originais, fotos de estúdio e logo oficial
```
