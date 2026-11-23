/**
 * GAZZANO FONETECH - Catálogo Oficial de Produtos (Estoque Completo)
 * Pedidos / Atacado WhatsApp: (16) 99446-3387
 */

const PRODUCTS = [
  // 1. Caixa Inova MD-13345D
  {
    id: "caixa-som-inova-md13345d",
    name: "Caixa de Som Portátil Inova MD-13345D Bluetooth 5.4 HiFi RGB",
    subtitle: "Áudio Estéreo 360°, Graves Potentes e Luzes LED RGB Dinâmicas",
    category: "audio",
    badge: "OFERTA RELÂMPAGO",
    badgeType: "hot",
    originalPrice: 30.95,
    price: 27.90,
    wholesalePrice: 24.50,
    wholesaleMinQty: 5,
    installments: "3x de R$ 9,30",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 148,
    stock: 24,
    featured: true,
    sku: "GZ-INOVA-13345D",
    heroImage: "assets/images/speaker-studio.jpg",
    images: [
      "assets/images/speaker-studio.jpg",
      "assets/images/produtos_helio/caixa-som-inova-md13345d-flyer.jpg",
      "assets/images/produtos_helio/caixa-som-inova-md13345d-box-orig.jpg",
      "assets/images/caixa-som-colors.jpg"
    ],
    colors: [
      { name: "Preto Matte", hex: "#171717", inStock: true },
      { name: "Vermelho Crimson", hex: "#DC2626", inStock: true },
      { name: "Azul Royal", hex: "#2563EB", inStock: true }
    ],
    specs: {
      "Conexão": "Bluetooth 5.4 Sem Fios + Rádio FM",
      "Potência": "6W a 8W RMS Real (Áudio HiFi)",
      "Bateria": "1200mAh Recarregável (5 a 8h de som)",
      "Iluminação": "Anel de LED RGB Dinâmico com modos de luz",
      "Entradas": "USB Pendrive, Cartão TF, Auxiliar P2",
      "Acessórios": "Cabo USB e alça de transporte reforçada",
      "Garantia": "90 dias Gazzano Fonetech"
    },
    description: "A Caixa de Som Inova MD-13345D combina som cristalino e graves potentes com iluminação RGB que pulsa no ritmo da música. Possui Bluetooth 5.4 de última geração e bateria de longa duração."
  },

  // 2. Power Bank Inova 20.000mAh B-079D
  {
    id: "powerbank-inova-20000mah-b079d",
    name: "Power Bank Inova 20.000mAh B-079D Turbo Fast Charge",
    subtitle: "Display LED Digital 0-100%, Cabos Integrados Tipo C e Lightning",
    category: "energia",
    badge: "MAIS VENDIDO",
    badgeType: "best",
    originalPrice: 67.50,
    price: 61.00,
    wholesalePrice: 55.00,
    wholesaleMinQty: 3,
    installments: "6x de R$ 10,16",
    pixDiscountPercent: 10,
    rating: 5.0,
    reviewsCount: 215,
    stock: 18,
    featured: true,
    sku: "GZ-INOVA-B079D",
    heroImage: "assets/images/powerbank-podium-studio.jpg",
    images: [
      "assets/images/powerbank-podium-studio.jpg",
      "assets/images/produtos_helio/powerbank-inova-20000mah-flyer.jpg",
      "assets/images/produtos_helio/powerbank-inova-20000mah-box-orig.jpg"
    ],
    colors: [
      { name: "Preto Carbono", hex: "#1A1A1A", inStock: true },
      { name: "Branco Glacial", hex: "#F1F5F9", inStock: true }
    ],
    specs: {
      "Capacidade": "20.000mAh Real (4 a 6 recargas completas)",
      "Cabos Embutidos": "Tipo-C e Lightning iPhone (dispensa cabos soltos)",
      "Velocidade": "PD 10W & 22.5W Super Rápido Bidirecional",
      "Display": "Tela LED Digital com porcentagem exata (0-100%)",
      "Segurança": "Chip Inteligente contra sobretensão e aquecimento",
      "Homologação": "Autorizado para levar a bordo em aeronaves",
      "Garantia": "90 dias Gazzano Fonetech"
    },
    description: "Nunca mais fique sem bateria na rua. O Power Bank Inova 20.000mAh B-079D conta com os dois cabos mais usados no Brasil integrados no corpo do aparelho e display digital informativo."
  },

  // 3. Power Bank Inova 10.000mAh B-078C
  {
    id: "powerbank-inova-10000mah-b078c",
    name: "Power Bank Inova 10.000mAh B-078C Slim Fast Charge",
    subtitle: "Display LED Digital, Cabos Integrados Tipo C e Lightning, Super Leve",
    category: "energia",
    badge: "10% OFF",
    badgeType: "hot",
    originalPrice: 52.90,
    price: 47.60,
    wholesalePrice: 42.00,
    wholesaleMinQty: 3,
    installments: "4x de R$ 11,90",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 92,
    stock: 20,
    featured: true,
    sku: "GZ-INOVA-B078C",
    heroImage: "assets/images/powerbank-10k-studio.jpg",
    images: [
      "assets/images/powerbank-10k-studio.jpg",
      "assets/images/produtos_helio/powerbank-inova-10000mah-flyer.jpg",
      "assets/images/produtos_helio/powerbank-inova-10000mah-box.jpg"
    ],
    colors: [
      { name: "Preto Matte", hex: "#1A1A1A", inStock: true },
      { name: "Branco Glacial", hex: "#F8FAFC", inStock: true }
    ],
    specs: {
      "Capacidade": "10.000mAh (2 a 3 recargas)",
      "Cabos Embutidos": "Tipo-C e Lightning iPhone",
      "Display": "LED Digital indicador de porcentagem",
      "Velocidade": "PD 10W e 22.5W Fast Charge",
      "Formato": "Ultra slim para levar no bolso",
      "Garantia": "90 dias Gazzano"
    },
    description: "Compacto, fino e extremamente potente. O Power Bank Inova 10.000mAh B-078C tem visor digital de bateria e cabos embutidos para carregar seu celular em qualquer lugar."
  },

  // 4. Mouse Invas IN-20057
  {
    id: "mouse-invas-in20057-optico",
    name: "Mouse Óptico Invas IN-20057 Ergonômico USB 1.2M",
    subtitle: "Rastreamento Óptico Preciso, Botão de Scroll Emborrachado e Plug & Play",
    category: "perifericos",
    badge: "SUPER PREÇO",
    badgeType: "hot",
    originalPrice: 6.75,
    price: 6.10,
    wholesalePrice: 5.40,
    wholesaleMinQty: 10,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 4.8,
    reviewsCount: 340,
    stock: 58,
    featured: true,
    sku: "GZ-INVAS-IN20057",
    heroImage: "assets/images/mouse-studio.jpg",
    images: [
      "assets/images/mouse-studio.jpg",
      "assets/images/produtos_helio/mouse-invas-in20057-flyer.jpg",
      "assets/images/mouse-invas-colors.jpg"
    ],
    colors: [
      { name: "Vermelho Metálico", hex: "#DC2626", inStock: true },
      { name: "Preto Carbono", hex: "#1F2937", inStock: true },
      { name: "Prata Titanium", hex: "#94A3B8", inStock: true },
      { name: "Azul Neon", hex: "#0284C7", inStock: true }
    ],
    specs: {
      "Sensor": "Óptico de Alta Resolução 1200 DPI",
      "Conexão": "USB 2.0 / 3.0 Plug & Play",
      "Cabo": "1.2 metros com reforço flexível",
      "Dimensões": "118mm x 72mm (design ergonômico)",
      "Compatibilidade": "Windows 11/10/8, macOS, Linux"
    },
    description: "Excelente custo-benefício para quem procura um mouse confiável, confortável e resistente. Laterais antiderrapantes ergonômicas e sensor óptico suave."
  },

  // 5. Fone TWS Inova FON-13061A
  {
    id: "fone-tws-inova-fon13061a",
    name: "Fone de Ouvido Bluetooth TWS Inova FON-13061A com Estojo",
    subtitle: "Conexão Sem Fio Bluetooth Estéreo, Estojo Carregador e Som Cristalino",
    category: "audio",
    badge: "10% OFF",
    badgeType: "hot",
    originalPrice: 27.00,
    price: 24.30,
    wholesalePrice: 21.50,
    wholesaleMinQty: 5,
    installments: "2x de R$ 12,15",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 76,
    stock: 35,
    featured: true,
    sku: "GZ-INOVA-13061A",
    heroImage: "assets/images/fone-tws-inova-studio.jpg",
    images: [
      "assets/images/fone-tws-inova-studio.jpg",
      "assets/images/produtos_helio/fone-tws-inova-fon13061a-flyer.jpg",
      "assets/images/produtos_helio/fone-tws-inova-box.jpg"
    ],
    colors: [
      { name: "Preto Carbono", hex: "#111827", inStock: true },
      { name: "Branco Cerâmica", hex: "#F8FAFC", inStock: true }
    ],
    specs: {
      "Conexão": "Bluetooth Estéreo de Baixa Latência",
      "Estojo": "Case compacta com recarga rápida",
      "Microfone": "Integrado para chamadas de áudio no WhatsApp",
      "Autonomia": "Até 4h contínuas + recargas no estojo",
      "Garantia": "90 dias Gazzano"
    },
    description: "Fone de ouvido sem fio formato TWS com som de alta fidelidade e estojo compacto para levar no bolso."
  },

  // 6. Headset Basike FON-9856
  {
    id: "headset-basike-fon9856",
    name: "Fone de Ouvido Bluetooth Basike FON-9856 Headset Estéreo",
    subtitle: "Design Ergonômico, Estojo de Recarga Rápida e Graves HiFi",
    category: "audio",
    badge: "DESTAQUE",
    badgeType: "best",
    originalPrice: 40.50,
    price: 36.50,
    wholesalePrice: 32.00,
    wholesaleMinQty: 3,
    installments: "3x de R$ 12,16",
    pixDiscountPercent: 10,
    rating: 4.8,
    reviewsCount: 54,
    stock: 16,
    featured: true,
    sku: "GZ-BASIKE-9856",
    heroImage: "assets/images/headset-basike-fon9856-studio.jpg",
    images: [
      "assets/images/headset-basike-fon9856-studio.jpg",
      "assets/images/produtos_helio/headset-basike-fon9856-flyer.jpg"
    ],
    colors: [
      { name: "Branco Cerâmica", hex: "#F8FAFC", inStock: true }
    ],
    specs: {
      "Conexão": "Bluetooth 5.3 Estéreo Sem Fio",
      "Autonomia": "Até 6 horas contínuas + recargas no estojo",
      "Design": "Half-in-ear ergonômico leve",
      "Garantia": "90 dias Gazzano"
    },
    description: "Fone Bluetooth sem fio estilo TWS com estojo de recarga, graves equilibrados e microfone para chamadas em alta definição."
  },

  // 7. Carregador Inova CAR-3250 3 Saídas USB
  {
    id: "carregador-inova-car3250",
    name: "Carregador Turbo Inova CAR-3250 5.1A com 3 Saídas USB",
    subtitle: "Carregamento Rápido e Seguro para até 3 Aparelhos Simultâneos",
    category: "energia",
    badge: "ALTO GIRO",
    badgeType: "hot",
    originalPrice: 11.80,
    price: 10.70,
    wholesalePrice: 10.50,
    wholesaleMinQty: 10,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 180,
    stock: 60,
    featured: true,
    sku: "GZ-INOVA-3250A",
    heroImage: "assets/images/charger-studio.jpg",
    images: [
      "assets/images/charger-studio.jpg",
      "assets/images/produtos_helio/carregador-car3250-focus.jpg",
      "assets/images/produtos_helio/carregador-inova-car3250a-flyer.jpg"
    ],
    colors: [
      { name: "Branco / Dourado", hex: "#F8FAFC", inStock: true }
    ],
    specs: {
      "Potência": "5.1A Alta Potência com Chip Inteligente",
      "Saídas": "3 Portas USB para carregar 3 celulares juntos",
      "Voltagem": "Bivolt Automático 110V/220V",
      "Proteção": "Contra sobrecarga e aquecimento"
    },
    description: "Um dos carregadores mais vendidos do Brasil. Permite carregar até 3 dispositivos simultaneamente com total segurança e velocidade."
  },

  // 8. Carregador Inova 20W USB-C MD-CAR271C
  {
    id: "carregador-inova-20w-mdcar271c",
    name: "Carregador Turbo Inova 20W USB-C MD-CAR271C-AA",
    subtitle: "Power Delivery 20W para iPhone e Linha Galaxy Carga Rápida",
    category: "energia",
    badge: "10% OFF",
    badgeType: "hot",
    originalPrice: 13.50,
    price: 12.18,
    wholesalePrice: 10.90,
    wholesaleMinQty: 10,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 5.0,
    reviewsCount: 115,
    stock: 40,
    featured: false,
    sku: "GZ-INOVA-CAR271C",
    heroImage: "assets/images/charger-20w-studio.jpg",
    images: [
      "assets/images/charger-20w-studio.jpg",
      "assets/images/produtos_helio/carregador-inova-mdcar271c-flyer.jpg"
    ],
    colors: [
      { name: "Branco", hex: "#FFFFFF", inStock: true }
    ],
    specs: {
      "Potência": "20W Power Delivery Real",
      "Conexão": "Saída USB-C",
      "Compatibilidade": "iPhones 8 ao 16, Samsung Galaxy, Xiaomi"
    },
    description: "Carregador turbo 20W de alta velocidade com conector Tipo-C, carrega 50% da bateria do seu smartphone em cerca de 30 minutos."
  },

  // 9. Carregador Veicular Indução Kapbom KA-953 15W
  {
    id: "carregador-veicular-inducao-kapbom",
    name: "Carregador Veicular Sem Fio por Indução Magnética Kapbom KA-953 15W",
    subtitle: "Fixação Magnética Firme, Rotação 360° e Carregamento Rápido sem Fios",
    category: "energia",
    badge: "TECNOLOGIA",
    badgeType: "best",
    originalPrice: 56.00,
    price: 50.96,
    wholesalePrice: 45.00,
    wholesaleMinQty: 3,
    installments: "5x de R$ 10,19",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 42,
    stock: 15,
    featured: true,
    sku: "GZ-KAPBOM-KA953",
    heroImage: "assets/images/charger-inducao-studio.jpg",
    images: [
      "assets/images/charger-inducao-studio.jpg",
      "assets/images/produtos_helio/carregador-veicular-inducao-kapbom-flyer.jpg"
    ],
    colors: [
      { name: "Preto / Cromado", hex: "#111827", inStock: true }
    ],
    specs: {
      "Potência": "15W Fast Charge Sem Fios",
      "Fixação": "Trava forte na grade de ar condicionado",
      "Compatibilidade": "Todos os celulares com indução Qi / MagSafe"
    },
    description: "Basta aproximar o celular e ele se conecta magneticamente iniciando o carregamento rápido de 15W automaticamente no seu carro."
  },

  // 10. Cabo Turbo Basike 60W Tipo-C Ba-CB0475
  {
    id: "cabo-basike-60w-typec",
    name: "Cabo Turbo Basike 60W Tipo-C para Tipo-C 1m Nylon Ba-CB0475",
    subtitle: "Nylon Trançado Reforçado, 60W Power Delivery para Celular e Notebook",
    category: "cabos",
    badge: "10% OFF",
    badgeType: "hot",
    originalPrice: 6.50,
    price: 5.90,
    wholesalePrice: 4.90,
    wholesaleMinQty: 10,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 160,
    stock: 50,
    featured: false,
    sku: "GZ-BASIKE-CB0475",
    heroImage: "assets/images/cabo-60w-studio.jpg",
    images: [
      "assets/images/cabo-60w-studio.jpg",
      "assets/images/produtos_helio/cabo-basike-60w-typec-flyer.jpg"
    ],
    colors: [
      { name: "Preto Blindado", hex: "#1F2937", inStock: true }
    ],
    specs: {
      "Potência": "60W Alta Potência",
      "Comprimento": "1 metro em nylon trançado anti-quebra",
      "Conectores": "Type-C para Type-C"
    },
    description: "Cabo blindado de altíssima durabilidade. Suporta carregamento turbo de até 60W, perfeito para celulares e notebooks modernos."
  },

  // 11. Cabo Turbo Basike 12W Lightning Ba-CB0476
  {
    id: "cabo-basike-12w-lightning",
    name: "Cabo Turbo Basike 12W Lightning iPhone 1m Nylon Ba-CB0476",
    subtitle: "Nylon Trançado Anti-Rompimento com Carga Rápida e Transferência de Dados",
    category: "cabos",
    badge: "10% OFF",
    badgeType: "hot",
    originalPrice: 6.75,
    price: 6.10,
    wholesalePrice: 5.20,
    wholesaleMinQty: 10,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 4.8,
    reviewsCount: 190,
    stock: 45,
    featured: false,
    sku: "GZ-BASIKE-CB0476",
    heroImage: "assets/images/cabo-12w-studio.jpg",
    images: [
      "assets/images/cabo-12w-studio.jpg",
      "assets/images/produtos_helio/cabo-basike-12w-lightning-flyer.jpg"
    ],
    colors: [
      { name: "Preto Blindado", hex: "#1F2937", inStock: true }
    ],
    specs: {
      "Potência": "12W Carga Rápida",
      "Conexão": "USB-A para Lightning (iPhone)",
      "Comprimento": "1 metro"
    },
    description: "Cabo com reforço de nylon na junção do conector para nunca mais quebrar perto da ponta. Compatível com todos os modelos de iPhone."
  },

  // 12. Cabo Inova KV-873 Lightning 1m
  {
    id: "cabo-inova-kv873-lightning",
    name: "Cabo de Dados Inova KV-873 Lightning iPhone 12W 1m",
    subtitle: "Carregamento Rápido e Transmissão Segura de Dados",
    category: "cabos",
    badge: "SUPER ECONÔMICO",
    badgeType: "hot",
    originalPrice: 2.70,
    price: 2.45,
    wholesalePrice: 2.20,
    wholesaleMinQty: 20,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 4.8,
    reviewsCount: 220,
    stock: 80,
    featured: false,
    sku: "GZ-INOVA-KV873",
    heroImage: "assets/images/cabo-kv873-studio.jpg",
    images: [
      "assets/images/cabo-kv873-studio.jpg",
      "assets/images/produtos_helio/cabo-inova-kv873-lightning-flyer.jpg",
      "assets/images/produtos_helio/cabo-inova-kv871-box.jpg"
    ],
    colors: [
      { name: "Branco", hex: "#FFFFFF", inStock: true }
    ],
    specs: {
      "Potência": "12W",
      "Conexão": "Lightning para iPhone",
      "Comprimento": "1 metro"
    },
    description: "Cabo de alto giro com preço imbatível de R$ 2,45 para recarga e transferência de arquivos no computador."
  },

  // 13. Cabo Inova V8 Micro-USB MD-13477
  {
    id: "cabo-inova-v8-1m",
    name: "Cabo de Dados Inova V8 Micro-USB 1m MD-13477",
    subtitle: "Compatível com Caixas de Som, Celulares Android e Fones de Ouvido",
    category: "cabos",
    badge: "10% OFF",
    badgeType: "hot",
    originalPrice: 1.95,
    price: 1.75,
    wholesalePrice: 1.50,
    wholesaleMinQty: 20,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 4.8,
    reviewsCount: 310,
    stock: 100,
    featured: false,
    sku: "GZ-INOVA-13477",
    heroImage: "assets/images/cabo-v8-studio.jpg",
    images: [
      "assets/images/cabo-v8-studio.jpg",
      "assets/images/produtos_helio/cabo-inova-v8-1m-flyer.jpg",
      "assets/images/produtos_helio/cabo-inova-md13477-box.jpg"
    ],
    colors: [
      { name: "Preto", hex: "#111827", inStock: true }
    ],
    specs: {
      "Conexão": "USB para Micro-USB (V8)",
      "Comprimento": "1 metro",
      "Uso": "Celulares, caixinhas bluetooth, lanternas e controles"
    },
    description: "O cabo mais barato e funcional para abastecer acessórios eletrônicos do dia a dia por apenas R$ 1,75."
  },

  // 14. Suporte Moto Invas Articulado
  {
    id: "suporte-moto-invas",
    name: "Suporte de Celular para Moto Articulado Reforçado Invas",
    subtitle: "Fixação Segura no Retrovisor ou Guidão com Travamento Antivibração",
    category: "acessorios",
    badge: "ALTO GIRO",
    badgeType: "best",
    originalPrice: 18.40,
    price: 16.90,
    wholesalePrice: 14.50,
    wholesaleMinQty: 5,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 88,
    stock: 25,
    featured: true,
    sku: "GZ-INVAS-MOTO",
    heroImage: "assets/images/suporte-moto-studio.jpg",
    images: [
      "assets/images/suporte-moto-studio.jpg",
      "assets/images/produtos_helio/suporte-moto-focus.jpg",
      "assets/images/produtos_helio/suporte-moto-invas-flyer.jpg"
    ],
    colors: [
      { name: "Preto", hex: "#111827", inStock: true }
    ],
    specs: {
      "Fixação": "Compatível com retrovisor ou guidão de motocicleta e bicicleta",
      "Ajuste": "Garra em formato X com elástico de silicone de segurança",
      "Rotação": "360° para visualização horizontal ou vertical do GPS"
    },
    description: "Indispensável para motoboys e motociclistas. Segura o celular com firmeza mesmo em ruas com buracos e trepidação."
  },

  // 15. Suporte Celular com Ventosa Kapbom
  {
    id: "suporte-celular-ventosa-kapbom",
    name: "Suporte de Celular Veicular com Ventosa de Silicone Kapbom",
    subtitle: "Braço Articulado com Trava de Pressão para Painel ou Vidro",
    category: "acessorios",
    badge: "SUPER PREÇO",
    badgeType: "hot",
    originalPrice: 16.00,
    price: 14.41,
    wholesalePrice: 12.50,
    wholesaleMinQty: 5,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 4.8,
    reviewsCount: 95,
    stock: 30,
    featured: false,
    sku: "GZ-KAPBOM-VENTOSA",
    heroImage: "assets/images/suporte-ventosa-studio.jpg",
    images: [
      "assets/images/suporte-ventosa-studio.jpg",
      "assets/images/produtos_helio/suporte-ventosa-focus.jpg",
      "assets/images/produtos_helio/suporte-celular-ventosa-kapbom-flyer.jpg"
    ],
    colors: [
      { name: "Preto", hex: "#111827", inStock: true }
    ],
    specs: {
      "Fixação": "Ventosa de sucção ultra aderente com trava",
      "Abertura": "Acomoda smartphones de até 6.8 polegadas",
      "Ajuste": "Giro 360 graus"
    },
    description: "Suporte veicular resistente que gruda com força tanto no para-brisa quanto no painel do carro."
  },

  // 16. Kit Live Stream Ring Light
  {
    id: "kit-livestream-ringlight",
    name: "Kit Live Stream Iluminação Profissional Ring Light + Mini Tripé",
    subtitle: "Luz Circular LED com Ajuste de Tons (Quente, Neutro e Frio) e Suporte Celular",
    category: "acessorios",
    badge: "CRIADORES",
    badgeType: "best",
    originalPrice: 45.00,
    price: 39.90,
    wholesalePrice: 34.00,
    wholesaleMinQty: 3,
    installments: "4x de R$ 9,97",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 62,
    stock: 18,
    featured: true,
    sku: "GZ-RING-LIGHT",
    heroImage: "assets/images/kit-ringlight-studio.jpg",
    images: [
      "assets/images/kit-ringlight-studio.jpg",
      "assets/images/produtos_helio/kit-ringlight-focus.jpg",
      "assets/images/produtos_helio/kit-livestream-ringlight-flyer.jpg"
    ],
    colors: [
      { name: "Preto", hex: "#111827", inStock: true }
    ],
    specs: {
      "Alimentação": "USB compatível com carregador de celular ou notebook",
      "Controle": "Regulador de intensidade luminosa e temperatura de cor",
      "Acessórios": "Mini tripé de mesa articulado + suporte flexível para celular"
    },
    description: "Melhore a qualidade dos seus vídeos, lives no TikTok, maquiagem e chamadas de vídeo com iluminação uniforme que remove sombras indesejadas."
  },

  // 17. Tripé Profissional Articulado Live Phone Stand
  {
    id: "tripe-articulado-celular",
    name: "Tripé Profissional Articulado com Suporte Duplo para Celular",
    subtitle: "Estrutura Metálica com Ajuste de Altura e Braço 360° para Gravações e Lives",
    category: "acessorios",
    badge: "OFERTA",
    badgeType: "hot",
    originalPrice: 99.04,
    price: 69.90,
    wholesalePrice: 59.90,
    wholesaleMinQty: 2,
    installments: "6x de R$ 11,65",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 38,
    stock: 12,
    featured: false,
    sku: "GZ-TRIPE-DUPLO",
    heroImage: "assets/images/tripe-articulado-studio.jpg",
    images: [
      "assets/images/tripe-articulado-studio.jpg",
      "assets/images/produtos_helio/tripe-articulado-focus.jpg",
      "assets/images/produtos_helio/tripe-articulado-celular-flyer.jpg"
    ],
    colors: [
      { name: "Preto", hex: "#111827", inStock: true }
    ],
    specs: {
      "Capacidade": "Suporta 2 celulares simultaneamente ou celular + microfone",
      "Altura": "Ajuste telescópico com base reforçada de alta estabilidade",
      "Uso": "Gravação de receitas, podcasts, unboxing e transmissão ao vivo"
    },
    description: "Tripé completo para estúdio móvel. Permite gravar de cima para baixo (visão superior) ou frontal com estabilidade impecável."
  },

  // 18. Suporte de Mesa Tela Dupla Inova MOD-30261
  {
    id: "suporte-monitor-duplo-inova",
    name: "Suporte de Mesa Articulado para 2 Monitores (Tela Dupla) Inova MOD-30261",
    subtitle: "Pistão a Gás e Articulação Total para Monitores de 13\" a 32\" VESA",
    category: "perifericos",
    badge: "LINHA PRO",
    badgeType: "best",
    originalPrice: 159.00,
    price: 141.86,
    wholesalePrice: 125.00,
    wholesaleMinQty: 2,
    installments: "10x de R$ 14,18",
    pixDiscountPercent: 10,
    rating: 5.0,
    reviewsCount: 29,
    stock: 8,
    featured: true,
    sku: "GZ-INOVA-30261",
    heroImage: "assets/images/suporte-monitor-studio.jpg",
    images: [
      "assets/images/suporte-monitor-studio.jpg",
      "assets/images/produtos_helio/suporte-monitor-focus.jpg",
      "assets/images/produtos_helio/suporte-monitor-duplo-inova-flyer.jpg"
    ],
    colors: [
      { name: "Preto", hex: "#111827", inStock: true }
    ],
    specs: {
      "Padrão VESA": "75x75mm e 100x100mm",
      "Capacidade": "2 telas simultâneas de até 8kg cada",
      "Fixação": "Morsa de borda de mesa ou furação passa-cabo",
      "Movimentos": "Giro 360°, inclinação vertical e regulagem de altura"
    },
    description: "Transforme seu setup gamer ou de trabalho. Libera espaço na mesa e permite alinhar dois monitores lado a lado na altura correta dos olhos."
  },

  // 19. Suporte de Teto para TV Multivisão 19" a 56"
  {
    id: "suporte-teto-tv-multivisao",
    name: "Suporte de Teto para TV 19\" a 56\" Multivisão com Inclinação",
    subtitle: "Giro 360° e Inclinação de 15°, Estrutura de Aço de Alta Resistência",
    category: "acessorios",
    badge: "MULTIVISÃO",
    badgeType: "best",
    originalPrice: 105.00,
    price: 92.99,
    wholesalePrice: 82.00,
    wholesaleMinQty: 2,
    installments: "6x de R$ 15,49",
    pixDiscountPercent: 10,
    rating: 4.8,
    reviewsCount: 22,
    stock: 10,
    featured: false,
    sku: "GZ-MULTI-TV56",
    heroImage: "assets/images/suporte-tv-studio.jpg",
    images: [
      "assets/images/suporte-tv-studio.jpg",
      "assets/images/produtos_helio/suporte-tv-focus.jpg",
      "assets/images/produtos_helio/suporte-teto-tv-multivisao-flyer.jpg"
    ],
    colors: [
      { name: "Preto", hex: "#111827", inStock: true }
    ],
    specs: {
      "Compatibilidade": "TVs LED, LCD e Plasma de 19 a 56 polegadas",
      "Peso Suportado": "Até 35kg com garantia de fábrica",
      "Ajuste": "Tubo telescópico regulável com passagem interna de cabos"
    },
    description: "Ideal para quartos, varandas gourmet, academias e comércios que precisam de TV suspensa com excelente ângulo de visão."
  },

  // 20. Suporte de Teto Universal para Projetor Multivisão
  {
    id: "suporte-projetor-multivisao",
    name: "Suporte de Teto Universal para Projetor 360° Multivisão",
    subtitle: "Haste Telescópica Regulável e Articulação Esférica Multidirecional",
    category: "acessorios",
    badge: "MULTIVISÃO",
    badgeType: "best",
    originalPrice: 98.00,
    price: 86.00,
    wholesalePrice: 75.00,
    wholesaleMinQty: 2,
    installments: "6x de R$ 14,33",
    pixDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 19,
    stock: 7,
    featured: false,
    sku: "GZ-MULTI-PROJ",
    heroImage: "assets/images/suporte-projetor-studio.jpg",
    images: [
      "assets/images/suporte-projetor-studio.jpg",
      "assets/images/produtos_helio/suporte-projetor-focus.jpg",
      "assets/images/produtos_helio/suporte-projetor-multivisao-flyer.jpg"
    ],
    colors: [
      { name: "Preto", hex: "#111827", inStock: true }
    ],
    specs: {
      "Compatibilidade": "Universal para todas as marcas de projetores (Epson, BenQ, etc.)",
      "Rotação": "360 graus com inclinação angular de 45°",
      "Material": "Aço carbono com pintura eletrostática anticorrosiva"
    },
    description: "Fácil instalação e regulagem milimétrica para cinemas em casa, salas de aula, auditórios e igrejas."
  },

  // 21. Kit Fundo Fotográfico MLF-021
  {
    id: "kit-fundo-fotografico",
    name: "Kit Fundo Fotográfico Portátil com Suporte 2m x 2m mod MLF-021",
    subtitle: "Acompanha 2 Tecidos de Fundo (Verde Chroma Key e Preto), Tripés e Bolsa de Transporte",
    category: "acessorios",
    badge: "ESTÚDIO",
    badgeType: "best",
    originalPrice: 350.00,
    price: 321.00,
    wholesalePrice: 289.00,
    wholesaleMinQty: 1,
    installments: "12x de R$ 26,75",
    pixDiscountPercent: 10,
    rating: 5.0,
    reviewsCount: 15,
    stock: 5,
    featured: false,
    sku: "GZ-KIT-MLF021",
    heroImage: "assets/images/kit-fundo-studio.jpg",
    images: [
      "assets/images/kit-fundo-studio.jpg",
      "assets/images/produtos_helio/kit-fundo-focus.jpg",
      "assets/images/produtos_helio/kit-fundo-fotografico-flyer.jpg"
    ],
    colors: [
      { name: "Preto e Verde Chroma Key", hex: "#15803D", inStock: true }
    ],
    specs: {
      "Dimensões": "2 metros de largura por 2 metros de altura",
      "Itens Inclusos": "2 tripés telescópicos, barra transversal, 2 panos de fundo, grampos e bolsa",
      "Montagem": "Fácil e rápida sem ferramentas"
    },
    description: "Kit completo para gravação profissional de vídeos para YouTube, efeitos especiais Chroma Key e sessões fotográficas de produtos."
  },

  // 22. Fone Ouvido Kapbom Extra Bass
  {
    id: "fone-kapbom-extrabass",
    name: "Fone de Ouvido Intra-auricular Kapbom Extra Bass com Microfone",
    subtitle: "Conector P2 Universal, Cabo Emborrachado e Isolamento Acústico",
    category: "audio",
    badge: "POPULAR",
    badgeType: "hot",
    originalPrice: 9.90,
    price: 8.90,
    wholesalePrice: 7.50,
    wholesaleMinQty: 10,
    installments: "Preço especial à vista",
    pixDiscountPercent: 10,
    rating: 4.8,
    reviewsCount: 130,
    stock: 45,
    featured: false,
    sku: "GZ-KAPBOM-BASS",
    heroImage: "assets/images/fone-kapbom-studio.jpg",
    images: [
      "assets/images/fone-kapbom-studio.jpg",
      "assets/images/produtos_helio/fone-kapbom-extrabass-box.jpg",
      "assets/images/produtos_helio/fone-ouvido-mic-box.jpg"
    ],
    colors: [
      { name: "Branco", hex: "#FFFFFF", inStock: true }
    ],
    specs: {
      "Conector": "P2 3.5mm estéreo banhado",
      "Microfone": "Botão no cabo para atender chamadas",
      "Borrachas": "Silicone anatômico confortável"
    },
    description: "Fone com fio tradicional, ideal para reuniões, chamadas telefônicas e ouvir rádio/música sem precisar carregar bateria."
  }
];

// Configuração da Loja
const STORE_CONFIG = {
  name: "Gazzano Fonetech",
  tagline: "Tecnologia & Acessórios Premium",
  phone: "16994463387",
  formattedPhone: "(16) 99446-3387",
  whatsappUrl: "https://wa.me/5516994463387",
  location: "Região de Ribeirão Preto & Franca - SP | Atendimento para todo o Brasil",
  freeShippingThreshold: 150.00,
  coupons: {
    "GAZZANO10": { discountPercent: 10, description: "10% de desconto em todo o pedido" },
    "BEMVINDO": { discountPercent: 5, description: "5% de boas-vindas" },
    "FRETEGRATIS": { freeShipping: true, description: "Frete Cortesia Gazzano" }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PRODUCTS, STORE_CONFIG };
}
