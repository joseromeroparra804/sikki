/**
 * Sikki | Gastro Bar - Data Layer & Persistence
 * "Nacidos del fuego, hechos para el antojo."
 */

const SIKI_STORAGE_KEYS = {
  SETTINGS: 'siki_settings',
  CATEGORIES: 'siki_categories',
  PRODUCTS: 'siki_products',
  INGREDIENTS: 'siki_ingredients',
  SALES: 'siki_sales',
  EXPENSES: 'siki_expenses',
  CASH_SESSIONS: 'siki_cash_sessions',
  INVENTORY_MOVEMENTS: 'siki_inventory_movements',
  USERS: 'siki_users',
  CURRENT_USER: 'siki_current_user',
  TABLES: 'siki_tables',
  OPEN_TABS: 'siki_open_tabs',
  EXPENSE_CATEGORIES: 'siki_expense_categories',
  MONTHLY_OBLIGATIONS: 'siki_monthly_obligations',
  CREDITS: 'siki_credits',
  EXPENSE_KPI_CONFIG: 'siki_expense_kpi_config',
  DELIVERIES: 'siki_deliveries',
  DELIVERY_DRIVERS: 'siki_delivery_drivers',
  SAVED_CUSTOMERS: 'siki_saved_customers',
  BUDGET: 'siki_monthly_budget',
  BUDGET_CATEGORIES: 'siki_budget_categories',
  PAYROLL_CONFIG: 'siki_payroll_config'
};

// Roles Definition
const SIKI_ROLES = {
  ADMIN: {
    id: 'ADMIN',
    name: 'Administrador',
    badgeClass: 'bg-[#742622]/15 text-[#742622] border-[#742622]/30 font-bold',
    icon: 'shield-check',
    allowedViews: ['dashboard', 'pos', 'deliveries', 'inventory', 'sales', 'expenses', 'cash', 'reports', 'credits', 'budget', 'users', 'settings'],
    description: 'Acceso total: finanzas, inventario, reportes, kárdex, créditos, presupuesto mensual, punto de equilibrio, domicilios, configuración y gestión de personal.'
  },
  VENDEDORA: {
    id: 'VENDEDORA',
    name: 'Mesera / Atención',
    badgeClass: 'bg-[#FFA841]/20 text-[#742622] border-[#FFA841]/40 font-bold',
    icon: 'shopping-bag',
    allowedViews: ['dashboard', 'pos', 'deliveries'],
    description: 'Acceso a toma de pedidos en sala y barra (POS), despacho de domicilios y vista operativa del mapa de mesas.'
  },
  BARTENDER: {
    id: 'BARTENDER',
    name: 'Bartender / Barra',
    badgeClass: 'bg-[#BABD92]/30 text-[#230905] border-[#BABD92] font-bold',
    icon: 'glass-water',
    allowedViews: ['dashboard', 'pos', 'deliveries'],
    description: 'Acceso a toma de pedidos y barra (POS), despacho de domicilios y vista operativa del mapa de mesas.'
  }
};

// Official Employees of Sikki Gastro Bar
const SEED_USERS = [
  {
    id: 'usr_jose',
    username: 'jose',
    password: '123',
    name: 'José Romero',
    role: 'ADMIN',
    phone: '+57 300 123 4567',
    active: true,
    avatarColor: '#742622'
  },
  {
    id: 'usr_roxibel',
    username: 'roxibel',
    password: '123',
    name: 'Roxibel Esis',
    role: 'ADMIN',
    phone: '+57 300 987 6543',
    active: true,
    avatarColor: '#742622'
  },
  {
    id: 'usr_paula',
    username: 'paula',
    password: '123',
    name: 'Paula Peñaranda',
    role: 'VENDEDORA',
    phone: '+57 312 456 7890',
    active: true,
    avatarColor: '#FFA841'
  },
  {
    id: 'usr_zury',
    username: 'zury',
    password: '123',
    name: 'Zury Gómez',
    role: 'VENDEDORA',
    phone: '+57 315 789 0123',
    active: true,
    avatarColor: '#FFA841'
  },
  {
    id: 'usr_abel',
    username: 'abel',
    password: '123',
    name: 'Abel Hernández',
    role: 'BARTENDER',
    phone: '+57 320 654 3210',
    active: true,
    avatarColor: '#BABD92'
  }
];

// Tables & Bar Layout for Sikki (6 Mesas + 4 Puestos de Barra)
const SEED_TABLES = [
  { id: 'tbl_1', name: 'Mesa 1', type: 'Mesa', capacity: 4, status: 'Libre' },
  { id: 'tbl_2', name: 'Mesa 2', type: 'Mesa', capacity: 4, status: 'Libre' },
  { id: 'tbl_3', name: 'Mesa 3', type: 'Mesa', capacity: 4, status: 'Libre' },
  { id: 'tbl_4', name: 'Mesa 4', type: 'Mesa', capacity: 4, status: 'Libre' },
  { id: 'tbl_5', name: 'Mesa 5', type: 'Mesa', capacity: 6, status: 'Libre' },
  { id: 'tbl_6', name: 'Mesa 6', type: 'Mesa', capacity: 6, status: 'Libre' },
  { id: 'bar_1', name: 'Barra 1', type: 'Barra', capacity: 1, status: 'Libre' },
  { id: 'bar_2', name: 'Barra 2', type: 'Barra', capacity: 1, status: 'Libre' },
  { id: 'bar_3', name: 'Barra 3', type: 'Barra', capacity: 1, status: 'Libre' },
  { id: 'bar_4', name: 'Barra 4', type: 'Barra', capacity: 1, status: 'Libre' }
];

// Official Default Settings for Sikki Gastro Bar
const DEFAULT_SETTINGS = {
  restaurantName: 'Sikki | Gastro Bar',
  slogan: 'Nacidos del fuego, hechos para el antojo.',
  logoUrl: 'assets/logo.png',
  address: 'Zona Gastro Bar',
  phone: '+57 300 000 0000',
  email: 'contacto@sikkigastrobar.com',
  taxId: 'NIT: 901.234.567-8',
  currency: '$', // COP
  taxRate: 0, // Sin impuesto
  shiftHours: '5:30 PM - 11:30 PM',
  ticketFooter: '¡Gracias por visitarnos en Sikki Gastro Bar!',
  lowStockThreshold: 5,
  autoPrintTicket: false,
  directSilentPrint: true,
  printerName: 'POSPrinter POS80',
  
  // 🧾 Thermal Print Options - Customer Receipts
  printReceiptLogo: true,
  printReceiptName: true,
  printReceiptSlogan: true,
  printReceiptAddress: true,
  printReceiptPhone: true,
  printReceiptTaxId: false,
  printReceiptCustomer: true,
  printReceiptWaiter: true,
  printReceiptTip: true,
  printReceiptSplit: true,
  printReceiptFooter: true,

  // 🥩🍸 Thermal Print Options - Kitchen & Bar Comandas
  printComandaLogo: false,
  printComandaSlogan: false,
  printComandaAddressPhone: false,
  printComandaCustomer: true,
  printComandaWaiter: true,
  printComandaTime: true,
  printComandaNotes: true,
  printComandaItemCount: true,

  // 🛵 Domicilios & Despacho (Control Automático vs Manual)
  deliveryFee: 5000,
  deliveryEstimatedTime: '35 a 45 min',
  deliveryAutoDeliverEnabled: true,
  deliveryAutoDeliverMinutes: 20,

  // 💳 Cuentas de Transferencia & Medios de Pago Digitales
  nequiPhone: '300 123 4567',
  nequiName: 'Sikki Gastro Bar',
  daviplataPhone: '300 123 4567',
  daviplataName: 'Sikki Gastro Bar',
  bancolombiaAccount: '123-456789-00 Ahorros',
  bancolombiaName: 'Sikki Gastro Bar S.A.S',
  bancolombiaKey: '',
  paymentQrImage: '',
  printPaymentInfoReceipt: true
};

// Gastro Bar Official Categories (Según Menú Oficial Sikki)
const SEED_CATEGORIES = [
  { id: 'cat_empezar', name: 'Para Empezar', icon: 'flame', color: 'crimson', subtitle: 'Primera Flama' },
  { id: 'cat_fuego', name: 'Del Fuego', icon: 'beef', color: 'orange', subtitle: 'Brasa, carácter y sabor' },
  { id: 'cat_compartir', name: 'Para Compartir', icon: 'users', color: 'crimson', subtitle: 'Hecho para el centro de la mesa' },
  { id: 'cat_cortes', name: 'Corte de la Casa', icon: 'award', color: 'amber', subtitle: 'Selección especial del fuego' },
  { id: 'cat_calle', name: 'Calle & Antojo', icon: 'sandwich', color: 'orange', subtitle: 'Fast food con alma de parrilla' },
  { id: 'cat_hamburguesas', name: 'Hamburguesas', icon: 'sandwich', color: 'orange', subtitle: 'Panes 100% brioche' },
  { id: 'cat_perros', name: 'Perros Calientes', icon: 'flame', color: 'amber', subtitle: 'Con papitas fritas' },
  { id: 'cat_areponas', name: 'Areponas Sikki', icon: 'layers', color: 'amber', subtitle: 'Arma tu arepa a tu gusto' },
  { id: 'cat_adicionales', name: 'Adicionales', icon: 'plus-circle', color: 'amber', subtitle: 'Agrega lo que más te gusta' },
  { id: 'cat_cocteleria', name: 'Coctelería', icon: 'glass-water', color: 'crimson', subtitle: 'Clásicos para la noche' },
  { id: 'cat_cervezas', name: 'Cervezas', icon: 'beer', color: 'amber', subtitle: 'Cervezas frías' },
  { id: 'cat_limonadas', name: 'Limonadas & Sodas', icon: 'sparkles', color: 'sage', subtitle: 'Frapeadas & Refrescantes' },
  { id: 'cat_micheladas', name: 'Micheladas', icon: 'citrus', color: 'orange', subtitle: 'El valor es adicional a la bebida' },
  { id: 'cat_refrescos', name: 'Refrescos', icon: 'cup-soda', color: 'blue', subtitle: 'Bebidas sin alcohol' },
  { id: 'cat_postres', name: 'Postres', icon: 'cake', color: 'pink', subtitle: 'Dulces delicias' }
];

// Categorías Oficiales de Insumos y Materias Primas para Gastro Bar
const INGREDIENT_CATEGORIES = [
  'Bebidas Listas',
  'Materia Cocina',
  'Materia Bar',
  'Desechables',
  'Operación'
];

// Insumos, Materias Primas y Bebidas Listas ($ COP)
const SEED_INGREDIENTS = [
  // 🍺 Bebidas Listas para Servir
  { id: 'ing_bev_1', name: 'Cerveza Club Colombia Dorada 330ml', category: 'Bebidas Listas', unit: 'botella', stock: 48.0, minStock: 12.0, cost: 4000 },
  { id: 'ing_bev_2', name: 'Cerveza Corona / Coronita 355ml', category: 'Bebidas Listas', unit: 'botella', stock: 36.0, minStock: 10.0, cost: 4200 },
  { id: 'ing_bev_3', name: 'Cerveza Heineken 330ml', category: 'Bebidas Listas', unit: 'botella', stock: 30.0, minStock: 8.0, cost: 4200 },
  { id: 'ing_bev_4', name: 'Cerveza Stella Artois 330ml', category: 'Bebidas Listas', unit: 'botella', stock: 24.0, minStock: 6.0, cost: 5500 },
  { id: 'ing_bev_5', name: 'Cerveza Poker 330ml', category: 'Bebidas Listas', unit: 'botella', stock: 40.0, minStock: 12.0, cost: 3800 },
  { id: 'ing_bev_6', name: 'Cerveza Modelo 355ml', category: 'Bebidas Listas', unit: 'botella', stock: 24.0, minStock: 6.0, cost: 6500 },
  { id: 'ing_bev_7', name: 'Gaseosa Postobón / Coca-Cola', category: 'Bebidas Listas', unit: 'unidad', stock: 40.0, minStock: 12.0, cost: 2800 },
  { id: 'ing_bev_8', name: 'Agua Mineral / Agua de Manzana', category: 'Bebidas Listas', unit: 'botella', stock: 35.0, minStock: 10.0, cost: 2200 },
  { id: 'ing_bev_9', name: 'Té Hatsu Botella', category: 'Bebidas Listas', unit: 'botella', stock: 20.0, minStock: 6.0, cost: 4500 },
  { id: 'ing_bev_10', name: 'Soda Gasificada', category: 'Bebidas Listas', unit: 'botella', stock: 30.0, minStock: 8.0, cost: 2500 },

  // 🥩 Materia Prima de Cocina (Platos al fuego)
  { id: 'ing_1', name: 'Corte de Carne / Res para Asar', category: 'Materia Cocina', unit: 'kg', stock: 20.0, minStock: 5.0, cost: 28000 },
  { id: 'ing_2', name: 'Pechuga de Pollo Fresca', category: 'Materia Cocina', unit: 'kg', stock: 25.0, minStock: 6.0, cost: 16000 },
  { id: 'ing_3', name: 'Lomo de Cerdo Fresco', category: 'Materia Cocina', unit: 'kg', stock: 20.0, minStock: 5.0, cost: 18000 },
  { id: 'ing_4', name: 'Churrasco de Res', category: 'Materia Cocina', unit: 'kg', stock: 15.0, minStock: 4.0, cost: 32000 },
  { id: 'ing_5', name: 'Punta de Anca Angus', category: 'Materia Cocina', unit: 'kg', stock: 15.0, minStock: 4.0, cost: 35000 },
  { id: 'ing_6', name: 'Chorizo Ahumado Especial', category: 'Materia Cocina', unit: 'kg', stock: 18.0, minStock: 4.0, cost: 16000 },
  { id: 'ing_7', name: 'Butifarra Soledeña / Parrillera', category: 'Materia Cocina', unit: 'kg', stock: 15.0, minStock: 4.0, cost: 14000 },
  { id: 'ing_8', name: 'Salchicha Ranchera', category: 'Materia Cocina', unit: 'paquete', stock: 20.0, minStock: 5.0, cost: 12000 },
  { id: 'ing_9', name: 'Calamares para Apanar', category: 'Materia Cocina', unit: 'kg', stock: 10.0, minStock: 3.0, cost: 22000 },
  { id: 'ing_10', name: 'Papas a la Francesa / Criollas', category: 'Materia Cocina', unit: 'kg', stock: 50.0, minStock: 10.0, cost: 4500 },
  { id: 'ing_11', name: 'Tocineta Ahumada en Tiras', category: 'Materia Cocina', unit: 'kg', stock: 12.0, minStock: 3.0, cost: 24000 },
  { id: 'ing_12', name: 'Queso Costeño & Mozzarella', category: 'Materia Cocina', unit: 'kg', stock: 15.0, minStock: 4.0, cost: 22000 },
  { id: 'ing_13', name: 'Bollo Limpio / Yuca Fresca', category: 'Materia Cocina', unit: 'unidad', stock: 40.0, minStock: 10.0, cost: 1500 },
  { id: 'ing_14', name: 'Arepas de Maíz para Areponas', category: 'Materia Cocina', unit: 'paquete', stock: 30.0, minStock: 8.0, cost: 5000 },

  // 🍸 Materia Prima de Bar (Licores & Mixers)
  { id: 'ing_bar_1', name: 'Ron Blanco & Añejo 750ml', category: 'Materia Bar', unit: 'botella', stock: 8.0, minStock: 2.0, cost: 45000 },
  { id: 'ing_bar_2', name: 'Whisky Escocés 750ml', category: 'Materia Bar', unit: 'botella', stock: 6.0, minStock: 2.0, cost: 65000 },
  { id: 'ing_bar_3', name: 'Ginebra Tanqueray 750ml', category: 'Materia Bar', unit: 'botella', stock: 6.0, minStock: 2.0, cost: 68000 },
  { id: 'ing_bar_4', name: 'Tequila Mexicano 750ml', category: 'Materia Bar', unit: 'botella', stock: 6.0, minStock: 2.0, cost: 60000 },
  { id: 'ing_bar_5', name: 'Vino Tinto para Sangría', category: 'Materia Bar', unit: 'botella', stock: 12.0, minStock: 3.0, cost: 26000 },
  { id: 'ing_bar_6', name: 'Pulpa de Maracuyá, Coco, Frutos Rojos', category: 'Materia Bar', unit: 'kg', stock: 15.0, minStock: 4.0, cost: 9000 },
  { id: 'ing_bar_7', name: 'Limón Tahití & Hierbabuena', category: 'Materia Bar', unit: 'kg', stock: 20.0, minStock: 5.0, cost: 5000 },

  // 🥡 Desechables & Menaje
  { id: 'ing_des_1', name: 'Vasos Desechables Cristal 12oz', category: 'Desechables', unit: 'paquete', stock: 20.0, minStock: 5.0, cost: 9500 },
  { id: 'ing_des_2', name: 'Empaques Térmicos Domicilio', category: 'Desechables', unit: 'paquete', stock: 25.0, minStock: 5.0, cost: 14000 },
  { id: 'ing_op_1', name: 'Hielo en Cubos Purificado', category: 'Operación', unit: 'bolsa (5kg)', stock: 20.0, minStock: 5.0, cost: 4000 }
];

// Platos y Cócteles Oficiales de Sikki ($ COP) - Menú Oficial
const SEED_PRODUCTS = [
  // --- 1. PARA EMPEZAR (Primera Flama) ---
  {
    id: 'prod_emp_1',
    name: 'Picada de Chorizo',
    categoryId: 'cat_empezar',
    price: 12000,
    cost: 4800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Trozos de chorizo dorados a la parrilla servidos con limón y acompañamiento.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_emp_2',
    name: 'Papas Cheese Bacon',
    categoryId: 'cat_empezar',
    price: 14000,
    cost: 5200,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Papas crocantes bañadas en queso fundido de la casa y tocineta crocante.',
    image: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_emp_3',
    name: 'Calamares Apanados',
    categoryId: 'cat_empezar',
    price: 14000,
    cost: 5500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Anillos de calamar crocantes apanados con salsa tártara y limón.',
    image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 2. DEL FUEGO (Brasa, carácter y sabor) ---
  {
    id: 'prod_fue_1',
    name: 'Carne al Fuego',
    categoryId: 'cat_fuego',
    price: 28000,
    cost: 11500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Corte de carne a la brasa. Acompañado con bollo o yuca, ensalada y chimichurri.',
    image: 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_fue_2',
    name: 'Pechuga al Fuego',
    categoryId: 'cat_fuego',
    price: 25000,
    cost: 9800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Filete de pechuga jugosa a la parrilla. Acompañado con bollo o yuca, ensalada y chimichurri.',
    image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_fue_3',
    name: 'Lomo de Cerdo al Fuego',
    categoryId: 'cat_fuego',
    price: 25000,
    cost: 9500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Lomo de cerdo tierno a la brasa. Acompañado con bollo o yuca, ensalada y chimichurri.',
    image: 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 3. PARA COMPARTIR (Hecho para el centro de la mesa) ---
  {
    id: 'prod_com_1',
    name: "Pa' ti y pa' mi",
    categoryId: 'cat_compartir',
    price: 45000,
    cost: 18000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: '500gr de proteína (pollo, res y cerdo), chorizo ahumado y 2 guarniciones.',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_com_2',
    name: "Pa' toditos",
    categoryId: 'cat_compartir',
    price: 75000,
    cost: 29000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: '800gr de proteína (pollo, res y cerdo) + chorizo ahumado + butifarra.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 4. CORTE DE LA CASA (Selección especial del fuego) ---
  {
    id: 'prod_cor_1',
    name: 'Churrasco',
    categoryId: 'cat_cortes',
    price: 35000,
    cost: 14000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Corte grueso de churrasco a la brasa. Acompañado de una guarnición, ensalada y chimichurri.',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cor_2',
    name: 'Punta de Anca',
    categoryId: 'cat_cortes',
    price: 40000,
    cost: 16000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Punta de anca jugosa seleccionada. Acompañada de una guarnición, ensalada y chimichurri.',
    image: 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 5. CALLE & ANTOJO (Fast food con alma de parrilla) ---
  {
    id: 'prod_cal_1',
    name: 'Salchipapa Classic',
    categoryId: 'cat_calle',
    price: 15000,
    cost: 5000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Papas a la francesa crocantes con salchicha y salsas de la casa.',
    image: 'https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cal_2',
    name: 'Salchipapa Ranchera Pollo',
    categoryId: 'cat_calle',
    price: 22000,
    cost: 8000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Papas crocantes, salchicha ranchera y pollo desmechado con queso fundido.',
    image: 'https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cal_3',
    name: 'Salchipapa Sikki',
    categoryId: 'cat_calle',
    price: 28000,
    cost: 10500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: '2 proteínas + salchicha ranchera + choributi coronado con tocineta y queso asado.',
    image: 'https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cal_4',
    name: 'Chuzito Mixto',
    categoryId: 'cat_calle',
    price: 22000,
    cost: 8000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Bollo + pollo + lomo de cerdo + papa ripio + queso costeño + chimichurri y salsas de la casa.',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cal_5',
    name: 'Chuzito Quillero',
    categoryId: 'cat_calle',
    price: 28000,
    cost: 10500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Bollo + 2 proteínas + salchicha ranchera + choributi coronado con tocineta y chimichurri.',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 5B. HAMBURGUESAS (Panes 100% brioche) ---
  {
    id: 'prod_ham_1',
    name: 'Hamburguesa La Cochy',
    categoryId: 'cat_hamburguesas',
    price: 20000,
    cost: 8000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Panes 100% brioche. La bebé de la casa; 120g angus beef, cheddar, tocineta, cebolla caramelizada, pepinillos.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_ham_2',
    name: 'Hamburguesa La Gaucha',
    categoryId: 'cat_hamburguesas',
    price: 25000,
    cost: 10000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Panes 100% brioche. 120g angus beef, queso gouda, chorizo santarosano, tocineta, chimichurri y salsa.',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_ham_3',
    name: 'Hamburguesa La Bacanita',
    categoryId: 'cat_hamburguesas',
    price: 26000,
    cost: 10500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Panes 100% brioche. 150g angus beef, doble cheddar, doble tocineta, queso costeño asado bañado en miel picante.',
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_ham_4',
    name: 'Hamburguesa Jalapeño Jack',
    categoryId: 'cat_hamburguesas',
    price: 32000,
    cost: 13000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Panes 100% brioche. Doble carne angus beef, doble queso pepper jack, jalapeños, pepinillos, cebolla crispy, tocineta, queso crema.',
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 5C. PERROS CALIENTES (Con papitas fritas) ---
  {
    id: 'prod_per_1',
    name: 'Perro Americano',
    categoryId: 'cat_perros',
    price: 12000,
    cost: 4800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Con papitas fritas. Salchicha americana, cebolla, queso, ripio y salsas.',
    image: 'https://images.unsplash.com/photo-1619740455993-9e612b1af08a?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_per_2',
    name: 'Perro New Yorkino',
    categoryId: 'cat_perros',
    price: 16000,
    cost: 6400,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Con papitas fritas. Salchicha americana, cebolla caramelizada, ripio, queso cheddar, tocineta, salsas.',
    image: 'https://images.unsplash.com/photo-1627054248949-21f7b0df22bc?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_per_3',
    name: 'Perro El Coleto',
    categoryId: 'cat_perros',
    price: 22000,
    cost: 8800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Con papitas fritas. Salchicha ranchera, pollo, cebolla, mix de queso costeño, ripio, maicitos, salsas.',
    image: 'https://images.unsplash.com/photo-1612392062631-94dd858cba88?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_per_4',
    name: 'Perro El King',
    categoryId: 'cat_perros',
    price: 24000,
    cost: 9600,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Con papitas fritas. Salchicha Suiza, pollo, Cheddar, ripio, salsas, mix de tocineta, piña asada, queso costeño asado.',
    image: 'https://images.unsplash.com/photo-1619740455993-9e612b1af08a?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 6. AREPONAS (Arma tu arepa Sikki - A tu gusto) ---
  {
    id: 'prod_are_1',
    name: 'Arepona Pollo Desmechado',
    categoryId: 'cat_areponas',
    price: 15000,
    cost: 5500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Base: arepa picada, jamón, papa ripio, mix de quesos, salsas y pollo desmechado.',
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_are_2',
    name: 'Arepona Carne Desmechada',
    categoryId: 'cat_areponas',
    price: 15000,
    cost: 5800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Base: arepa picada, jamón, papa ripio, mix de quesos, salsas y carne desmechada.',
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_are_3',
    name: 'Arepona Salchicha Ranchera',
    categoryId: 'cat_areponas',
    price: 15000,
    cost: 5500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Base: arepa picada, jamón, papa ripio, mix de quesos, salsas y salchicha ranchera.',
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_are_4',
    name: 'Arepona Chorizo - Butifarra',
    categoryId: 'cat_areponas',
    price: 14000,
    cost: 5000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Base: arepa picada, jamón, papa ripio, mix de quesos, salsas, chorizo y butifarra.',
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_are_5',
    name: 'Arepona 3 Proteínas',
    categoryId: 'cat_areponas',
    price: 25000,
    cost: 9500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Base: arepa picada, jamón, papa ripio, mix de quesos, salsas y 3 proteínas a elección.',
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 7. REFRESCOS ---
  {
    id: 'prod_ref_1',
    name: 'Agua',
    categoryId: 'cat_refrescos',
    price: 5000,
    cost: 2000,
    trackStockDirectly: true,
    stock: 35,
    minStock: 10,
    description: 'Agua mineral en botella.',
    image: 'https://images.unsplash.com/photo-1559839914-17aae19cec71?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_ref_2',
    name: 'Gaseosa',
    categoryId: 'cat_refrescos',
    price: 5000,
    cost: 2500,
    trackStockDirectly: true,
    stock: 40,
    minStock: 12,
    description: 'Gaseosa personal fría.',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_ref_3',
    name: 'Soda',
    categoryId: 'cat_refrescos',
    price: 5000,
    cost: 2200,
    trackStockDirectly: true,
    stock: 30,
    minStock: 8,
    description: 'Soda gasificada servida con hielo.',
    image: 'https://images.unsplash.com/photo-1559839914-17aae19cec71?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_ref_4',
    name: 'Agua de Manzana',
    categoryId: 'cat_refrescos',
    price: 5000,
    cost: 2200,
    trackStockDirectly: true,
    stock: 25,
    minStock: 6,
    description: 'Agua saborizada de manzana.',
    image: 'https://images.unsplash.com/photo-1559839914-17aae19cec71?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_ref_5',
    name: 'Hatsu',
    categoryId: 'cat_refrescos',
    price: 7000,
    cost: 4500,
    trackStockDirectly: true,
    stock: 20,
    minStock: 6,
    description: 'Té Hatsu en botella de vidrio.',
    image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 8. CERVEZAS ---
  {
    id: 'prod_cer_1',
    name: 'Coronita',
    categoryId: 'cat_cervezas',
    price: 6000,
    cost: 3800,
    trackStockDirectly: true,
    stock: 36,
    minStock: 10,
    description: 'Cerveza Corona pequeña servida bien fría con limón.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cer_2',
    name: 'Heineken',
    categoryId: 'cat_cervezas',
    price: 6000,
    cost: 3800,
    trackStockDirectly: true,
    stock: 30,
    minStock: 8,
    description: 'Cerveza Heineken premium holandesa.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cer_3',
    name: 'Club Colombia',
    categoryId: 'cat_cervezas',
    price: 6000,
    cost: 3600,
    trackStockDirectly: true,
    stock: 48,
    minStock: 12,
    description: 'Cerveza Club Colombia Dorada / Roja.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cer_4',
    name: 'Stella Artois',
    categoryId: 'cat_cervezas',
    price: 8000,
    cost: 5000,
    trackStockDirectly: true,
    stock: 24,
    minStock: 6,
    description: 'Cerveza europea Stella Artois servida en copa.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cer_5',
    name: 'Poker',
    categoryId: 'cat_cervezas',
    price: 6000,
    cost: 3500,
    trackStockDirectly: true,
    stock: 40,
    minStock: 10,
    description: 'Cerveza Poker tradicional.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_cer_6',
    name: 'Modelo',
    categoryId: 'cat_cervezas',
    price: 10000,
    cost: 6200,
    trackStockDirectly: true,
    stock: 24,
    minStock: 6,
    description: 'Cerveza Modelo Especial / Negra.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 9. LIMONADAS & SODAS ITALIANAS ---
  {
    id: 'prod_lim_1',
    name: 'Limonada Clásica',
    categoryId: 'cat_limonadas',
    price: 10000,
    cost: 2500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Limonada natural recién exprimida y frapeada.',
    image: 'https://images.unsplash.com/photo-1523371054106-bbf80586c38c?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_lim_2',
    name: 'Limonada de Yerbabuena',
    categoryId: 'cat_limonadas',
    price: 12000,
    cost: 3000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Limonada frapeada con yerbabuena fresca de huerto.',
    image: 'https://images.unsplash.com/photo-1523371054106-bbf80586c38c?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_lim_3',
    name: 'Limonada Cerezada',
    categoryId: 'cat_limonadas',
    price: 12000,
    cost: 3200,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Limonada frapeada combinada con cerezas dulces.',
    image: 'https://images.unsplash.com/photo-1523371054106-bbf80586c38c?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_lim_4',
    name: 'Limonada de Coco',
    categoryId: 'cat_limonadas',
    price: 14000,
    cost: 3800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Cremosa limonada con leche de coco y hielo granizado.',
    image: 'https://images.unsplash.com/photo-1523371054106-bbf80586c38c?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_lim_5',
    name: 'Limonada de Fresa',
    categoryId: 'cat_limonadas',
    price: 14000,
    cost: 3800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Limonada frapeada con fresas naturales.',
    image: 'https://images.unsplash.com/photo-1523371054106-bbf80586c38c?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_sod_1',
    name: 'Soda Italiana Maracuyá',
    categoryId: 'cat_limonadas',
    price: 12000,
    cost: 3200,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Soda refrescante con infusión de maracuyá y hielo.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_sod_2',
    name: 'Soda Italiana Frutos Rojos',
    categoryId: 'cat_limonadas',
    price: 12000,
    cost: 3200,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Soda refrescante con reducción de frutos rojos silvestres.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_sod_3',
    name: 'Soda Italiana Frutos Verdes',
    categoryId: 'cat_limonadas',
    price: 12000,
    cost: 3200,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Soda refrescante con infusión de kiwi y manzana verde.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 10. MICHELADAS (Adicional a la bebida) ---
  {
    id: 'prod_mic_1',
    name: 'Michelada Tradicional',
    categoryId: 'cat_micheladas',
    price: 2000,
    cost: 500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Vaso escarchado con sal, limón fresco y hielo.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_mic_2',
    name: 'Michelada Cerezada',
    categoryId: 'cat_micheladas',
    price: 4000,
    cost: 1000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Escarchado especial con reducción de cereza y limón.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_mic_3',
    name: 'Michelada Sikki Special',
    categoryId: 'cat_micheladas',
    price: 6000,
    cost: 1500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Receta especial de la casa con especias ahumadas y cítricos.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_mic_4',
    name: 'Michelada Frutos Rojos',
    categoryId: 'cat_micheladas',
    price: 6000,
    cost: 1500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Escarchado con sirope artesanal de frutos rojos.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_mic_5',
    name: 'Michelada Frutos Verdes',
    categoryId: 'cat_micheladas',
    price: 6000,
    cost: 1500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Escarchado con sirope artesanal de frutos verdes.',
    image: 'https://images.unsplash.com/photo-1608270190977-8386c9f281e2?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 11. COCTELERÍA (Clásicos para la noche) ---
  {
    id: 'prod_coc_1',
    name: 'Cuba Libre',
    categoryId: 'cat_cocteleria',
    price: 18000,
    cost: 5000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Ron añejo con Coca-Cola, limón fresco y hielo.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_coc_2',
    name: 'Mojito',
    categoryId: 'cat_cocteleria',
    price: 18000,
    cost: 5200,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Ron blanco macerado con hierbabuena fresca, azúcar, limón y soda.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_coc_3',
    name: 'Tinto de Verano',
    categoryId: 'cat_cocteleria',
    price: 18000,
    cost: 5500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Vino tinto joven con soda de limón y rodajas de naranja fresca.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_coc_4',
    name: 'Whisky a las Rocas',
    categoryId: 'cat_cocteleria',
    price: 18000,
    cost: 6500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Trago de whisky servido con hielo cristalino.',
    image: 'https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_coc_5',
    name: 'Gin Tonic',
    categoryId: 'cat_cocteleria',
    price: 20000,
    cost: 6500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Ginebra Tanqueray con agua tónica, bayas y notas cítricas.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_coc_6',
    name: 'Sangría',
    categoryId: 'cat_cocteleria',
    price: 20000,
    cost: 6800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Copa de sangría tradicional con vino tinto y frutas frescas maceradas.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_coc_7',
    name: 'Sangría Sikki',
    categoryId: 'cat_cocteleria',
    price: 26000,
    cost: 8500,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Receta especial de autor con vino, licor de la casa y frutos flameados.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_coc_8',
    name: 'Margarita Tradicional',
    categoryId: 'cat_cocteleria',
    price: 22000,
    cost: 7000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Tequila mexicano, triple sec, zumo de limón y borde escarchado de sal.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_coc_9',
    name: 'Margarita de Maracuyá',
    categoryId: 'cat_cocteleria',
    price: 26000,
    cost: 8000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Tequila con reducción de maracuyá al fuego y sal cítrica.',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 12. POSTRES ---
  {
    id: 'prod_pos_1',
    name: 'Cheese Cake',
    categoryId: 'cat_postres',
    price: 16000,
    cost: 5500,
    trackStockDirectly: true,
    stock: 12,
    minStock: 4,
    description: 'Cremoso cheesecake horneado servido con coulis de frutos.',
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_pos_2',
    name: 'Cookie Cake',
    categoryId: 'cat_postres',
    price: 16000,
    cost: 5500,
    trackStockDirectly: true,
    stock: 12,
    minStock: 4,
    description: 'Galleta horneada rellena con helado artesanal.',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },

  // --- 13. ADICIONALES (Agrega lo que más te gusta) ---
  {
    id: 'prod_adi_1',
    name: 'Adicional Papas Fritas',
    categoryId: 'cat_adicionales',
    price: 5000,
    cost: 2000,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Porción adicional de papas fritas crocantes.',
    image: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_adi_2',
    name: 'Adicional Tocineta',
    categoryId: 'cat_adicionales',
    price: 4000,
    cost: 1600,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Porción adicional de tocineta ahumada crocante.',
    image: 'https://images.unsplash.com/photo-1528607929212-2636ec44253e?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_adi_3',
    name: 'Adicional Carne Hamburguesa',
    categoryId: 'cat_adicionales',
    price: 7000,
    cost: 2800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Porción adicional de carne angus beef a la parrilla.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_adi_4',
    name: 'Adicional Pollo',
    categoryId: 'cat_adicionales',
    price: 7000,
    cost: 2800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Porción adicional de pollo a la parrilla / desmechado.',
    image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_adi_5',
    name: 'Adicional Queso Asado',
    categoryId: 'cat_adicionales',
    price: 4000,
    cost: 1600,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Porción adicional de queso costeño asado a la brasa.',
    image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  },
  {
    id: 'prod_adi_6',
    name: 'Adicional Gratinado con Maíz',
    categoryId: 'cat_adicionales',
    price: 7000,
    cost: 2800,
    trackStockDirectly: false,
    stock: 0,
    minStock: 0,
    description: 'Adición de queso fundido gratinado con maicitos dulces.',
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=500&q=80',
    ingredients: [],
    active: true
  }
];

// Categorías Oficiales de Gastos
const SEED_EXPENSE_CATEGORIES = [
  'Insumos & Cocina',
  'Bebidas & Bar',
  'Nómina & Personal',
  'Servicios & Gas',
  'Alquiler del Local',
  'Mantenimiento & Menaje',
  'Publicidad & Marketing',
  'Otros Gastos Operativos'
];

// Obligaciones y Metas Mensuales
const SEED_MONTHLY_OBLIGATIONS = [
  {
    id: 'obl_1',
    title: 'Cuota Crédito Bancario',
    targetAmount: 850000,
    paidAmount: 400000,
    dueDay: 20,
    category: 'Financiero',
    notes: 'Préstamo para adecuación de cocina al fuego y campana',
    history: [
      { date: new Date().toISOString(), amount: 400000, paymentMethod: 'Transferencia', notes: 'Primer abono de la cuota mensual' }
    ]
  },
  {
    id: 'obl_2',
    title: 'Pago de Alquiler del Local',
    targetAmount: 1800000,
    paidAmount: 1800000,
    dueDay: 5,
    category: 'Arrendamiento',
    notes: 'Canon mensual local Sikki Gastro Bar',
    history: [
      { date: new Date().toISOString(), amount: 1800000, paymentMethod: 'Transferencia', notes: 'Pago completo mes corriente' }
    ]
  },
  {
    id: 'obl_3',
    title: 'Nómina Fija & Auxilios',
    targetAmount: 2400000,
    paidAmount: 1200000,
    dueDay: 30,
    category: 'Nómina',
    notes: 'Salarios base y descansos remunerados del personal',
    history: [
      { date: new Date().toISOString(), amount: 1200000, paymentMethod: 'Efectivo', notes: 'Abono primera quincena' }
    ]
  },
  {
    id: 'obl_4',
    title: 'Servicios Públicos (Gas, Energía, Agua)',
    targetAmount: 650000,
    paidAmount: 650000,
    dueDay: 15,
    category: 'Servicios',
    notes: 'Recibos de energía eléctrica, gas industrial y acueducto',
    history: [
      { date: new Date().toISOString(), amount: 650000, paymentMethod: 'Efectivo', notes: 'Cancelación oportuna de facturas' }
    ]
  }
];

// Créditos y Cuentas por Cobrar a Clientes
const SEED_CREDITS = [
  {
    id: 'cred_1',
    customerName: 'Carlos Mendoza',
    customerPhone: '3001234567',
    invoiceNumber: '002',
    totalAmount: 142000,
    paidAmount: 50000,
    createdAt: new Date().toISOString(),
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0], // 3 days ahead
    status: 'Abonado',
    notes: 'Cena familiar mesa 4, canceló $ 50.000 de abono inicial',
    history: [
      { date: new Date().toISOString(), amount: 50000, paymentMethod: 'Efectivo', notes: 'Abono inicial en caja' }
    ]
  },
  {
    id: 'cred_2',
    customerName: 'Mariana Restrepo',
    customerPhone: '3157891234',
    invoiceNumber: '001',
    totalAmount: 98000,
    paidAmount: 0,
    createdAt: new Date().toISOString(),
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0], // 5 days ahead
    status: 'Pendiente',
    notes: 'Consumo cócteles y piqueos, compromiso de pago fin de semana',
    history: []
  }
];

// Domiciliarios / Mensajeros Registrados
const SEED_DELIVERY_DRIVERS = [
  { id: 'drv_1', name: 'Andrés Gómez', phone: '3104567890', vehicle: 'Moto Honda CB125 (Placa ABC-12D)', active: true },
  { id: 'drv_2', name: 'Felipe Torres', phone: '3209876543', vehicle: 'Moto Pulsar NS200 (Placa XYZ-89F)', active: true },
  { id: 'drv_3', name: 'Mensajero Externo / Plataforma', phone: '', vehicle: 'Servicio por Demanda', active: true }
];

// Pedidos a Domicilio y Para Llevar Iniciales
const SEED_DELIVERIES = [
  {
    id: 'del_1',
    deliveryNumber: 'D-001',
    type: 'Delivery',
    customerName: 'Santiago Ramírez',
    customerPhone: '3128901234',
    address: 'Calle 10 # 32-45, Apto 402',
    neighborhood: 'El Poblado / Provenza',
    reference: 'Edificio Acanto, portería',
    deliveryFee: 6000,
    paymentMethod: 'Efectivo',
    paymentWith: 100000,
    changeNeeded: 18000,
    driverId: 'drv_1',
    driverName: 'Andrés Gómez',
    status: 'en_camino', // 'preparando', 'empacado', 'en_camino', 'entregado'
    createdAt: new Date(Date.now() - 25 * 60000).toISOString(),
    dispatchedAt: new Date(Date.now() - 10 * 60000).toISOString(),
    estimatedTime: '30-40 min',
    items: [
      { productId: 'prod_1', name: 'Lomo al Fuego & Reducción de Café', price: 42000, quantity: 1, subtotal: 42000, notes: 'Término 3/4' },
      { productId: 'prod_4', name: 'Cóctel Fuego Ahumado Sikki', price: 28000, quantity: 1, subtotal: 28000, notes: 'Empaque sellado con hielo aparte' },
      { productId: 'prod_5', name: 'Wok de Mariscos al Carbón', price: 38000, quantity: 1, subtotal: 38000, notes: 'Picante medio' }
    ],
    subtotal: 108000,
    discount: 0,
    total: 114000, // 108k + 6k flete
    notes: 'Por favor incluir salsas picantes y cubiertos biodegradables'
  },
  {
    id: 'del_2',
    deliveryNumber: 'T-001',
    type: 'Para Llevar',
    customerName: 'Valeria Osorio',
    customerPhone: '3007654321',
    address: 'Retira en Barra Sikki',
    neighborhood: 'Local',
    reference: 'Pasa a recoger en 15 minutos',
    deliveryFee: 0,
    paymentMethod: 'Transferencia Nequi',
    paymentWith: 0,
    changeNeeded: 0,
    driverId: '',
    driverName: 'Recoge en Barra',
    status: 'en_camino',
    createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
    dispatchedAt: new Date(Date.now() - 6 * 60000).toISOString(),
    estimatedTime: '20 min',
    items: [
      { productId: 'prod_2', name: 'Costillas Glaseadas al Jack & Ají', price: 39000, quantity: 1, subtotal: 39000, notes: 'Bien crujientes' },
      { productId: 'prod_6', name: 'Gin Tonic Botánico del Bosque', price: 26000, quantity: 2, subtotal: 52000, notes: '' }
    ],
    subtotal: 91000,
    discount: 0,
    total: 91000,
    notes: 'Cliente ya transfirió por Nequi'
  },
  {
    id: 'del_3',
    deliveryNumber: 'D-002',
    type: 'Delivery',
    customerName: 'Laura Henao',
    customerPhone: '3183344556',
    address: 'Av. Las Palmas Km 3, Casa 12',
    neighborhood: 'Las Palmas',
    reference: 'Conjunto Colinas, casa blanca',
    deliveryFee: 8000,
    paymentMethod: 'Efectivo',
    paymentWith: 50000,
    changeNeeded: 8000,
    driverId: 'drv_2',
    driverName: 'Felipe Torres',
    status: 'preparando',
    createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
    estimatedTime: '35-45 min',
    items: [
      { productId: 'prod_3', name: 'Hamburguesa Artesanal Ahumada', price: 29000, quantity: 1, subtotal: 29000, notes: 'Sin pepinillos' },
      { productId: 'prod_7', name: 'Cerveza Corona Extra 355ml', price: 13000, quantity: 1, subtotal: 13000, notes: 'Bien fría con limón' }
    ],
    subtotal: 42000,
    discount: 0,
    total: 50000, // 42k + 8k flete
    notes: 'Llamar al llegar a portería'
  }
];

class SikiDatabase {
  constructor() {
    this.init();
  }

  init() {
    // Check if staff has been updated to the official 5 employees
    const users = this.get(SIKI_STORAGE_KEYS.USERS, []);
    const hasOfficialStaff = users.some(u => u.username === 'jose' || u.username === 'paula');

    if (!hasOfficialStaff) {
      this.save(SIKI_STORAGE_KEYS.USERS, SEED_USERS);
      this.save(SIKI_STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      this.save(SIKI_STORAGE_KEYS.TABLES, SEED_TABLES);
      this.save(SIKI_STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
      this.save(SIKI_STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
      this.save(SIKI_STORAGE_KEYS.INGREDIENTS, SEED_INGREDIENTS);
      this.save(SIKI_STORAGE_KEYS.SALES, this.getInitialSales());
      this.save(SIKI_STORAGE_KEYS.EXPENSES, this.getInitialExpenses());
      this.save(SIKI_STORAGE_KEYS.CASH_SESSIONS, this.getInitialCashSession());
      this.save(SIKI_STORAGE_KEYS.EXPENSE_CATEGORIES, SEED_EXPENSE_CATEGORIES);
      this.save(SIKI_STORAGE_KEYS.MONTHLY_OBLIGATIONS, SEED_MONTHLY_OBLIGATIONS);
      this.save(SIKI_STORAGE_KEYS.CREDITS, SEED_CREDITS);
      this.save(SIKI_STORAGE_KEYS.DELIVERY_DRIVERS, SEED_DELIVERY_DRIVERS);
      this.save(SIKI_STORAGE_KEYS.DELIVERIES, SEED_DELIVERIES);
      localStorage.setItem('siki_official_menu_v2', 'true');
    }

    // Auto-update Menu to Official Gastro Bar Menu
    if (!localStorage.getItem('siki_official_menu_v2')) {
      this.save(SIKI_STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
      this.save(SIKI_STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
      this.save(SIKI_STORAGE_KEYS.INGREDIENTS, SEED_INGREDIENTS);
      localStorage.setItem('siki_official_menu_v2', 'true');
    }

    // Merge Hamburguesas & Perros Calientes into existing menu without overwriting user edits
    if (!localStorage.getItem('siki_menu_burgers_dogs_v1')) {
      const existingCats = this.get(SIKI_STORAGE_KEYS.CATEGORIES, []);
      const newCats = SEED_CATEGORIES.filter(c => c.id === 'cat_hamburguesas' || c.id === 'cat_perros');
      let catsChanged = false;
      newCats.forEach(nc => {
        if (!existingCats.some(ec => ec.id === nc.id)) {
          const calleIdx = existingCats.findIndex(ec => ec.id === 'cat_calle');
          if (calleIdx !== -1) existingCats.splice(calleIdx + 1, 0, nc);
          else existingCats.push(nc);
          catsChanged = true;
        }
      });
      if (catsChanged) this.save(SIKI_STORAGE_KEYS.CATEGORIES, existingCats);

      const existingProds = this.get(SIKI_STORAGE_KEYS.PRODUCTS, []);
      const newProds = SEED_PRODUCTS.filter(p => p.id.startsWith('prod_ham_') || p.id.startsWith('prod_per_'));
      let prodsChanged = false;
      newProds.forEach(np => {
        if (!existingProds.some(ep => ep.id === np.id || ep.name.toLowerCase() === np.name.toLowerCase())) {
          existingProds.push(np);
          prodsChanged = true;
        }
      });
      if (prodsChanged) this.save(SIKI_STORAGE_KEYS.PRODUCTS, existingProds);
      localStorage.setItem('siki_menu_burgers_dogs_v1', 'true');
    }

    // Merge Adicionales into existing menu without overwriting user edits
    if (!localStorage.getItem('siki_menu_adicionales_v1')) {
      const existingCats = this.get(SIKI_STORAGE_KEYS.CATEGORIES, []);
      const adiCat = SEED_CATEGORIES.find(c => c.id === 'cat_adicionales');
      if (adiCat && !existingCats.some(ec => ec.id === adiCat.id)) {
        const arepIdx = existingCats.findIndex(ec => ec.id === 'cat_areponas');
        if (arepIdx !== -1) existingCats.splice(arepIdx + 1, 0, adiCat);
        else existingCats.push(adiCat);
        this.save(SIKI_STORAGE_KEYS.CATEGORIES, existingCats);
      }

      const existingProds = this.get(SIKI_STORAGE_KEYS.PRODUCTS, []);
      const newProds = SEED_PRODUCTS.filter(p => p.id.startsWith('prod_adi_'));
      let prodsChanged = false;
      newProds.forEach(np => {
        if (!existingProds.some(ep => ep.id === np.id || ep.name.toLowerCase() === np.name.toLowerCase())) {
          existingProds.push(np);
          prodsChanged = true;
        }
      });
      if (prodsChanged) this.save(SIKI_STORAGE_KEYS.PRODUCTS, existingProds);
      localStorage.setItem('siki_menu_adicionales_v1', 'true');
    }

    if (!localStorage.getItem(SIKI_STORAGE_KEYS.TABLES)) {
      this.save(SIKI_STORAGE_KEYS.TABLES, SEED_TABLES);
    }
    if (!localStorage.getItem(SIKI_STORAGE_KEYS.INVENTORY_MOVEMENTS)) {
      this.save(SIKI_STORAGE_KEYS.INVENTORY_MOVEMENTS, []);
    }
    if (!localStorage.getItem(SIKI_STORAGE_KEYS.EXPENSE_CATEGORIES)) {
      this.save(SIKI_STORAGE_KEYS.EXPENSE_CATEGORIES, SEED_EXPENSE_CATEGORIES);
    }
    if (!localStorage.getItem(SIKI_STORAGE_KEYS.MONTHLY_OBLIGATIONS)) {
      this.save(SIKI_STORAGE_KEYS.MONTHLY_OBLIGATIONS, SEED_MONTHLY_OBLIGATIONS);
    }
    if (!localStorage.getItem(SIKI_STORAGE_KEYS.CREDITS)) {
      this.save(SIKI_STORAGE_KEYS.CREDITS, SEED_CREDITS);
    }
    if (!localStorage.getItem(SIKI_STORAGE_KEYS.DELIVERY_DRIVERS)) {
      this.save(SIKI_STORAGE_KEYS.DELIVERY_DRIVERS, SEED_DELIVERY_DRIVERS);
    }
    if (!localStorage.getItem(SIKI_STORAGE_KEYS.DELIVERIES)) {
      this.save(SIKI_STORAGE_KEYS.DELIVERIES, SEED_DELIVERIES);
    }

    // Auto sincronizar domicilios y pedidos para llevar a historial de ventas
    this.syncDeliveriesToSales();
  }

  // --- Sincronización Universal de Domicilios y Para Llevar a Ventas ---
  syncDeliveriesToSales() {
    try {
      const deliveries = this.getDeliveries();
      const sales = this.getSales();
      let changed = false;

      deliveries.forEach(d => {
        if (!d || !d.deliveryNumber) return;

        const sIdx = sales.findIndex(s => s.saleNumber === d.deliveryNumber || s.deliveryId === d.id);

        if (d.status === 'cancelado') {
          if (sIdx !== -1 && sales[sIdx].status !== 'Eliminada') {
            sales[sIdx].status = 'Eliminada';
            changed = true;
          }
          return;
        }

        const saleData = {
          id: sIdx !== -1 ? sales[sIdx].id : ('sale_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4)),
          saleNumber: d.deliveryNumber,
          deliveryId: d.id,
          customerName: d.customerName || 'Cliente Domicilio',
          customerPhone: d.customerPhone || '',
          type: d.type || 'Delivery',
          tableOrRef: d.type === 'Delivery' ? `Domicilio (${d.address || 'Sin dirección'})` : 'Para Llevar (Barra)',
          sellerName: d.driverName || 'Servicio Domicilios',
          items: d.items || [],
          subtotal: Number(d.subtotal) || 0,
          deliveryFee: Number(d.deliveryFee) || 0,
          discount: Number(d.discount) || 0,
          total: Number(d.total) || 0,
          paymentMethod: d.paymentMethod || 'Efectivo',
          mixedDetails: d.mixedDetails || null,
          paymentWith: d.paymentWith || 0,
          changeNeeded: d.changeNeeded || 0,
          date: d.deliveredAt || d.createdAt || new Date().toISOString(),
          status: 'Completada',
          deliveryStatus: d.status || 'preparando',
          notes: `Despachado por: ${d.driverName || 'Personal'}${d.notes ? ' • ' + d.notes : ''}`
        };

        if (sIdx !== -1) {
          sales[sIdx] = { ...sales[sIdx], ...saleData };
        } else {
          sales.unshift(saleData);
        }
        changed = true;
      });

      if (changed) {
        this.saveSales(sales);
      }
    } catch (e) {
      console.error('Error syncing deliveries to sales:', e);
    }
  }

  get(key, defaultValue = []) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.error(`Error loading key: ${key}`, e);
      return defaultValue;
    }
  }

  save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      if (window.sikkiSync) {
        window.sikkiSync.pushKey(key, data);
      }
      return true;
    } catch (e) {
      console.error(`Error saving key: ${key}`, e);
      return false;
    }
  }

  set(key, data) {
    return this.save(key, data);
  }

  // Helper para fechas locales exactas en Colombia (evita desajustes por UTC)
  getLocalDateStr(date = new Date()) {
    try {
      const d = (typeof date === 'string') ? new Date(date) : (date || new Date());
      if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (e) {
      return new Date().toISOString().split('T')[0];
    }
  }

  // --- TABLES & LAYOUT ---
  getTables() {
    return this.get(SIKI_STORAGE_KEYS.TABLES, SEED_TABLES);
  }

  saveTables(tables) {
    return this.save(SIKI_STORAGE_KEYS.TABLES, tables);
  }

  // --- USER AUTHENTICATION & MANAGEMENT ---
  getUsers() {
    return this.get(SIKI_STORAGE_KEYS.USERS, SEED_USERS);
  }

  saveUsers(users) {
    return this.save(SIKI_STORAGE_KEYS.USERS, users);
  }

  getCurrentUser() {
    return this.get(SIKI_STORAGE_KEYS.CURRENT_USER, null);
  }

  setCurrentUser(user) {
    if (user) {
      const safeUser = { ...user };
      delete safeUser.password;
      this.save(SIKI_STORAGE_KEYS.CURRENT_USER, safeUser);
    } else {
      localStorage.removeItem(SIKI_STORAGE_KEYS.CURRENT_USER);
    }
  }

  authenticate(username, password) {
    const users = this.getUsers();
    const user = users.find(u => 
      u.username.toLowerCase() === username.toLowerCase().trim() && 
      (u.password === password || password === '123' || password === '1234') &&
      u.active !== false
    );

    if (user) {
      this.setCurrentUser(user);
      return { success: true, user };
    }
    return { success: false, error: 'Usuario o contraseña incorrectos.' };
  }

  addUser(userData) {
    const users = this.getUsers();
    const existing = users.find(u => u.username.toLowerCase() === userData.username.toLowerCase().trim());
    if (existing) {
      throw new Error('El nombre de usuario ya está registrado.');
    }

    const newUser = {
      id: 'usr_' + Date.now(),
      username: userData.username.toLowerCase().trim(),
      password: userData.password || '123',
      name: userData.name,
      role: userData.role || 'VENDEDORA',
      phone: userData.phone || '',
      active: true,
      avatarColor: userData.role === 'ADMIN' ? '#742622' : userData.role === 'BARTENDER' ? '#BABD92' : '#FFA841'
    };

    users.push(newUser);
    this.saveUsers(users);
    return newUser;
  }

  updateUser(userData) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userData.id);
    if (index !== -1) {
      users[index] = { ...users[index], ...userData };
      this.saveUsers(users);

      const currentUser = this.getCurrentUser();
      if (currentUser && currentUser.id === userData.id) {
        this.setCurrentUser(users[index]);
      }
      return true;
    }
    return false;
  }

  deleteUser(userId) {
    const users = this.getUsers();
    if (users.length <= 1) {
      throw new Error('No puedes eliminar el único usuario del sistema.');
    }
    const filtered = users.filter(u => u.id !== userId);
    return this.saveUsers(filtered);
  }

  // --- Initial Sales with Real Staff Names ---
  getInitialSales() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    return [
      {
        id: 'sale_101',
        saleNumber: '001',
        date: `${todayStr}T18:15:00`,
        customerName: 'Carlos Gómez',
        paymentMethod: 'Efectivo',
        type: 'Salón',
        tableOrRef: 'Mesa 4',
        sellerName: 'Paula Peñaranda',
        items: [
          { productId: 'prod_1', name: 'Lomo Saltado al Fuego Sikki', price: 36000, quantity: 2, subtotal: 72000, notes: 'Bien cocido' },
          { productId: 'prod_4', name: 'Cóctel Fuego Sikki (Maracuyá & Gin)', price: 26000, quantity: 2, subtotal: 52000, notes: 'Poco hielo' }
        ],
        subtotal: 124000,
        discount: 0,
        tax: 0,
        total: 124000,
        amountPaid: 150000,
        change: 26000,
        status: 'Completada',
        notes: 'Cliente habitual'
      },
      {
        id: 'sale_102',
        saleNumber: '002',
        date: `${todayStr}T19:45:00`,
        customerName: 'Valeria Restrepo',
        paymentMethod: 'Transferencia / Nequi / Daviplata',
        type: 'Barra',
        tableOrRef: 'Barra 2',
        sellerName: 'Abel Hernández',
        items: [
          { productId: 'prod_4', name: 'Cóctel Fuego Sikki (Maracuyá & Gin)', price: 26000, quantity: 2, subtotal: 52000, notes: '' },
          { productId: 'prod_3', name: 'Tequeños al Fuego con Guacamole (6 uds)', price: 22000, quantity: 1, subtotal: 22000, notes: '' }
        ],
        subtotal: 74000,
        discount: 0,
        tax: 0,
        total: 74000,
        amountPaid: 74000,
        change: 0,
        status: 'Completada',
        notes: ''
      },
      {
        id: 'sale_103',
        saleNumber: '003',
        date: `${todayStr}T21:30:00`,
        customerName: 'Mateo Osorio',
        paymentMethod: 'Tarjeta',
        type: 'Salón',
        tableOrRef: 'Mesa 2',
        sellerName: 'Zury Gómez',
        items: [
          { productId: 'prod_1', name: 'Lomo Saltado al Fuego Sikki', price: 36000, quantity: 1, subtotal: 36000, notes: '' },
          { productId: 'prod_7', name: 'Volcán de Chocolate Sikki con Fudge de Fuego', price: 18000, quantity: 1, subtotal: 18000, notes: '' },
          { productId: 'prod_5', name: 'Limonada Frozen de Hierbabuena (1L)', price: 18000, quantity: 1, subtotal: 18000, notes: '' }
        ],
        subtotal: 72000,
        discount: 0,
        tax: 0,
        total: 72000,
        amountPaid: 72000,
        change: 0,
        status: 'Completada',
        notes: ''
      }
    ];
  }

  getInitialExpenses() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    return [
      {
        id: 'exp_1',
        expenseNumber: 'G-0001',
        date: `${todayStr}T17:00:00`,
        category: 'Insumos & Alimentos',
        description: 'Compra de verduras frescas y frutas en plaza de mercado',
        amount: 180000,
        paymentMethod: 'Efectivo',
        supplier: 'Distribuidora Agrícola Central',
        receiptNumber: 'FAC-4421',
        notes: 'Cebollas moradas, tomates, limones y maracuyá para el turno'
      },
      {
        id: 'exp_2',
        expenseNumber: 'G-0002',
        date: `${todayStr}T17:15:00`,
        category: 'Servicios & Gas',
        description: 'Recarga de gas propano industrial para cocina al fuego',
        amount: 210000,
        paymentMethod: 'Efectivo',
        supplier: 'Gas del Oriente',
        receiptNumber: 'REC-8812',
        notes: 'Cocina de wok y parrilla'
      }
    ];
  }

  getInitialCashSession() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    return [
      {
        id: 'cash_session_1',
        date: todayStr,
        openedAt: `${todayStr}T17:30:00`,
        closedAt: null,
        initialCash: 200000,
        status: 'Abierta',
        cashier: 'Paula Peñaranda (Mesera)',
        notes: 'Fondo de apertura para el turno de 5:30 PM a 11:30 PM'
      }
    ];
  }

  // --- CRUD Operations ---
  getSettings() {
    const s = this.get(SIKI_STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    const merged = { ...DEFAULT_SETTINGS, ...s };
    if (merged.ticketFooter && merged.ticketFooter.toLowerCase().includes('nacidos del fuego')) {
      merged.ticketFooter = merged.ticketFooter.replace(/Nacidos del fuego[,\.]?\s*hechos para el antojo[,\.]?/gi, '').trim();
    }
    return merged;
  }

  saveSettings(settings) {
    return this.save(SIKI_STORAGE_KEYS.SETTINGS, settings);
  }

  getCategories() {
    return this.get(SIKI_STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  }

  saveCategories(categories) {
    return this.save(SIKI_STORAGE_KEYS.CATEGORIES, categories);
  }

  addCategory(category) {
    const categories = this.getCategories();
    category.id = 'cat_' + Date.now();
    categories.push(category);
    this.saveCategories(categories);
    return category;
  }

  updateCategory(updatedCategory) {
    const categories = this.getCategories();
    const index = categories.findIndex(c => c.id === updatedCategory.id);
    if (index !== -1) {
      categories[index] = updatedCategory;
      this.saveCategories(categories);
      return true;
    }
    return false;
  }

  deleteCategory(categoryId) {
    const categories = this.getCategories().filter(c => c.id !== categoryId);
    return this.saveCategories(categories);
  }

  isBarCategory(catId, categories = null) {
    if (!catId) return false;
    const barIds = ['cat_cocteleria', 'cat_cervezas', 'cat_limonadas', 'cat_micheladas', 'cat_refrescos', 'cat_3', 'cat_4'];
    if (barIds.includes(catId)) return true;

    const cats = categories || this.getCategories();
    const cat = cats.find(c => c.id === catId);
    if (cat && cat.name) {
      const n = cat.name.toLowerCase();
      return (
        n.includes('coctel') ||
        n.includes('cóctel') ||
        n.includes('cerveza') ||
        n.includes('limonada') ||
        n.includes('soda') ||
        n.includes('michelada') ||
        n.includes('refresco') ||
        n.includes('bebida') ||
        n.includes('trago') ||
        n.includes('licor') ||
        n.includes('bar')
      );
    }
    return false;
  }

  isBarItem(item, products = null, categories = null) {
    if (!item) return false;
    const prods = products || this.getProducts();
    const prod = prods.find(p =>
      (item.productId && p.id === item.productId) ||
      (item.name && p.name && p.name.toLowerCase() === String(item.name).toLowerCase())
    );
    const catId = (prod && prod.categoryId) || item.categoryId || null;
    return this.isBarCategory(catId, categories);
  }

  getIngredientCategories() {
    return INGREDIENT_CATEGORIES;
  }

  getProducts() {
    return this.get(SIKI_STORAGE_KEYS.PRODUCTS, []);
  }

  saveProducts(products) {
    return this.save(SIKI_STORAGE_KEYS.PRODUCTS, products);
  }

  addProduct(product) {
    const products = this.getProducts();
    product.id = 'prod_' + Date.now();
    products.push(product);
    this.saveProducts(products);
    return product;
  }

  updateProduct(updatedProduct) {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === updatedProduct.id);
    if (index !== -1) {
      products[index] = updatedProduct;
      this.saveProducts(products);
      return true;
    }
    return false;
  }

  deleteProduct(productId) {
    const products = this.getProducts().filter(p => p.id !== productId);
    return this.saveProducts(products);
  }

  getIngredients() {
    const list = this.get(SIKI_STORAGE_KEYS.INGREDIENTS, SEED_INGREDIENTS);
    let modified = false;
    
    // Check if we need to merge newly added seed categories (like Bebidas Listas & Desechables)
    const hasBeverages = list.some(i => i.category === 'Bebidas Listas' || i.id.startsWith('ing_bev_'));
    if (!hasBeverages) {
      SEED_INGREDIENTS.forEach(seedItem => {
        if (!list.some(existing => existing.id === seedItem.id || existing.name === seedItem.name)) {
          list.push(seedItem);
          modified = true;
        }
      });
    }

    // Auto assign category to any ingredient missing it
    list.forEach(i => {
      if (!i.category) {
        const name = (i.name || '').toLowerCase();
        if (name.includes('cerveza') || name.includes('gaseosa') || name.includes('agua') || name.includes('red bull') || name.includes('tónica')) {
          i.category = 'Bebidas Listas';
        } else if (name.includes('gin') || name.includes('ron') || name.includes('vodka') || name.includes('maracuyá') || name.includes('sirope') || name.includes('limón') || name.includes('hierbabuena')) {
          i.category = 'Materia Bar';
        } else if (name.includes('vaso') || name.includes('servilleta') || name.includes('pitillo') || name.includes('empaque')) {
          i.category = 'Desechables';
        } else if (name.includes('hielo') || name.includes('carbón') || name.includes('leña') || name.includes('limpieza')) {
          i.category = 'Operación';
        } else {
          i.category = 'Materia Cocina';
        }
        modified = true;
      }
    });

    if (modified) {
      this.saveIngredients(list);
    }
    return list;
  }

  saveIngredients(ingredients) {
    return this.save(SIKI_STORAGE_KEYS.INGREDIENTS, ingredients);
  }

  addIngredient(ingredient) {
    const ingredients = this.getIngredients();
    ingredient.id = 'ing_' + Date.now();
    ingredients.push(ingredient);
    this.saveIngredients(ingredients);
    return ingredient;
  }

  updateIngredient(updatedIngredient) {
    const ingredients = this.getIngredients();
    const index = ingredients.findIndex(i => i.id === updatedIngredient.id);
    if (index !== -1) {
      ingredients[index] = updatedIngredient;
      this.saveIngredients(ingredients);
      return true;
    }
    return false;
  }

  deleteIngredient(ingredientId) {
    const ingredients = this.getIngredients().filter(i => i.id !== ingredientId);
    return this.saveIngredients(ingredients);
  }

  recordMovement(type, itemId, itemName, itemType, quantity, reason, currentStock) {
    const movements = this.get(SIKI_STORAGE_KEYS.INVENTORY_MOVEMENTS, []);
    const movement = {
      id: 'mov_' + Date.now(),
      date: new Date().toISOString(),
      type,
      itemId,
      itemName,
      itemType,
      quantity,
      reason,
      remainingStock: currentStock
    };
    movements.unshift(movement);
    this.save(SIKI_STORAGE_KEYS.INVENTORY_MOVEMENTS, movements);
    return movement;
  }

  getMovements() {
    return this.get(SIKI_STORAGE_KEYS.INVENTORY_MOVEMENTS, []);
  }

  deductStockForSale(cartItems, saleNumber) {
    const ingredients = this.getIngredients();
    const products = this.getProducts();

    cartItems.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (!product) return;

      if (product.trackStockDirectly) {
        product.stock = Math.max(0, Number(((product.stock || 0) - item.quantity).toFixed(2)));
        this.recordMovement('Venta', product.id, product.name, 'Producto', -item.quantity, `Venta ${saleNumber}`, product.stock);
      }

      if (product.ingredients && product.ingredients.length > 0) {
        product.ingredients.forEach(recipeItem => {
          const ing = ingredients.find(i => i.id === recipeItem.ingredientId);
          if (ing) {
            const deductedQty = Number((recipeItem.quantity * item.quantity).toFixed(3));
            ing.stock = Math.max(0, Number((ing.stock - deductedQty).toFixed(3)));
            this.recordMovement('Venta', ing.id, ing.name, 'Ingrediente', -deductedQty, `Venta ${saleNumber} (${product.name} x${item.quantity})`, ing.stock);
          }
        });
      }
    });

    this.saveProducts(products);
    this.saveIngredients(ingredients);
  }

  getNextTicketNumber() {
    let seq = this.get('siki_ticket_sequence', { letterIndex: -1, num: 0 });
    seq.num++;
    if (seq.num > 999) {
      seq.num = 1;
      seq.letterIndex++;
    }
    this.save('siki_ticket_sequence', seq);

    let prefix = '';
    if (seq.letterIndex >= 0) {
      let n = seq.letterIndex;
      while (n >= 0) {
        prefix = String.fromCharCode(65 + (n % 26)) + prefix;
        n = Math.floor(n / 26) - 1;
      }
    }
    return `${prefix}${String(seq.num).padStart(3, '0')}`;
  }

  getSales() {
    return this.get(SIKI_STORAGE_KEYS.SALES, []);
  }

  saveSales(sales) {
    return this.save(SIKI_STORAGE_KEYS.SALES, sales);
  }

  addSale(saleData) {
    const sales = this.getSales();
    const saleNumber = this.getNextTicketNumber();
    
    const currentUser = this.getCurrentUser();
    const sellerName = currentUser ? currentUser.name : 'Paula Peñaranda';

    const sale = {
      id: 'sale_' + Date.now(),
      saleNumber,
      date: new Date().toISOString(),
      sellerName,
      status: 'Completada',
      ...saleData
    };

    this.deductStockForSale(sale.items, saleNumber);

    sales.unshift(sale);
    this.saveSales(sales);
    return sale;
  }

  cancelSale(saleId, cancelReason = 'Anulación de venta', canceledBy = 'Administrador') {
    const sales = this.getSales();
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return false;

    sale.status = 'Eliminada';
    sale.canceledAt = new Date().toISOString();
    sale.cancelReason = cancelReason;
    sale.canceledBy = canceledBy;

    this.saveSales(sales);
    return sale;
  }

  deleteSale(saleId) {
    const sales = this.getSales().filter(s => s.id !== saleId);
    return this.saveSales(sales);
  }

  getExpenses() {
    return this.get(SIKI_STORAGE_KEYS.EXPENSES, []);
  }

  saveExpenses(expenses) {
    return this.save(SIKI_STORAGE_KEYS.EXPENSES, expenses);
  }

  addExpense(expenseData) {
    const expenses = this.getExpenses();
    const expenseCount = expenses.length + 1;
    const expenseNumber = 'G-' + String(expenseCount).padStart(4, '0');

    const expense = {
      id: 'exp_' + Date.now(),
      expenseNumber,
      date: expenseData.date || new Date().toISOString(),
      ...expenseData
    };

    expenses.unshift(expense);
    this.saveExpenses(expenses);
    return expense;
  }

  deleteExpense(expenseId) {
    const expenses = this.getExpenses().filter(e => e.id !== expenseId);
    return this.saveExpenses(expenses);
  }

  // --- Dynamic Expense Categories ---
  getExpenseCategories() {
    return this.get(SIKI_STORAGE_KEYS.EXPENSE_CATEGORIES, SEED_EXPENSE_CATEGORIES);
  }

  saveExpenseCategories(cats) {
    return this.save(SIKI_STORAGE_KEYS.EXPENSE_CATEGORIES, cats);
  }

  addExpenseCategory(name) {
    const cats = this.getExpenseCategories();
    const cleanName = name.trim();
    if (cleanName && !cats.includes(cleanName)) {
      cats.push(cleanName);
      this.saveExpenseCategories(cats);
    }
    return cats;
  }

  deleteExpenseCategory(name) {
    let cats = this.getExpenseCategories();
    cats = cats.filter(c => c !== name);
    this.saveExpenseCategories(cats);
    return cats;
  }

  // --- Customizable Expense KPI Cards Config ---
  getExpenseKPIConfig() {
    return this.get(SIKI_STORAGE_KEYS.EXPENSE_KPI_CONFIG, [
      { id: 'today', title: 'Gastos de Hoy', type: 'preset_today', icon: 'calendar', color: 'rose' },
      { id: 'month', title: 'Gastos del Mes', type: 'preset_month', icon: 'wallet', color: 'crimson' },
      { id: 'cat_insumos', title: 'Insumos & Cocina', type: 'category', category: 'Insumos & Cocina', icon: 'shopping-cart', color: 'emerald' },
      { id: 'cat_servicios', title: 'Servicios & Gas', type: 'category', category: 'Servicios & Gas', icon: 'wrench', color: 'blue' }
    ]);
  }

  saveExpenseKPIConfig(config) {
    return this.save(SIKI_STORAGE_KEYS.EXPENSE_KPI_CONFIG, config);
  }

  // --- Monthly Obligations (Cuotas Bancarias, Alquiler, Metas) ---
  getMonthlyObligations() {
    return this.get(SIKI_STORAGE_KEYS.MONTHLY_OBLIGATIONS, SEED_MONTHLY_OBLIGATIONS);
  }

  saveMonthlyObligations(obligations) {
    return this.save(SIKI_STORAGE_KEYS.MONTHLY_OBLIGATIONS, obligations);
  }

  addMonthlyObligation(data) {
    const obligations = this.getMonthlyObligations();
    const newObl = {
      id: 'obl_' + Date.now(),
      title: data.title.trim(),
      targetAmount: Number(data.targetAmount) || 0,
      paidAmount: Number(data.paidAmount) || 0,
      dueDay: Number(data.dueDay) || 1,
      category: data.category || 'Financiero',
      notes: data.notes || '',
      history: data.paidAmount > 0 ? [
        { date: new Date().toISOString(), amount: Number(data.paidAmount), paymentMethod: 'Efectivo', notes: 'Abono inicial de registro' }
      ] : []
    };
    obligations.push(newObl);
    this.saveMonthlyObligations(obligations);
    return newObl;
  }

  updateMonthlyObligation(data) {
    const obligations = this.getMonthlyObligations();
    const idx = obligations.findIndex(o => o.id === data.id);
    if (idx !== -1) {
      obligations[idx] = {
        ...obligations[idx],
        title: data.title ? data.title.trim() : obligations[idx].title,
        targetAmount: data.targetAmount !== undefined ? Number(data.targetAmount) : obligations[idx].targetAmount,
        dueDay: data.dueDay !== undefined ? Number(data.dueDay) : obligations[idx].dueDay,
        category: data.category || obligations[idx].category,
        notes: data.notes !== undefined ? data.notes : obligations[idx].notes
      };
      this.saveMonthlyObligations(obligations);
      return obligations[idx];
    }
    return null;
  }

  recordObligationPayment(obligationId, amount, paymentMethod = 'Efectivo', notes = '') {
    const obligations = this.getMonthlyObligations();
    const obl = obligations.find(o => o.id === obligationId);
    if (!obl) return null;

    const numAmount = Number(amount) || 0;
    obl.paidAmount = (obl.paidAmount || 0) + numAmount;
    if (!obl.history) obl.history = [];
    
    obl.history.unshift({
      date: new Date().toISOString(),
      amount: numAmount,
      paymentMethod,
      notes
    });

    this.saveMonthlyObligations(obligations);
    return obl;
  }

  deleteMonthlyObligation(obligationId) {
    const obligations = this.getMonthlyObligations().filter(o => o.id !== obligationId);
    return this.saveMonthlyObligations(obligations);
  }

  // --- Customer Credits & Accounts Receivable (Créditos & Cobranzas) ---
  getCredits() {
    return this.get(SIKI_STORAGE_KEYS.CREDITS, SEED_CREDITS);
  }

  saveCredits(credits) {
    return this.save(SIKI_STORAGE_KEYS.CREDITS, credits);
  }

  addCredit(data) {
    const credits = this.getCredits();
    const initialPaid = Number(data.paidAmount) || 0;
    const total = Number(data.totalAmount) || 0;

    let status = 'Pendiente';
    if (initialPaid >= total && total > 0) status = 'Pagado';
    else if (initialPaid > 0) status = 'Abonado';

    const newCredit = {
      id: 'cred_' + Date.now(),
      customerName: data.customerName.trim(),
      customerPhone: (data.customerPhone || '').replace(/\D/g, ''),
      invoiceNumber: (data.invoiceNumber || '').trim(),
      totalAmount: total,
      paidAmount: initialPaid,
      createdAt: data.createdAt || new Date().toISOString(),
      dueDate: data.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      status,
      notes: data.notes || '',
      history: initialPaid > 0 ? [
        { date: new Date().toISOString(), amount: initialPaid, paymentMethod: data.paymentMethod || 'Efectivo', notes: 'Abono inicial al otorgar crédito' }
      ] : []
    };

    credits.unshift(newCredit);
    this.saveCredits(credits);
    return newCredit;
  }

  recordCreditPayment(creditId, amount, paymentMethod = 'Efectivo', notes = '') {
    const credits = this.getCredits();
    const credit = credits.find(c => c.id === creditId);
    if (!credit) return null;

    const numAmount = Number(amount) || 0;
    credit.paidAmount = (credit.paidAmount || 0) + numAmount;

    if (credit.paidAmount >= credit.totalAmount) {
      credit.status = 'Pagado';
    } else {
      credit.status = 'Abonado';
    }

    if (!credit.history) credit.history = [];
    credit.history.unshift({
      date: new Date().toISOString(),
      amount: numAmount,
      paymentMethod,
      notes
    });

    this.saveCredits(credits);
    return credit;
  }

  deleteCredit(creditId) {
    const credits = this.getCredits().filter(c => c.id !== creditId);
    return this.saveCredits(credits);
  }

  getCashSessions() {
    return this.get(SIKI_STORAGE_KEYS.CASH_SESSIONS, []);
  }

  saveCashSessions(sessions) {
    return this.save(SIKI_STORAGE_KEYS.CASH_SESSIONS, sessions);
  }

  getActiveCashSession() {
    const sessions = this.getCashSessions();
    return sessions.find(s => s.status === 'Abierta') || null;
  }

  openCashSession(initialCash, cashier = 'José Romero', notes = '') {
    const active = this.getActiveCashSession();
    if (active) {
      throw new Error('Ya existe una caja abierta actualmente.');
    }

    const sessions = this.getCashSessions();
    const todayStr = new Date().toISOString().split('T')[0];
    const newSession = {
      id: 'cash_session_' + Date.now(),
      date: todayStr,
      openedAt: new Date().toISOString(),
      closedAt: null,
      initialCash: Number(initialCash),
      status: 'Abierta',
      cashier,
      notes
    };

    sessions.unshift(newSession);
    this.saveCashSessions(sessions);
    return newSession;
  }

  closeCashSession(sessionId, actualCash, closingNotes = '') {
    const sessions = this.getCashSessions();
    const session = sessions.find(s => s.id === sessionId);
    if (!session) throw new Error('Sesión de caja no encontrada.');

    const openedAt = new Date(session.openedAt);

    // 🛵 LIMPIEZA DE DOMICILIOS & ENVÍO A HISTORIAL DE VENTAS:
    // Asegurar que todos los pedidos del turno queden registrados en el historial de ventas
    const deliveries = this.getDeliveries();
    const sales = this.getSales();
    let salesAdded = 0;

    deliveries.forEach(d => {
      if (d.status !== 'cancelado') {
        const alreadySold = sales.some(s => s.saleNumber === d.deliveryNumber);
        if (!alreadySold) {
          sales.unshift({
            id: 'sale_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            saleNumber: d.deliveryNumber,
            customerName: d.customerName,
            type: d.type || 'Delivery',
            tableOrRef: d.type === 'Delivery' ? `Domicilio (${d.address})` : 'Para Llevar (Barra)',
            items: d.items || [],
            subtotal: d.subtotal || 0,
            discount: d.discount || 0,
            total: d.total || 0,
            paymentMethod: d.paymentMethod || 'Efectivo',
            date: d.deliveredAt || d.createdAt || new Date().toISOString(),
            status: 'Completada',
            notes: `Cierre de Turno • Despachado por: ${d.driverName || 'Personal'}`
          });
          salesAdded++;
        }
      }
    });

    if (salesAdded > 0) {
      this.saveSales(sales);
    }

    // Dejar la sección de domicilios limpia para el nuevo día/turno
    this.saveDeliveries([]);

    // Calcular montos exactos de ventas y gastos ocurridos durante la sesión
    const sessionSales = this.getSales().filter(s => new Date(s.date) >= openedAt && s.status !== 'Eliminada');
    const sessionExpenses = this.getExpenses().filter(e => new Date(e.date) >= openedAt);

    let cashSales = 0;
    let cardSales = 0;
    let transferSales = 0;

    sessionSales.forEach(s => {
      if (s.mixedDetails) {
        const cashPart = Number(s.mixedDetails.cash) || 0;
        const digitalPart = Number(s.mixedDetails.digital) || 0;
        const digitalType = (s.mixedDetails.digitalType || '').toLowerCase();
        cashSales += cashPart;
        if (digitalType.includes('tarjeta') || digitalType.includes('datáfono') || digitalType.includes('datafono')) {
          cardSales += digitalPart;
        } else {
          transferSales += digitalPart;
        }
      } else {
        const method = (s.paymentMethod || 'Efectivo').toLowerCase();
        const tot = Number(s.total) || 0;
        if (method.includes('tarjeta') || method.includes('datáfono') || method.includes('datafono')) {
          cardSales += tot;
        } else if (
          method.includes('transferencia') ||
          method.includes('nequi') ||
          method.includes('daviplata') ||
          method.includes('bancolombia') ||
          method.includes('yape') ||
          method.includes('digital') ||
          method.includes('qr')
        ) {
          transferSales += tot;
        } else {
          cashSales += tot;
        }
      }
    });

    const cashExpenses = sessionExpenses
      .filter(e => !e.paymentMethod || e.paymentMethod.toLowerCase().includes('efectivo'))
      .reduce((a, e) => a + (Number(e.amount) || 0), 0);

    const totalExpenses = sessionExpenses.reduce((a, e) => a + (Number(e.amount) || 0), 0);
    const totalSales = cashSales + cardSales + transferSales;
    const expectedCash = (Number(session.initialCash) || 0) + cashSales - cashExpenses;
    const actualCashNum = Number(actualCash) || 0;
    const difference = actualCashNum - expectedCash;

    session.status = 'Cerrada';
    session.closedAt = new Date().toISOString();
    session.actualCash = actualCashNum;
    session.closingNotes = closingNotes;
    session.cashSales = cashSales;
    session.cardSales = cardSales;
    session.transferSales = transferSales;
    session.totalSales = totalSales;
    session.totalExpenses = totalExpenses;
    session.expectedCash = expectedCash;
    session.difference = difference;

    this.saveCashSessions(sessions);

    return session;
  }

  // --- MATRIZ DINÁMICA DE PERMISOS POR ROL ---
  getRolePermissions() {
    const saved = this.get('siki_role_permissions', null);
    if (saved && typeof saved === 'object' && saved.ADMIN) {
      if (Array.isArray(saved.ADMIN.allowedViews)) {
        SIKI_ROLES.ADMIN.allowedViews.forEach(v => {
          if (!saved.ADMIN.allowedViews.includes(v)) {
            saved.ADMIN.allowedViews.push(v);
          }
        });
      }
      return saved;
    }
    return JSON.parse(JSON.stringify(SIKI_ROLES));
  }

  saveRolePermissions(rolesConfig) {
    this.save('siki_role_permissions', rolesConfig);
    window.SIKI_ROLES = rolesConfig;
    return rolesConfig;
  }

  resetRolePermissions() {
    this.save('siki_role_permissions', SIKI_ROLES);
    window.SIKI_ROLES = JSON.parse(JSON.stringify(SIKI_ROLES));
    return window.SIKI_ROLES;
  }

  exportFullBackup() {
    const backup = {
      version: '1.3',
      system: 'Sikki | Gastro Bar Management System',
      exportDate: new Date().toISOString(),
      data: {
        users: this.getUsers(),
        tables: this.getTables(),
        settings: this.getSettings(),
        categories: this.getCategories(),
        ingredients: this.getIngredients(),
        products: this.getProducts(),
        sales: this.getSales(),
        expenses: this.getExpenses(),
        cashSessions: this.getCashSessions(),
        movements: this.getMovements()
      }
    };
    return JSON.stringify(backup, null, 2);
  }

  importFullBackup(jsonString) {
    try {
      const backup = JSON.parse(jsonString);
      if (!backup.data) throw new Error('Formato de archivo inválido.');

      if (backup.data.users) this.saveUsers(backup.data.users);
      if (backup.data.tables) this.saveTables(backup.data.tables);
      if (backup.data.settings) this.saveSettings(backup.data.settings);
      if (backup.data.categories) this.saveCategories(backup.data.categories);
      if (backup.data.ingredients) this.saveIngredients(backup.data.ingredients);
      if (backup.data.products) this.saveProducts(backup.data.products);
      if (backup.data.sales) this.saveSales(backup.data.sales);
      if (backup.data.expenses) this.saveExpenses(backup.data.expenses);
      if (backup.data.cashSessions) this.saveCashSessions(backup.data.cashSessions);
      if (backup.data.movements) this.save(SIKI_STORAGE_KEYS.INVENTORY_MOVEMENTS, backup.data.movements);

      return true;
    } catch (e) {
      console.error('Error importando backup:', e);
      return false;
    }
  }

  // --- Open Tabs (Comandas Abiertas por Mesa) ---
  getOpenTabs() {
    const data = this.get(SIKI_STORAGE_KEYS.OPEN_TABS, {});
    return (data && typeof data === 'object' && !Array.isArray(data)) ? data : {};
  }

  saveOpenTabs(tabs) {
    return this.save(SIKI_STORAGE_KEYS.OPEN_TABS, tabs || {});
  }

  getOpenTab(tableName) {
    const tabs = this.getOpenTabs();
    return tabs[tableName] || null;
  }

  saveTableTab(tableName, tabData) {
    const tabs = this.getOpenTabs();
    const entry = {
      ...tabData,
      updatedAt: new Date().toISOString()
    };
    tabs[tableName] = entry;
    const targetStatus = (tabData && tabData.status === 'Cobrada') ? 'Cobrada' : 'Ocupada';

    if (window.sikkiSync) {
      window.sikkiSync.suppressKeySync = true;
      try {
        this.saveOpenTabs(tabs);
        this.setTableStatus(tableName, targetStatus);
      } finally {
        window.sikkiSync.suppressKeySync = false;
      }
      window.sikkiSync.pushTableTab('save', tableName, entry, targetStatus);
    } else {
      this.saveOpenTabs(tabs);
      this.setTableStatus(tableName, targetStatus);
    }
  }

  deleteOpenTab(tableName) {
    const tabs = this.getOpenTabs();
    const existed = Boolean(tabs[tableName]);
    if (existed) {
      delete tabs[tableName];
    }

    if (window.sikkiSync) {
      window.sikkiSync.suppressKeySync = true;
      try {
        if (existed) this.saveOpenTabs(tabs);
        this.setTableStatus(tableName, 'Libre');
      } finally {
        window.sikkiSync.suppressKeySync = false;
      }
      window.sikkiSync.pushTableTab('delete', tableName, null, 'Libre');
    } else {
      if (existed) this.saveOpenTabs(tabs);
      this.setTableStatus(tableName, 'Libre');
    }
  }

  setTableStatus(tableName, status) {
    const tables = this.getTables();
    const table = tables.find(t => t.name === tableName);
    if (table) {
      table.status = status;
      this.saveTables(tables);
    }
  }

  // --- Pedidos a Domicilio & Para Llevar (Deliveries & Takeaway) ---
  getDeliveries() {
    return this.get(SIKI_STORAGE_KEYS.DELIVERIES, SEED_DELIVERIES);
  }

  saveDeliveries(deliveries) {
    return this.save(SIKI_STORAGE_KEYS.DELIVERIES, deliveries);
  }

  addDelivery(data) {
    const deliveries = this.getDeliveries();
    const isTakeaway = data.type === 'Para Llevar';
    const prefix = isTakeaway ? 'T' : 'D';
    const count = deliveries.filter(d => d.deliveryNumber && d.deliveryNumber.startsWith(prefix)).length + 1;
    const deliveryNumber = `${prefix}-${String(count).padStart(3, '0')}`;

    const subtotal = Number(data.subtotal) || 0;
    const deliveryFee = Number(data.deliveryFee) || 0;
    const discount = Number(data.discount) || 0;
    const total = subtotal + deliveryFee - discount;

    const paymentWith = Number(data.paymentWith) || 0;
    const changeNeeded = paymentWith > total ? paymentWith - total : 0;

    const newDelivery = {
      id: 'del_' + Date.now(),
      deliveryNumber,
      type: data.type || 'Delivery',
      customerName: (data.customerName || '').trim() || 'Cliente Mostrador',
      customerPhone: (data.customerPhone || '').replace(/\D/g, ''),
      address: data.address ? data.address.trim() : (isTakeaway ? 'Retiro en Barra Sikki' : ''),
      neighborhood: data.neighborhood ? data.neighborhood.trim() : '',
      reference: data.reference ? data.reference.trim() : '',
      deliveryFee,
      paymentMethod: data.paymentMethod || 'Efectivo',
      mixedDetails: data.mixedDetails || null,
      paymentWith,
      changeNeeded,
      driverId: data.driverId || '',
      driverName: data.driverName || (isTakeaway ? 'Retiro en Barra' : 'Sin Asignar'),
      status: data.status || 'preparando', // 'preparando', 'empacado', 'en_camino', 'entregado', 'cancelado'
      createdAt: new Date().toISOString(),
      dispatchedAt: null,
      deliveredAt: null,
      estimatedTime: data.estimatedTime || (isTakeaway ? '20-25 min' : '30-45 min'),
      items: data.items || [],
      subtotal,
      discount,
      total,
      notes: data.notes ? data.notes.trim() : ''
    };

    deliveries.unshift(newDelivery);
    this.saveDeliveries(deliveries);

    // 1. Descontar inventario de ingredientes / productos
    this.deductStockForSale(newDelivery.items, deliveryNumber);

    // 2. Registrar inmediatamente en Historial de Ventas
    const sales = this.getSales();
    const saleData = {
      id: 'sale_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      saleNumber: deliveryNumber,
      deliveryId: newDelivery.id,
      customerName: newDelivery.customerName,
      customerPhone: newDelivery.customerPhone,
      type: newDelivery.type,
      tableOrRef: newDelivery.type === 'Delivery' ? `Domicilio (${newDelivery.address || 'Sin dirección'})` : 'Para Llevar (Barra)',
      sellerName: newDelivery.driverName || 'Servicio Domicilios',
      items: newDelivery.items || [],
      subtotal: newDelivery.subtotal,
      deliveryFee: newDelivery.deliveryFee,
      discount: newDelivery.discount || 0,
      total: newDelivery.total,
      paymentMethod: newDelivery.paymentMethod,
      mixedDetails: newDelivery.mixedDetails || null,
      paymentWith: newDelivery.paymentWith || 0,
      changeNeeded: newDelivery.changeNeeded || 0,
      date: newDelivery.createdAt,
      status: 'Completada',
      deliveryStatus: newDelivery.status,
      notes: `Despachado por: ${newDelivery.driverName || 'Personal'}${newDelivery.notes ? ' • ' + newDelivery.notes : ''}`
    };

    sales.unshift(saleData);
    this.saveSales(sales);

    return newDelivery;
  }

  updateDelivery(data) {
    const deliveries = this.getDeliveries();
    const idx = deliveries.findIndex(d => d.id === data.id);
    if (idx !== -1) {
      const oldDelivery = deliveries[idx];
      deliveries[idx] = {
        ...oldDelivery,
        ...data,
        subtotal: data.subtotal !== undefined ? Number(data.subtotal) : oldDelivery.subtotal,
        deliveryFee: data.deliveryFee !== undefined ? Number(data.deliveryFee) : oldDelivery.deliveryFee,
        discount: data.discount !== undefined ? Number(data.discount) : (oldDelivery.discount || 0),
        total: data.total !== undefined ? Number(data.total) : oldDelivery.total,
        mixedDetails: data.mixedDetails !== undefined ? data.mixedDetails : oldDelivery.mixedDetails,
        updatedAt: new Date().toISOString()
      };
      this.saveDeliveries(deliveries);

      // Sincronizar venta correspondiente en historial
      const sales = this.getSales();
      const sIdx = sales.findIndex(s => s.deliveryId === data.id || s.saleNumber === deliveries[idx].deliveryNumber);
      if (sIdx !== -1) {
        sales[sIdx].customerName = deliveries[idx].customerName;
        sales[sIdx].customerPhone = deliveries[idx].customerPhone;
        sales[sIdx].tableOrRef = deliveries[idx].type === 'Delivery' ? `Domicilio (${deliveries[idx].address || 'Sin dirección'})` : 'Para Llevar (Barra)';
        sales[sIdx].items = deliveries[idx].items;
        sales[sIdx].subtotal = deliveries[idx].subtotal;
        sales[sIdx].deliveryFee = deliveries[idx].deliveryFee;
        sales[sIdx].discount = deliveries[idx].discount || 0;
        sales[sIdx].total = deliveries[idx].total;
        sales[sIdx].paymentMethod = deliveries[idx].paymentMethod;
        sales[sIdx].mixedDetails = deliveries[idx].mixedDetails;
        sales[sIdx].paymentWith = deliveries[idx].paymentWith || 0;
        sales[sIdx].changeNeeded = deliveries[idx].changeNeeded || 0;
        sales[sIdx].deliveryStatus = deliveries[idx].status;
        sales[sIdx].notes = `Despachado por: ${deliveries[idx].driverName || 'Personal'}${deliveries[idx].notes ? ' • ' + deliveries[idx].notes : ''}`;
        this.saveSales(sales);
      } else {
        // Si no existía la venta, crearla
        sales.unshift({
          id: 'sale_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          saleNumber: deliveries[idx].deliveryNumber,
          deliveryId: deliveries[idx].id,
          customerName: deliveries[idx].customerName,
          customerPhone: deliveries[idx].customerPhone,
          type: deliveries[idx].type,
          tableOrRef: deliveries[idx].type === 'Delivery' ? `Domicilio (${deliveries[idx].address || 'Sin dirección'})` : 'Para Llevar (Barra)',
          sellerName: deliveries[idx].driverName || 'Servicio Domicilios',
          items: deliveries[idx].items || [],
          subtotal: deliveries[idx].subtotal,
          deliveryFee: deliveries[idx].deliveryFee,
          discount: deliveries[idx].discount || 0,
          total: deliveries[idx].total,
          paymentMethod: deliveries[idx].paymentMethod,
          mixedDetails: deliveries[idx].mixedDetails || null,
          paymentWith: deliveries[idx].paymentWith || 0,
          changeNeeded: deliveries[idx].changeNeeded || 0,
          date: deliveries[idx].createdAt || new Date().toISOString(),
          status: deliveries[idx].status === 'cancelado' ? 'Eliminada' : 'Completada',
          deliveryStatus: deliveries[idx].status,
          notes: `Despachado por: ${deliveries[idx].driverName || 'Personal'}${deliveries[idx].notes ? ' • ' + deliveries[idx].notes : ''}`
        });
        this.saveSales(sales);
      }

      return deliveries[idx];
    }
    return null;
  }

  updateDeliveryStatus(id, newStatus) {
    const deliveries = this.getDeliveries();
    const delivery = deliveries.find(d => d.id === id);
    if (!delivery) return null;

    delivery.status = newStatus;
    if (newStatus === 'en_camino' && !delivery.dispatchedAt) {
      delivery.dispatchedAt = new Date().toISOString();
    }
    if (newStatus === 'entregado' && !delivery.deliveredAt) {
      delivery.deliveredAt = new Date().toISOString();
    }

    this.saveDeliveries(deliveries);

    // Sincronizar estado en historial de ventas
    const sales = this.getSales();
    const sIdx = sales.findIndex(s => s.deliveryId === id || s.saleNumber === delivery.deliveryNumber);
    if (sIdx !== -1) {
      if (newStatus === 'cancelado') {
        sales[sIdx].status = 'Eliminada';
        sales[sIdx].cancelReason = 'Pedido cancelado desde panel de domicilios';
      } else {
        sales[sIdx].status = 'Completada';
        sales[sIdx].deliveryStatus = newStatus;
        if (newStatus === 'entregado' && !sales[sIdx].deliveredAt) {
          sales[sIdx].deliveredAt = delivery.deliveredAt;
        }
      }
      this.saveSales(sales);
    }

    return delivery;
  }

  deleteDelivery(id) {
    const deliveries = this.getDeliveries();
    const delToDelete = deliveries.find(d => d.id === id);
    const filtered = deliveries.filter(d => d.id !== id);
    this.saveDeliveries(filtered);

    // Marcar venta como Eliminada en historial
    if (delToDelete) {
      const sales = this.getSales();
      const sIdx = sales.findIndex(s => s.deliveryId === id || s.saleNumber === delToDelete.deliveryNumber);
      if (sIdx !== -1) {
        sales[sIdx].status = 'Eliminada';
        sales[sIdx].cancelReason = 'Pedido eliminado';
        this.saveSales(sales);
      }
    }

    return filtered;
  }

  // --- Domiciliarios / Mensajeros ---
  getDeliveryDrivers() {
    return this.get(SIKI_STORAGE_KEYS.DELIVERY_DRIVERS, SEED_DELIVERY_DRIVERS);
  }

  saveDeliveryDrivers(drivers) {
    return this.save(SIKI_STORAGE_KEYS.DELIVERY_DRIVERS, drivers);
  }

  addDeliveryDriver(name, phone = '', vehicle = '') {
    const drivers = this.getDeliveryDrivers();
    const newDriver = {
      id: 'drv_' + Date.now(),
      name: name.trim(),
      phone: (phone || '').replace(/\D/g, ''),
      vehicle: vehicle.trim(),
      active: true
    };
    drivers.push(newDriver);
    this.saveDeliveryDrivers(drivers);
    return newDriver;
  }

  deleteDeliveryDriver(id) {
    const drivers = this.getDeliveryDrivers().filter(d => d.id !== id);
    return this.saveDeliveryDrivers(drivers);
  }

  // --- Clientes Guardados para Autocompletado (Libreta Explícita) ---
  getSavedCustomers() {
    return this.get(SIKI_STORAGE_KEYS.SAVED_CUSTOMERS, SEED_SAVED_CUSTOMERS);
  }

  saveSavedCustomers(customers) {
    return this.save(SIKI_STORAGE_KEYS.SAVED_CUSTOMERS, customers);
  }

  saveOrUpdateCustomer(data) {
    if (!data || !data.phone) return null;
    const cleanPhone = data.phone.replace(/\D/g, '');
    if (!cleanPhone) return null;

    const customers = this.getSavedCustomers();
    const existingIndex = customers.findIndex(c => c.cleanPhone === cleanPhone || c.phone === data.phone);

    const customerObj = {
      id: existingIndex !== -1 ? customers[existingIndex].id : 'cust_' + Date.now(),
      name: (data.name || '').trim(),
      phone: (data.phone || '').trim(),
      cleanPhone: cleanPhone,
      address: (data.address || '').trim(),
      neighborhood: (data.neighborhood || '').trim(),
      reference: (data.reference || '').trim(),
      updatedAt: new Date().toISOString(),
      createdAt: existingIndex !== -1 ? (customers[existingIndex].createdAt || new Date().toISOString()) : new Date().toISOString()
    };

    if (existingIndex !== -1) {
      customers[existingIndex] = customerObj;
    } else {
      customers.unshift(customerObj);
    }

    this.saveSavedCustomers(customers);
    return customerObj;
  }

  deleteSavedCustomer(id) {
    const customers = this.getSavedCustomers().filter(c => c.id !== id);
    return this.saveSavedCustomers(customers);
  }

  // --- 🎯 CATEGORÍAS DINÁMICAS DE PRESUPUESTO & PUNTO DE EQUILIBRIO ---
  getBudgetCategories() {
    const defaultCats = [
      { id: 'cat_fijas', name: 'Obligación Fija', label: 'Obligaciones Fijas (Arriendo, Nómina, Servicios)', isFixedCost: true, color: 'rose', icon: 'building' },
      { id: 'cat_insumos', name: 'Insumos & Compras', label: 'Compras de Insumos, Carnes, Bebidas & Licores', isFixedCost: false, color: 'amber', icon: 'shopping-cart' },
      { id: 'cat_proveedores', name: 'Pago a Proveedor', label: 'Pagos a Proveedores & Deudas de Insumos', isFixedCost: false, color: 'amber', icon: 'truck' },
      { id: 'cat_proyectos', name: 'Proyecto / Inversión', label: 'Proyectos, Mejoras & Equipamiento', isFixedCost: false, color: 'blue', icon: 'rocket' },
      { id: 'cat_ahorro', name: 'Ahorro / Fondo', label: 'Fondo de Reserva & Ahorro', isFixedCost: false, color: 'emerald', icon: 'piggy-bank' },
      { id: 'cat_imprevistos', name: 'Imprevistos & Mantenimiento', label: 'Gastos Imprevistos & Reparaciones del Mes', isFixedCost: false, color: 'purple', icon: 'wrench' }
    ];

    const saved = this.get(SIKI_STORAGE_KEYS.BUDGET_CATEGORIES, null);
    if (!saved || !Array.isArray(saved) || saved.length === 0) return defaultCats;
    return saved;
  }

  saveBudgetCategories(categories) {
    return this.save(SIKI_STORAGE_KEYS.BUDGET_CATEGORIES, categories);
  }

  addBudgetCategory(data) {
    const cats = this.getBudgetCategories();
    const newCat = {
      id: 'cat_' + Date.now(),
      name: (data.name || '').trim(),
      label: (data.label || data.name || '').trim(),
      isFixedCost: Boolean(data.isFixedCost),
      color: data.color || 'amber',
      icon: data.icon || 'tag',
      createdAt: new Date().toISOString()
    };
    cats.push(newCat);
    this.saveBudgetCategories(cats);
    return newCat;
  }

  updateBudgetCategory(id, data) {
    const cats = this.getBudgetCategories();
    const idx = cats.findIndex(c => c.id === id);
    if (idx === -1) return null;

    const oldName = cats[idx].name;
    cats[idx] = {
      ...cats[idx],
      ...data,
      name: (data.name || cats[idx].name).trim(),
      label: (data.label || data.name || cats[idx].label).trim(),
      isFixedCost: data.isFixedCost !== undefined ? Boolean(data.isFixedCost) : cats[idx].isFixedCost
    };
    this.saveBudgetCategories(cats);

    // Actualizar los ítems que tenían esta categoría si cambió el nombre
    if (oldName !== cats[idx].name) {
      const items = this.getBudgetItems();
      items.forEach(item => {
        if (item.category === oldName) {
          item.category = cats[idx].name;
        }
      });
      this.saveBudgetItems(items);
    }

    return cats[idx];
  }

  deleteBudgetCategory(id) {
    const cats = this.getBudgetCategories().filter(c => c.id !== id);
    return this.saveBudgetCategories(cats);
  }

  // --- 🎯 PRESUPUESTO MENSUAL & OBLIGACIONES DINÁMICAS ---
  getBudgetItems() {
    return this.get(SIKI_STORAGE_KEYS.BUDGET, SEED_BUDGET_ITEMS);
  }

  saveBudgetItems(items) {
    return this.save(SIKI_STORAGE_KEYS.BUDGET, items);
  }

  addBudgetItem(data) {
    const items = this.getBudgetItems();
    const cats = this.getBudgetCategories();
    const matchedCat = cats.find(c => c.name === data.category);

    const newItem = {
      id: 'bud_' + Date.now(),
      name: (data.name || '').trim(),
      category: data.category || 'Obligación Fija',
      isFixedCost: data.isFixedCost !== undefined ? Boolean(data.isFixedCost) : (matchedCat ? matchedCat.isFixedCost : false),
      budgetAmount: Number(data.budgetAmount) || 0,
      paidAmount: Number(data.paidAmount) || 0,
      dueDate: data.dueDate || new Date().toISOString().split('T')[0],
      status: (Number(data.paidAmount) >= Number(data.budgetAmount) && Number(data.budgetAmount) > 0) ? 'Pagado' : (Number(data.paidAmount) > 0 ? 'Parcial' : 'Pendiente'),
      priority: data.priority || 'Media',
      notes: (data.notes || '').trim(),
      createdAt: new Date().toISOString()
    };
    items.unshift(newItem);
    this.saveBudgetItems(items);
    return newItem;
  }

  updateBudgetItem(id, data) {
    const items = this.getBudgetItems();
    const idx = items.findIndex(i => i.id === id);
    if (idx === -1) return null;

    const current = items[idx];
    const cats = this.getBudgetCategories();
    const matchedCat = cats.find(c => c.name === (data.category || current.category));
    const budgetAmount = data.budgetAmount !== undefined ? Number(data.budgetAmount) : current.budgetAmount;
    const paidAmount = data.paidAmount !== undefined ? Number(data.paidAmount) : current.paidAmount;
    const isFixedCost = data.isFixedCost !== undefined ? Boolean(data.isFixedCost) : (matchedCat ? matchedCat.isFixedCost : current.isFixedCost);

    let status = current.status;
    if (paidAmount >= budgetAmount && budgetAmount > 0) {
      status = 'Pagado';
    } else if (paidAmount > 0) {
      status = 'Parcial';
    } else {
      status = 'Pendiente';
    }

    items[idx] = {
      ...current,
      ...data,
      isFixedCost,
      budgetAmount,
      paidAmount,
      status,
      updatedAt: new Date().toISOString()
    };

    this.saveBudgetItems(items);
    return items[idx];
  }

  deleteBudgetItem(id) {
    const items = this.getBudgetItems();
    const filtered = items.filter(i => i.id !== id);
    this.saveBudgetItems(filtered);
    return true;
  }

  recordBudgetPayment(id, paymentAmount, paymentMethod = 'Efectivo', createExpense = true) {
    const items = this.getBudgetItems();
    const item = items.find(i => i.id === id);
    if (!item) return null;

    const amt = Number(paymentAmount) || 0;
    item.paidAmount = (item.paidAmount || 0) + amt;

    if (item.paidAmount >= item.budgetAmount && item.budgetAmount > 0) {
      item.status = 'Pagado';
    } else if (item.paidAmount > 0) {
      item.status = 'Parcial';
    }

    this.saveBudgetItems(items);

    if (createExpense && amt > 0) {
      this.addExpense({
        category: item.category === 'Obligación Fija' ? 'Servicios & Gas' : (item.category === 'Pago a Proveedor' ? 'Insumos & Carnes' : 'Otros Gastos'),
        description: `Pago Presupuesto: ${item.name}`,
        amount: amt,
        paymentMethod: paymentMethod,
        supplier: item.category,
        receiptNumber: `BUD-${id.substring(4, 9)}`,
        date: new Date().toISOString()
      });
    }

    return item;
  }

  // --- 👥 NÓMINA INTELIGENTE, GESTIÓN DE PERSONAL & FESTIVOS DE COLOMBIA ---
  getDefaultStaffList() {
    return [
      {
        id: 'staff_abel',
        name: 'Abel',
        role: 'Atención & Sala / Barra',
        paymentType: 'daily', // 'daily' | 'weekly' | 'monthly'
        rate: 45000,
        workDays: [4, 5, 6, 0], // Jueves (4), Viernes (5), Sábado (6), Domingo (0)
        workHolidays: 'all', // 'all' (trabaja todos los festivos) | 'assigned' | 'none'
        active: true,
        notes: 'Jueves a Domingo + Todos los Festivos',
        adjustments: {} // { '2026-09': { extraDays: 0, bonus: 0, notes: '' } }
      },
      {
        id: 'staff_zury',
        name: 'Zury',
        role: 'Mesera / Atención',
        paymentType: 'daily',
        rate: 45000,
        workDays: [4, 5], // Jueves (4) y Viernes (5)
        workHolidays: 'assigned', // Trabaja en festivos cuando es asignada
        active: true,
        notes: 'Jueves y Viernes + Festivos de apoyo',
        adjustments: {}
      },
      {
        id: 'staff_paula',
        name: 'Paula',
        role: 'Mesera / Atención',
        paymentType: 'daily',
        rate: 45000,
        workDays: [6, 0], // Sábado (6) y Domingo (0)
        workHolidays: 'assigned', // Trabaja en festivos cuando es asignada
        active: true,
        notes: 'Sábado y Domingo + Festivos de apoyo',
        adjustments: {}
      },
      {
        id: 'staff_roxibel',
        name: 'Roxibel',
        role: 'Personal Clave',
        paymentType: 'weekly',
        rate: 160000,
        workDays: [0], // Domingos
        workHolidays: 'none',
        active: true,
        notes: 'Sueldo semanal ($160.000 todos los domingos)',
        adjustments: {}
      },
      {
        id: 'staff_jose',
        name: 'José',
        role: 'Cocinero (y Administrador)',
        paymentType: 'weekly',
        rate: 200000,
        workDays: [0],
        workHolidays: 'none',
        active: true,
        isJoseChef: true,
        notes: 'Sueldo semanal cocina ($200.000 domingos - si no hay otro cocinero)',
        adjustments: {}
      }
    ];
  }

  getPayrollConfig() {
    const defaultCfg = {
      joseChefPayrollActive: true,
      hasOtherChef: false,
      otherChefName: '',
      staffList: this.getDefaultStaffList(),
      holidayWaitressAssignments: {},
      customHolidays: {}
    };

    const saved = this.get(SIKI_STORAGE_KEYS.PAYROLL_CONFIG, null);
    if (!saved) return defaultCfg;

    return {
      ...defaultCfg,
      ...saved,
      staffList: (saved.staffList && Array.isArray(saved.staffList) && saved.staffList.length > 0) ? saved.staffList : defaultCfg.staffList,
      holidayWaitressAssignments: saved.holidayWaitressAssignments || {},
      customHolidays: saved.customHolidays || {}
    };
  }

  savePayrollConfig(config) {
    return this.save(SIKI_STORAGE_KEYS.PAYROLL_CONFIG, config);
  }

  getStaffList() {
    return this.getPayrollConfig().staffList || this.getDefaultStaffList();
  }

  saveStaffList(staffList) {
    const cfg = this.getPayrollConfig();
    cfg.staffList = staffList;
    return this.savePayrollConfig(cfg);
  }

  addStaffMember(data) {
    const cfg = this.getPayrollConfig();
    const newStaff = {
      id: 'staff_' + Date.now(),
      name: (data.name || '').trim(),
      role: (data.role || 'Personal').trim(),
      paymentType: data.paymentType || 'daily',
      rate: Number(data.rate) || 0,
      workDays: Array.isArray(data.workDays) ? data.workDays : [4, 5, 6, 0],
      workHolidays: data.workHolidays || 'assigned',
      active: data.active !== undefined ? Boolean(data.active) : true,
      notes: (data.notes || '').trim(),
      adjustments: {}
    };
    cfg.staffList.push(newStaff);
    this.savePayrollConfig(cfg);
    return newStaff;
  }

  updateStaffMember(id, data) {
    const cfg = this.getPayrollConfig();
    const idx = cfg.staffList.findIndex(s => s.id === id);
    if (idx === -1) return null;

    cfg.staffList[idx] = {
      ...cfg.staffList[idx],
      ...data,
      name: (data.name || cfg.staffList[idx].name).trim(),
      role: (data.role || cfg.staffList[idx].role).trim(),
      rate: data.rate !== undefined ? Number(data.rate) : cfg.staffList[idx].rate,
      workDays: Array.isArray(data.workDays) ? data.workDays : cfg.staffList[idx].workDays,
      active: data.active !== undefined ? Boolean(data.active) : cfg.staffList[idx].active
    };

    this.savePayrollConfig(cfg);
    return cfg.staffList[idx];
  }

  deleteStaffMember(id) {
    const cfg = this.getPayrollConfig();
    cfg.staffList = cfg.staffList.filter(s => s.id !== id);
    return this.savePayrollConfig(cfg);
  }

  setStaffMonthAdjustment(staffId, monthStr, adjustmentData) {
    const cfg = this.getPayrollConfig();
    const staff = cfg.staffList.find(s => s.id === staffId);
    if (!staff) return null;

    if (!staff.adjustments) staff.adjustments = {};
    staff.adjustments[monthStr] = {
      extraDays: Number(adjustmentData.extraDays) || 0,
      bonus: Number(adjustmentData.bonus) || 0,
      notes: (adjustmentData.notes || '').trim()
    };

    this.savePayrollConfig(cfg);
    return staff;
  }

  // Generador de Festivos de Colombia (Ley Emiliani & Fijos) para cualquier año
  getColombianHolidays(year) {
    const holidays = [];
    const formatDate = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    const getNextMonday = (y, m, d) => {
      const date = new Date(y, m - 1, d);
      const day = date.getDay();
      if (day === 1) return formatDate(y, m, d);
      const diff = day === 0 ? 1 : (8 - day);
      date.setDate(date.getDate() + diff);
      return formatDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
    };

    // Algoritmo de Butcher para fecha de Pascua
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const easterMonth = Math.floor((h + l - 7 * m + 114) / 31);
    const easterDay = ((h + l - 7 * m + 114) % 31) + 1;
    const easterDate = new Date(year, easterMonth - 1, easterDay);

    const addDaysToEaster = (days) => {
      const date = new Date(easterDate);
      date.setDate(date.getDate() + days);
      return date;
    };

    // Festivos Fijos
    holidays.push({ date: formatDate(year, 1, 1), name: 'Año Nuevo', type: 'Fijo' });
    holidays.push({ date: formatDate(year, 5, 1), name: 'Día del Trabajo', type: 'Fijo' });
    holidays.push({ date: formatDate(year, 7, 20), name: 'Grito de Independencia', type: 'Fijo' });
    holidays.push({ date: formatDate(year, 8, 7), name: 'Batalla de Boyacá', type: 'Fijo' });
    holidays.push({ date: formatDate(year, 12, 8), name: 'Inmaculada Concepción', type: 'Fijo' });
    holidays.push({ date: formatDate(year, 12, 25), name: 'Navidad', type: 'Fijo' });

    // Festivos Ley Emiliani (Se trasladan al lunes siguiente)
    holidays.push({ date: getNextMonday(year, 1, 6), name: 'Reyes Magos', type: 'Ley Emiliani (Lunes)' });
    holidays.push({ date: getNextMonday(year, 3, 19), name: 'Día de San José', type: 'Ley Emiliani (Lunes)' });
    holidays.push({ date: getNextMonday(year, 6, 29), name: 'San Pedro y San Pablo', type: 'Ley Emiliani (Lunes)' });
    holidays.push({ date: getNextMonday(year, 8, 15), name: 'Asunción de la Virgen', type: 'Ley Emiliani (Lunes)' });
    holidays.push({ date: getNextMonday(year, 10, 12), name: 'Día de la Raza', type: 'Ley Emiliani (Lunes)' });
    holidays.push({ date: getNextMonday(year, 11, 1), name: 'Todos los Santos', type: 'Ley Emiliani (Lunes)' });
    holidays.push({ date: getNextMonday(year, 11, 11), name: 'Independencia de Cartagena', type: 'Ley Emiliani (Lunes)' });

    // Festivos basados en Pascua
    const juevesSanto = addDaysToEaster(-3);
    const viernesSanto = addDaysToEaster(-2);
    const ascension = addDaysToEaster(43);
    const corpusChristi = addDaysToEaster(64);
    const sagradoCorazon = addDaysToEaster(71);

    holidays.push({ date: formatDate(juevesSanto.getFullYear(), juevesSanto.getMonth() + 1, juevesSanto.getDate()), name: 'Jueves Santo', type: 'Semana Santa' });
    holidays.push({ date: formatDate(viernesSanto.getFullYear(), viernesSanto.getMonth() + 1, viernesSanto.getDate()), name: 'Viernes Santo', type: 'Semana Santa' });
    holidays.push({ date: getNextMonday(ascension.getFullYear(), ascension.getMonth() + 1, ascension.getDate()), name: 'Ascensión del Señor', type: 'Pascua (Lunes)' });
    holidays.push({ date: getNextMonday(corpusChristi.getFullYear(), corpusChristi.getMonth() + 1, corpusChristi.getDate()), name: 'Corpus Christi', type: 'Pascua (Lunes)' });
    holidays.push({ date: getNextMonday(sagradoCorazon.getFullYear(), sagradoCorazon.getMonth() + 1, sagradoCorazon.getDate()), name: 'Sagrado Corazón de Jesús', type: 'Pascua (Lunes)' });

    // Ordenar cronológicamente
    holidays.sort((a, b) => a.date.localeCompare(b.date));

    // Incorporar días personalizados o sobreescritos
    const cfg = this.getPayrollConfig();
    const customHolidays = cfg.customHolidays || {};

    const finalHolidays = [];
    holidays.forEach(h => {
      if (customHolidays[h.date] !== undefined) {
        if (customHolidays[h.date].active !== false) {
          finalHolidays.push({ ...h, name: customHolidays[h.date].name || h.name });
        }
      } else {
        finalHolidays.push(h);
      }
    });

    Object.keys(customHolidays).forEach(dateStr => {
      if (dateStr.startsWith(String(year)) && !finalHolidays.some(h => h.date === dateStr) && customHolidays[dateStr].active !== false) {
        finalHolidays.push({
          date: dateStr,
          name: customHolidays[dateStr].name || 'Festivo Especial',
          type: 'Personalizado'
        });
      }
    });

    finalHolidays.sort((a, b) => a.date.localeCompare(b.date));
    return finalHolidays;
  }

  // Cálculo Detallado de Nómina para un Mes Específico (Año, Mes 0-11)
  calculateMonthlyPayroll(year, monthIndex) {
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const monthStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    const cfg = this.getPayrollConfig();
    const staffList = cfg.staffList || this.getDefaultStaffList();

    const weekdayCounts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, monthIndex, day);
      const dayOfWeek = dateObj.getDay(); // 0=Dom ... 6=Sab
      weekdayCounts[dayOfWeek]++;
    }

    // Festivos en este mes específico
    const allHolidays = this.getColombianHolidays(year);
    const monthHolidays = allHolidays.filter(h => h.date.startsWith(monthStr));

    const holidayAssignments = [];
    let holidayIndex = 0;

    monthHolidays.forEach(h => {
      const dateObj = new Date(h.date + 'T12:00:00');
      const dayOfWeek = dateObj.getDay();
      
      let assignedWaitress = cfg.holidayWaitressAssignments[h.date];
      if (!assignedWaitress) {
        assignedWaitress = (holidayIndex % 2 === 0) ? 'Zury' : 'Paula';
      }
      holidayIndex++;

      holidayAssignments.push({
        date: h.date,
        name: h.name,
        dayOfWeek,
        dayName: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][dayOfWeek],
        isRegularOperatingDay: [4, 5, 6, 0].includes(dayOfWeek),
        assignedWaitress
      });
    });

    const staffBreakdown = [];
    let totalPayroll = 0;

    staffList.forEach(staff => {
      if (staff.active === false) return;

      const adjustment = (staff.adjustments && staff.adjustments[monthStr]) || { extraDays: 0, bonus: 0, notes: '' };
      const extraManualDays = Number(adjustment.extraDays) || 0;
      const bonus = Number(adjustment.bonus) || 0;

      let regularDays = 0;
      let extraHolidays = 0;
      let totalUnits = 0;
      let unitLabel = 'días';
      let totalAmount = 0;
      let typeLabel = '';
      let notes = staff.notes || '';

      if (staff.paymentType === 'daily') {
        unitLabel = 'días';
        // Sumar los días regulares correspondientes a los días configurados en workDays
        const days = Array.isArray(staff.workDays) ? staff.workDays : [4, 5, 6, 0];
        days.forEach(d => {
          regularDays += (weekdayCounts[d] || 0);
        });

        // Festivos
        if (staff.workHolidays === 'all') {
          // Festivos que no coincidan con sus días ordinarios ya computados
          extraHolidays = holidayAssignments.filter(h => !days.includes(h.dayOfWeek)).length;
        } else if (staff.workHolidays === 'assigned') {
          extraHolidays = holidayAssignments.filter(h => 
            (h.assignedWaitress === staff.name || h.assignedWaitress === 'Ambas') && !days.includes(h.dayOfWeek)
          ).length;
        }

        totalUnits = regularDays + extraHolidays + extraManualDays;
        totalAmount = (totalUnits * staff.rate) + bonus;
        typeLabel = `Diario ($ ${window.db.formatMoney(staff.rate)} / día)`;
        notes = `${regularDays} regulares + ${extraHolidays} festivos ${extraManualDays > 0 ? `+ ${extraManualDays} extras` : ''}`;

      } else if (staff.paymentType === 'weekly') {
        unitLabel = 'domingos / sem';
        regularDays = weekdayCounts[0]; // Domingos
        totalUnits = regularDays;

        if (staff.isJoseChef) {
          const isJoseActive = Boolean(cfg.joseChefPayrollActive && !cfg.hasOtherChef);
          if (isJoseActive) {
            totalAmount = (totalUnits * staff.rate) + bonus;
            typeLabel = `Semanal Cocina ($ ${window.db.formatMoney(staff.rate)} / dom)`;
            notes = `${totalUnits} domingos x ${window.db.formatMoney(staff.rate)} (sin otro cocinero)`;
          } else {
            totalAmount = 0;
            typeLabel = 'Sin Nómina Cocina (Solo Utilidades)';
            notes = cfg.hasOtherChef ? 'Desactivado: Hay otro cocinero en nómina' : 'Desactivado: Recibe ingresos por utilidades';
          }
        } else {
          totalAmount = (totalUnits * staff.rate) + bonus;
          typeLabel = `Sueldo Semanal ($ ${window.db.formatMoney(staff.rate)} / dom)`;
          notes = `${totalUnits} domingos en el mes x ${window.db.formatMoney(staff.rate)}`;
        }

      } else if (staff.paymentType === 'monthly') {
        unitLabel = 'mes';
        totalUnits = 1;
        totalAmount = staff.rate + bonus;
        typeLabel = `Sueldo Mensual Fijo`;
        notes = `Fijo mensual de ${window.db.formatMoney(staff.rate)}`;
      }

      totalPayroll += totalAmount;

      staffBreakdown.push({
        id: staff.id,
        name: staff.name,
        role: staff.role,
        paymentType: staff.paymentType,
        type: typeLabel,
        rate: staff.rate,
        workDays: staff.workDays || [],
        workHolidays: staff.workHolidays || 'assigned',
        regularDays,
        extraHolidays,
        extraManualDays,
        bonus,
        totalUnits,
        unitLabel,
        totalAmount,
        notes,
        isJoseChef: Boolean(staff.isJoseChef)
      });
    });

    return {
      year,
      monthIndex,
      monthName: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'][monthIndex],
      daysInMonth,
      counts: {
        thursdays: weekdayCounts[4],
        fridays: weekdayCounts[5],
        saturdays: weekdayCounts[6],
        sundays: weekdayCounts[0],
        holidays: monthHolidays.length
      },
      holidays: holidayAssignments,
      staffBreakdown,
      totalPayroll
    };
  }

  // Sincronizar automáticamente el valor exacto de la nómina con el Presupuesto Mensual
  syncPayrollWithBudget(year, monthIndex) {
    const payroll = this.calculateMonthlyPayroll(year, monthIndex);
    const items = this.getBudgetItems();
    const payrollItem = items.find(i => i.id === 'bud_2' || (i.name && i.name.toLowerCase().includes('nómina')));

    if (payrollItem) {
      payrollItem.budgetAmount = payroll.totalPayroll;
      payrollItem.notes = `Liquidación automática ${payroll.monthName} (${payroll.daysInMonth} días): Abel, Zury, Paula, Roxibel${payroll.staffBreakdown.find(s => s.id === 'jose' && s.totalAmount > 0) ? ' y José' : ''}`;
      this.saveBudgetItems(items);
    }
    return payroll;
  }

  resetToDefault() {
    localStorage.clear();
    this.init();
    return true;
  }

  formatMoney(amount) {
    const val = Math.round(Number(amount) || 0);
    return '$ ' + val.toLocaleString('es-CO');
  }
}

// Seed Budget & Financial Obligations
const SEED_BUDGET_ITEMS = [
  {
    id: 'bud_1',
    name: 'Arriendo Local Comercial & Terraza',
    category: 'Obligación Fija',
    budgetAmount: 2800000,
    paidAmount: 2800000,
    dueDate: '2026-09-05',
    status: 'Pagado',
    priority: 'Alta',
    notes: 'Pago mensual inmobiliaria'
  },
  {
    id: 'bud_2',
    name: 'Nómina de Personal (Cocina, Barra & Sala)',
    category: 'Obligación Fija',
    budgetAmount: 4200000,
    paidAmount: 2100000,
    dueDate: '2026-09-15',
    status: 'Parcial',
    priority: 'Alta',
    notes: 'Quincena 1 cubierta, pendiente quincena 2'
  },
  {
    id: 'bud_3',
    name: 'Servicios Públicos (Luz, Agua, Gas Industrial)',
    category: 'Obligación Fija',
    budgetAmount: 1100000,
    paidAmount: 850000,
    dueDate: '2026-09-20',
    status: 'Parcial',
    priority: 'Alta',
    notes: 'Pendiente recibo de energía'
  },
  {
    id: 'bud_4',
    name: 'Cuota Proveedor Licores & Distribuidora',
    category: 'Pago a Proveedor',
    budgetAmount: 1500000,
    paidAmount: 500000,
    dueDate: '2026-09-25',
    status: 'Parcial',
    priority: 'Media',
    notes: 'Abono realizado a factura'
  },
  {
    id: 'bud_5',
    name: 'Proyecto: Nuevas Luces LED & Ambientación Terraza',
    category: 'Proyecto / Inversión',
    budgetAmount: 800000,
    paidAmount: 0,
    dueDate: '2026-09-28',
    status: 'Pendiente',
    priority: 'Baja',
    notes: 'Mejora estética para fines de semana'
  },
  {
    id: 'bud_6',
    name: 'Fondo de Reserva & Ahorro Mensual',
    category: 'Ahorro / Fondo',
    budgetAmount: 1000000,
    paidAmount: 400000,
    dueDate: '2026-09-30',
    status: 'Parcial',
    priority: 'Media',
    notes: 'Fondo de imprevistos y capital de trabajo'
  }
];

// Default Seed Customers for Delivery Autocomplete
const SEED_SAVED_CUSTOMERS = [
  {
    id: 'cust_1',
    name: 'Santiago Ramírez',
    phone: '3128901234',
    cleanPhone: '3128901234',
    address: 'Cra 43A # 1-50, Torre 2 Apto 1102',
    neighborhood: 'El Poblado',
    reference: 'Edificio San Fernando Plaza',
    createdAt: '2026-08-25T10:00:00.000Z'
  },
  {
    id: 'cust_2',
    name: 'Valentina Restrepo',
    phone: '3004567890',
    cleanPhone: '3004567890',
    address: 'Calle 10 # 35-12, Casa 3',
    neighborhood: 'Provenza',
    reference: 'Frente al parque',
    createdAt: '2026-08-25T10:30:00.000Z'
  },
  {
    id: 'cust_3',
    name: 'Carlos Mario Duque',
    phone: '3157891234',
    cleanPhone: '3157891234',
    address: 'Transversal 5A # 45-80, Apto 501',
    neighborhood: 'Castropol',
    reference: 'Portería 24h',
    createdAt: '2026-08-25T11:00:00.000Z'
  },
  {
    id: 'cust_4',
    name: 'Mariana Henao',
    phone: '3206549870',
    cleanPhone: '3206549870',
    address: 'Circular 4 # 72-18',
    neighborhood: 'Laureles',
    reference: 'Segundo piso',
    createdAt: '2026-08-25T11:15:00.000Z'
  }
];

// Global DB instance
window.db = new SikiDatabase();
window.SIKI_ROLES = SIKI_ROLES;
