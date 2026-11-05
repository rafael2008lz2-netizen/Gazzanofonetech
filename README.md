# Gazzano Fonetech - Loja Virtual Completa & Distribuição

Loja virtual profissional de alta conversão, desenvolvida com estética **Obsidian Luxury Tech** sob medida para a **Gazzano Fonetech**.

---

## 🚀 Como Visualizar e Testar a Loja

Você tem duas formas simples de abrir sua loja:

### 1. Diretamente no Navegador (Mais Rápido)
Basta dar um duplo clique no arquivo [`index.html`](file:///c:/Users/Rafa/OneDrive/Área%20de%20Trabalho/site%20helio/index.html) no seu computador. Ele abrirá instantaneamente no Chrome, Edge ou qualquer navegador.

### 2. Através de Servidor Local
Se quiser rodar como servidor:
```bash
python -m http.server 8080
```
E acesse no navegador: `http://localhost:8080`

---

## 📱 Integração com WhatsApp Oficial: `(16) 99446-3387`

Todos os fluxos de venda estão interligados diretamente com o seu WhatsApp:
- **Botão de Compra Rápida nos Cards:** Gera mensagem personalizada com nome do produto, SKU, valor à vista no PIX e cores.
- **Carrinho de Compras Interativo (Slide-over):** Permite adicionar múltiplos itens, selecionar quantidades, aplicar cupons (`GAZZANO10`) e calcular frete.
- **Checkout Inteligente:** Formulário que coleta Nome, Telefone, Endereço e Forma de Pagamento, gerando o pedido 100% formatado direto no WhatsApp do vendedor para fechar a venda na hora!
- **Botão Flutuante VIP:** Suporte contínuo com pulso de status "Online agora".

---

## 💎 Recursos de Destaque da Loja

1. **Identidade Visual Autêntica:** Utilização da sua logomarca oficial Gazzano Fonetech no cabeçalho, hero, favicon e rodapé com acabamento de luxo e anéis titânio.
2. **Fotografia e Visual dos Produtos:**
   - **Caixa de Som Inova MD-13345D HiFi Bluetooth RGB** (Fotos de estúdio + fotos reais da caixa e encarte promocional).
   - **Power Bank Inova 20.000mAh B-079D** com display LED e cabos embutidos.
   - **Mouse Óptico Invas IN-20057** ergonômico por R$ 6,10.
   - Produtos complementares de alto padrão (Fone TWS com cancelamento de ruído, Carregador GaN 65W, Smartwatch AMOLED Titanium).
3. **Modo Varejo vs. Modo Atacado / Lojista:** Alternador em 1 clique que atualiza os preços e mostra condições especiais para revendedores e assistências técnicas.
4. **Simulador de Frete (CEP):** Cálculo realista com opções de Motoboy Express para o interior de SP (DDD 16), Sedex e PAC Correios.
5. **Barra de Frete Grátis Dinâmica:** Estimula o cliente a adicionar mais produtos para atingir o valor de frete grátis (R$ 150,00).
6. **Cupom de Desconto:** Sistema integrado com cupons promocionais funcionais (`GAZZANO10`, `BEMVINDO`, `FRETEGRATIS`).
7. **Modal de Detalhes:** Galeria de fotos com miniaturas, seletor de cores reais com amostras cromáticas, especificações técnicas detalhadas e depoimentos.
8. **Depoimentos e Avaliações Reais:** Clientes da região (Ribeirão Preto, Franca, Araraquara, etc.) com selo de comprador verificado.
9. **Totalmente Responsivo:** Projetado com foco em dispositivos móveis (smartphones) e telas grandes.

---

## 📁 Estrutura de Arquivos

```
site helio/
├── index.html                   # Estrutura principal da loja
├── favicon.ico                  # Ícone de favoritos da aba do navegador
├── README.md                    # Documentação do projeto
└── assets/
    ├── css/
    │   └── style.css            # Folha de estilos e sistema de design Obsidian Luxury
    ├── js/
    │   ├── products.js          # Catálogo de produtos, preços, estoque e fotos
    │   └── app.js               # Carrinho, WhatsApp checkout, filtros e modais
    └── images/                  # Fotos originais, fotos de estúdio e logotipo oficial
```
