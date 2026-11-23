# Gazzano Fonetech - Loja Virtual Completa & Distribuição

Loja virtual profissional de alta conversão, desenvolvida com estética **Obsidian Luxury Tech** sob medida para a **Gazzano Fonetech**.

---

## 🚀 Como Visualizar e Testar a Loja

Você tem duas formas simples de abrir sua loja:

### 1. Diretamente no Navegador (Mais Rápido)
Basta dar um duplo clique no arquivo [`index.html`](file:///c:/Users/Rafa/OneDrive/Área%20de%20Trabalho/site%20helio/index.html) no seu computador. Ele abrirá instantaneamente no Chrome, Edge ou qualquer navegador moderno.

### 2. Através de Servidor Local
Se quiser rodar como servidor local:
```bash
python -m http.server 8080
```
E acesse no navegador: `http://localhost:8080`

---

## 🔐 Sistema Completo de Contas & Controle de Permissões

O site possui um sistema robusto e seguro de autenticação e contas com hash criptográfico nativo (SHA-256 via Web Crypto API):

### 👑 Tipos de Contas e Níveis de Acesso:
1. **Administrador (`admin`):**
   - **Exclusividade total de edição:** Somente a conta com papel de Administrador tem permissão para adicionar, editar, alterar fotos, preços, estoques ou excluir produtos do catálogo.
   - Acesso à barra dourada superior de ferramentas administrativas.
   - Painel de Gerenciamento de Usuários (promoção/rebaixamento de contas entre Admin, Lojista e Cliente, e exclusão de contas).
   - Acesso ao Histórico Geral de todos os pedidos recebidos.
   - Exportação e restauração do arquivo `products.js`.

2. **Lojista / Revendedor Atacado (`wholesale`):**
   - Conta voltada para revendedores e assistências técnicas.
   - Ativa automaticamente a tabela e preços de atacado direto na loja.
   - **Não possui acesso** a ferramentas de edição de produtos (bloqueio estrito).
   - Acesso ao histórico dos próprios pedidos e perfil com endereço salvo.

3. **Cliente Varejo (`customer`):**
   - Conta padrão para compradores individuais.
   - Cadastro rápido com Nome, E-mail, Telefone e Senha.
   - Salva perfil e endereço de entrega completo para preenchimento automático no checkout.
   - Acompanha histórico dos próprios pedidos.
   - **Totalmente bloqueado** para qualquer alteração no catálogo.

### 🔑 Credenciais Iniciais de Demonstração:
- **Conta Administrador Geral:**
  - E-mail: `admin@gazzanofonetech.com.br`
  - Senha inicial: `admin123`
- **Conta Lojista (Atacado):**
  - E-mail: `lojista@teste.com`
  - Senha: `admin123`
- **Conta Cliente (Varejo):**
  - E-mail: `cliente@teste.com`
  - Senha: `admin123`

*(Qualquer usuário também pode criar sua própria conta na aba "Criar Conta", e o administrador pode alterar qualquer senha ou nível no painel a qualquer momento).*

---

## 📱 Integração com WhatsApp Oficial: `(16) 99446-3387`

Todos os fluxos de venda estão interligados diretamente com o WhatsApp:
- **Botão de Compra Rápida nos Cards:** Gera mensagem personalizada com nome do produto, SKU, valor à vista no PIX e cores.
- **Carrinho de Compras Interativo (Slide-over):** Permite adicionar múltiplos itens, selecionar quantidades, aplicar cupons (`GAZZANO10`) e calcular frete.
- **Checkout Inteligente com Auto-preenchimento:** Se o cliente estiver conectado, seus dados e endereço salvos são carregados automaticamente no formulário.
- **Histórico Automático de Pedidos:** Cada fechamento de pedido gera um código identificador (`PED-XXXX`) e é registrado no banco de pedidos local.
- **Botão Flutuante VIP:** Suporte contínuo com pulso de status "Online agora".

---

## 💎 Recursos de Destaque da Loja

1. **Identidade Visual Autêntica:** Utilização da logomarca oficial Gazzano Fonetech no cabeçalho, hero, favicon e rodapé com acabamento de luxo em preto ônix e anéis dourados.
2. **Fotografia e Visual dos Produtos:**
   - **Caixa de Som Inova MD-13345D HiFi Bluetooth RGB** (Fotos de estúdio + fotos reais da caixa e encarte promocional).
   - **Power Bank Inova 20.000mAh B-079D** com display LED e cabos embutidos.
   - **Mouse Óptico Invas IN-20057** ergonômico.
   - Catálogo com mais de 20 produtos prontos para distribuição e varejo.
3. **Modo Varejo vs. Modo Atacado / Lojista:** Alternador em 1 clique que atualiza os preços e mostra condições especiais para revendedores.
4. **Simulador de Frete (CEP):** Cálculo realista com opções de Motoboy Express para o interior de SP (DDD 16), Sedex e PAC Correios.
5. **Barra de Frete Grátis Dinâmica:** Estimula o cliente a adicionar mais produtos para atingir o valor de frete grátis (R$ 150,00).
6. **Cupom de Desconto:** Sistema integrado com cupons promocionais funcionais (`GAZZANO10`, `BEMVINDO`, `FRETEGRATIS`).
7. **Modal de Detalhes:** Galeria de fotos com miniaturas, seletor de cores reais com amostras cromáticas, especificações técnicas detalhadas e depoimentos.
8. **Totalmente Responsivo:** Projetado com foco em dispositivos móveis (smartphones) e telas grandes.

---

## 📁 Estrutura de Arquivos

```
site helio/
├── index.html                   # Estrutura principal da loja e modais de conta
├── favicon.ico                  # Ícone de favoritos da aba do navegador
├── README.md                    # Documentação do projeto
└── assets/
    ├── css/
    │   └── style.css            # Estilos Obsidian Luxury e componentes do sistema de contas
    ├── js/
    │   ├── products.js          # Catálogo de produtos, preços, estoque e fotos
    │   └── app.js               # Core app, carrinho, WhatsApp checkout e autenticação/contas
    └── images/                  # Fotos originais, fotos de estúdio e logotipo oficial
```
