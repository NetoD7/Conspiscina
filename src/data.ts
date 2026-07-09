/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Company, 
  Store, 
  Warehouse, 
  Product, 
  Supplier, 
  PurchaseRequest, 
  StoreTransfer, 
  DocumentNote, 
  AIAlert, 
  Notification, 
  AuditLog, 
  RolePermission 
} from './types';

export const INITIAL_COMPANIES: Company[] = [
  {
    id: 'co-1',
    name: 'Conspicina Angola S.A.',
    nif: '541700123',
    address: 'Avenida Lenine, Edifício Torres Atlântico, Luanda, Angola',
    contact: '+244 222 987 654',
    email: 'geral@conspicina.ao',
    logoUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    settings: {
      defaultVat: 14, // Angolan VAT is 14%
      currency: 'AOA',
      lowStockThreshold: 15,
      autoApproveTransfers: false
    }
  },
  {
    id: 'co-2',
    name: 'Conspicina Logística Angola Lda.',
    nif: '540987654',
    address: 'Zona Económica Especial (ZEE), Viana, Luanda, Angola',
    contact: '+244 923 123 456',
    email: 'logistica@conspicina.ao',
    logoUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=100&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    settings: {
      defaultVat: 14,
      currency: 'AOA',
      lowStockThreshold: 20,
      autoApproveTransfers: true
    }
  }
];

export const INITIAL_STORES: Store[] = [
  {
    id: 'st-lisbon',
    companyId: 'co-1',
    code: 'ST-LAD-01',
    name: 'Conspicina Luanda Hub',
    location: 'Estrada de Catete, Km 12, Luanda',
    manager: 'Carlos Silva',
    contact: '+244 923 345 678',
    warehouseId: 'wh-lisbon'
  },
  {
    id: 'st-porto',
    companyId: 'co-1',
    code: 'ST-BUG-02',
    name: 'Conspicina Benguela Branch',
    location: 'Avenida Eduardo Costa, Zona Comercial, Benguela',
    manager: 'Mariana Costa',
    contact: '+244 934 456 789',
    warehouseId: 'wh-porto'
  },
  {
    id: 'st-braga',
    companyId: 'co-1',
    code: 'ST-LUB-03',
    name: 'Conspicina Lubango Center',
    location: 'Bairro Lucrécia, Zona Industrial, Lubango, Huíla',
    manager: 'João Neto',
    contact: '+244 945 567 890',
    warehouseId: 'wh-braga'
  }
];

export const INITIAL_WAREHOUSES: Warehouse[] = [
  {
    id: 'wh-lisbon',
    storeId: 'st-lisbon',
    name: 'Armazém Central Luanda',
    aisles: ['Corredor A', 'Corredor B', 'Corredor C', 'Corredor D'],
    shelves: ['Prateleira 01', 'Prateleira 02', 'Prateleira 03', 'Prateleira 04', 'Prateleira 05'],
    levels: ['Nível 01', 'Nível 02', 'Nível 03', 'Nível 04'],
    positions: ['Posição 01', 'Posição 02', 'Posição 03', 'Posição 04', 'Posição 05', 'Posição 06', 'Posição 07', 'Posição 08']
  },
  {
    id: 'wh-porto',
    storeId: 'st-porto',
    name: 'Armazém Litoral Benguela',
    aisles: ['Corredor A', 'Corredor B', 'Corredor C'],
    shelves: ['Prateleira 01', 'Prateleira 02', 'Prateleira 03', 'Prateleira 04', 'Prateleira 05'],
    levels: ['Nível 01', 'Nível 02', 'Nível 03'],
    positions: ['Posição 01', 'Posição 02', 'Posição 03', 'Posição 04', 'Posição 05']
  },
  {
    id: 'wh-braga',
    storeId: 'st-braga',
    name: 'Armazém Sul Lubango',
    aisles: ['Corredor A', 'Corredor B', 'Corredor C', 'Corredor D', 'Corredor E'],
    shelves: ['Prateleira 01', 'Prateleira 02', 'Prateleira 03', 'Prateleira 04', 'Prateleira 05', 'Prateleira 06'],
    levels: ['Nível 01', 'Nível 02', 'Nível 03', 'Nível 04', 'Nível 05'],
    positions: ['Posição 01', 'Posição 02', 'Posição 03', 'Posição 04', 'Posição 05', 'Posição 06', 'Posição 07', 'Posição 08', 'Posição 09', 'Posição 10']
  }
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    companyName: 'Global Tech Angola S.A.',
    fiscalName: 'Global Tech Angola S.A.',
    nif: '540223344',
    contactName: 'António Henriques',
    phone: '+244 222 888 777',
    email: 'vendas@globaltech.ao',
    bankAccount: 'AO06 0040 0000 1234 5678 9012 3',
    historyNotes: 'Fornecedor principal de sensores e coletores de dados Zebra em Luanda. Sem registo de falhas graves, excelente cumprimento de prazos.',
    productsSupplied: ['prod-1', 'prod-4'],
    leadTimeDays: 5,
    rating: 5
  },
  {
    id: 'sup-2',
    companyName: 'AngoLogistics & Materiais Lda.',
    fiscalName: 'AngoLogistics & Materiais Lda.',
    nif: '540334455',
    contactName: 'Sofia Martinez',
    phone: '+244 911 223 344',
    email: 'contacto@angologistics.ao',
    bankAccount: 'AO06 0055 1200 4321 0987 6543 2',
    historyNotes: 'Fornecedor de cabos de fibra óptica e materiais de montagem. Preços competitivos mas prazos de entrega de Luanda para Benguela podem oscilar.',
    productsSupplied: ['prod-2', 'prod-3'],
    leadTimeDays: 8,
    rating: 4
  },
  {
    id: 'sup-3',
    companyName: 'Kwanza Embalagens & Fluidos Lda.',
    fiscalName: 'Kwanza Embalagens Lda.',
    nif: '540445566',
    contactName: 'Ricardo Pereira',
    phone: '+244 252 444 333',
    email: 'encomendas@kwanzaembalagens.ao',
    bankAccount: 'AO06 0010 0000 9876 5432 1012 4',
    historyNotes: 'Fornecedor de consumíveis industriais e óleos lubrificantes em Benguela.',
    productsSupplied: ['prod-5'],
    leadTimeDays: 3,
    rating: 3
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    code: 'PRD-SENS-100',
    barcode: '5601234567890',
    qrCode: 'CONSP-PRD-SENS-100',
    sku: 'CONSP-SEN-001',
    name: 'Sensor Industrial Conspicina X-100',
    description: 'Sensor laser de proximidade de alta precisão com suporte a protocolo IO-Link para integração de automação fabril.',
    category: 'Automação',
    subcategory: 'Sensores',
    brand: 'Siemens',
    model: 'X-100 IO-Link',
    unit: 'UN',
    weight: 0.35,
    dimensions: '12x5x5 cm',
    images: ['https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
    supplierId: 'sup-1',
    alternativeSupplierId: 'sup-2',
    costPrice: 45.00,
    avgPrice: 46.50,
    sellPrice: 95.00,
    margin: 52.6,
    vat: 23,
    minStock: 20,
    maxStock: 150,
    serialNumber: 'SN-SENS-992182',
    manufactureDate: '2026-01-10',
    expiryDate: undefined,
    status: 'Active',
    storeStocks: {
      'st-lisbon': 84,
      'st-porto': 32,
      'st-braga': 45
    },
    storeLocations: {
      'st-lisbon': 'Corredor A - Prateleira 02 - Nível 03 - Posição 01',
      'st-porto': 'Corredor A - Prateleira 01 - Nível 02 - Posição 04',
      'st-braga': 'Corredor C - Prateleira 03 - Nível 01 - Posição 02'
    }
  },
  {
    id: 'prod-2',
    code: 'PRD-FIBR-010',
    barcode: '5602345678901',
    qrCode: 'CONSP-PRD-FIBR-010',
    sku: 'CONSP-FIB-010',
    name: 'Cabo de Fibra Óptica Multi-Mode OM4 10m',
    description: 'Cabo patch cord de fibra óptica multimodo duplex OM4, conectores LC-LC, de baixa perda, ideal para infraestruturas de servidores.',
    category: 'Redes',
    subcategory: 'Cabos',
    brand: 'Nexans',
    model: 'OM4 Duplex LC-LC',
    unit: 'UN',
    weight: 0.12,
    dimensions: '20x20x3 cm',
    images: ['https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
    supplierId: 'sup-2',
    costPrice: 12.50,
    avgPrice: 12.50,
    sellPrice: 29.90,
    margin: 58.19,
    vat: 23,
    minStock: 50,
    maxStock: 300,
    batchNumber: 'LOT-FIB-2026A',
    manufactureDate: '2026-02-15',
    expiryDate: undefined,
    status: 'Active',
    storeStocks: {
      'st-lisbon': 195,
      'st-porto': 8, // Very low!
      'st-braga': 140
    },
    storeLocations: {
      'st-lisbon': 'Corredor B - Prateleira 05 - Nível 01 - Posição 08',
      'st-porto': 'Corredor B - Prateleira 03 - Nível 02 - Posição 01',
      'st-braga': 'Corredor A - Prateleira 04 - Nível 03 - Posição 10'
    }
  },
  {
    id: 'prod-3',
    code: 'PRD-ACPH-002',
    barcode: '5603456789012',
    qrCode: 'CONSP-PRD-ACPH-002',
    sku: 'CONSP-HYD-002',
    name: 'Acoplador Hidráulico Série H 3/4"',
    description: 'Engate rápido hidráulico de face plana em aço carbono de alta resistência. Pressão máxima de trabalho: 350 bar.',
    category: 'Mecânica',
    subcategory: 'Hidráulica',
    brand: 'Parker',
    model: 'H-Series 3/4 FF',
    unit: 'UN',
    weight: 0.85,
    dimensions: '15x8x8 cm',
    images: ['https://images.unsplash.com/photo-1537462715879-360eeb61a0bc?w=200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
    supplierId: 'sup-2',
    alternativeSupplierId: 'sup-3',
    costPrice: 28.00,
    avgPrice: 28.00,
    sellPrice: 59.90,
    margin: 53.25,
    vat: 23,
    minStock: 30,
    maxStock: 150,
    batchNumber: 'LOT-HYD-998',
    manufactureDate: '2025-11-20',
    expiryDate: undefined,
    status: 'Active',
    storeStocks: {
      'st-lisbon': 12, // Below minimum threshold (30)
      'st-porto': 42,
      'st-braga': 18 // Below minimum threshold (30)
    },
    storeLocations: {
      'st-lisbon': 'Corredor C - Prateleira 01 - Nível 02 - Posição 03',
      'st-porto': 'Corredor C - Prateleira 02 - Nível 01 - Posição 02',
      'st-braga': 'Corredor D - Prateleira 01 - Nível 04 - Posição 05'
    }
  },
  {
    id: 'prod-4',
    code: 'PRD-ZEBR-T1K',
    barcode: '5604567890123',
    qrCode: 'CONSP-PRD-ZEBR-T1K',
    sku: 'CONSP-ZEB-T1000',
    name: 'Terminal Móvel Zebra T-1000',
    description: 'Coletor de dados robusto de classe empresarial com Android 13, leitor de imagem 1D/2D de longo alcance, Wi-Fi 6 e bateria de longa duração.',
    category: 'Hardware',
    subcategory: 'Coletores',
    brand: 'Zebra',
    model: 'T-1000 Premium',
    unit: 'UN',
    weight: 0.49,
    dimensions: '18x8x4 cm',
    images: ['https://images.unsplash.com/photo-1588508065123-287b28e013da?w=200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
    supplierId: 'sup-1',
    costPrice: 380.00,
    avgPrice: 380.00,
    sellPrice: 799.00,
    margin: 52.44,
    vat: 23,
    minStock: 10,
    maxStock: 50,
    serialNumber: 'SN-ZEB-44912093',
    manufactureDate: '2026-03-01',
    expiryDate: undefined,
    status: 'Active',
    storeStocks: {
      'st-lisbon': 24,
      'st-porto': 1, // Critic stockout risk!
      'st-braga': 12
    },
    storeLocations: {
      'st-lisbon': 'Corredor D - Prateleira 03 - Nível 04 - Posição 01',
      'st-porto': 'Corredor A - Prateleira 05 - Nível 03 - Posição 05',
      'st-braga': 'Corredor E - Prateleira 02 - Nível 02 - Posição 04'
    }
  },
  {
    id: 'prod-5',
    code: 'PRD-SHL-OIL5',
    barcode: '5605678901234',
    qrCode: 'CONSP-PRD-SHL-OIL5',
    sku: 'CONSP-SHL-OIL-5L',
    name: 'Óleo Lubrificante Sintético Shell 5L',
    description: 'Óleo de motor 100% sintético de altíssimo rendimento para transmissões e engrenagens industriais operando sob regimes térmicos elevados.',
    category: 'Manutenção',
    subcategory: 'Fluidos',
    brand: 'Shell',
    model: 'Gadus S3 V220C',
    unit: 'L',
    weight: 4.60,
    dimensions: '30x15x12 cm',
    images: ['https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
    supplierId: 'sup-3',
    costPrice: 32.00,
    avgPrice: 32.00,
    sellPrice: 65.00,
    margin: 50.76,
    vat: 23,
    minStock: 40,
    maxStock: 200,
    batchNumber: 'LOT-SHL-2026B',
    manufactureDate: '2026-01-05',
    expiryDate: '2026-08-05', // Expiring in ~1 month (Relative to 2026-07-02)
    status: 'Active',
    storeStocks: {
      'st-lisbon': 120,
      'st-porto': 55,
      'st-braga': 80
    },
    storeLocations: {
      'st-lisbon': 'Corredor B - Prateleira 01 - Nível 02 - Posição 03',
      'st-porto': 'Corredor B - Prateleira 04 - Nível 01 - Posição 03',
      'st-braga': 'Corredor B - Prateleira 02 - Nível 04 - Posição 08'
    }
  }
];

export const INITIAL_PURCHASE_REQUESTS: PurchaseRequest[] = [
  {
    id: 'pc-1',
    code: 'PC-2026-0001',
    companyId: 'co-1',
    supplierId: 'sup-1',
    items: [
      {
        productId: 'prod-1',
        productName: 'Sensor Industrial Conspicina X-100',
        sku: 'CONSP-SEN-001',
        quantity: 50,
        quantityReceived: 50,
        price: 45.00,
        vat: 23,
        discount: 0,
        total: 2250.00
      },
      {
        productId: 'prod-4',
        productName: 'Terminal Móvel Zebra T-1000',
        sku: 'CONSP-ZEB-T1000',
        quantity: 10,
        quantityReceived: 10,
        price: 380.00,
        vat: 23,
        discount: 5, // 5% discount
        total: 3610.00
      }
    ],
    taxes: 1347.80, // 23% VAT on total (2250 + 3610) * 0.23 = 1347.80
    discounts: 190.00,
    shippingCost: 85.00,
    total: 7102.80, // Subtotal 5860 - 190 discount + 85 shipping + 1347.80 taxes = 7102.80
    date: '2026-06-15T10:30:00Z',
    approvalDate: '2026-06-15T14:45:00Z',
    status: 'Received',
    requestedBy: 'Manuel Comprador',
    approvedBy: 'Carlos Diretor'
  },
  {
    id: 'pc-2',
    code: 'PC-2026-0002',
    companyId: 'co-1',
    supplierId: 'sup-2',
    items: [
      {
        productId: 'prod-2',
        productName: 'Cabo de Fibra Óptica Multi-Mode OM4 10m',
        sku: 'CONSP-FIB-010',
        quantity: 100,
        quantityReceived: 0,
        price: 12.50,
        vat: 23,
        discount: 0,
        total: 1250.00
      },
      {
        productId: 'prod-3',
        productName: 'Acoplador Hidráulico Série H 3/4"',
        sku: 'CONSP-HYD-002',
        quantity: 30,
        quantityReceived: 0,
        price: 28.00,
        vat: 23,
        discount: 0,
        total: 840.00
      }
    ],
    taxes: 480.70, // (1250 + 840) * 0.23
    discounts: 0,
    shippingCost: 45.00,
    total: 2615.70, // 1250 + 840 + 45 + 480.70
    date: '2026-06-29T09:15:00Z',
    status: 'PendingApproval',
    requestedBy: 'Manuel Comprador'
  }
];

export const INITIAL_TRANSFERS: StoreTransfer[] = [
  {
    id: 'tr-1',
    code: 'TR-2026-0001',
    requestDate: '2026-07-01T15:30:00Z',
    fromStoreId: 'st-lisbon',
    toStoreId: 'st-porto',
    items: [
      {
        productId: 'prod-2',
        productName: 'Cabo de Fibra Óptica Multi-Mode OM4 10m',
        sku: 'CONSP-FIB-010',
        quantityRequested: 40,
        quantityDispatched: 0,
        quantityReceived: 0
      },
      {
        productId: 'prod-4',
        productName: 'Terminal Móvel Zebra T-1000',
        sku: 'CONSP-ZEB-T1000',
        quantityRequested: 5,
        quantityDispatched: 0,
        quantityReceived: 0
      }
    ],
    status: 'Requested',
    requestedBy: 'Mariana Costa'
  },
  {
    id: 'tr-2',
    code: 'TR-2026-0002',
    requestDate: '2026-06-20T09:00:00Z',
    approvalDate: '2026-06-20T10:15:00Z',
    dispatchDate: '2026-06-21T08:30:00Z',
    receiveDate: '2026-06-21T16:45:00Z',
    fromStoreId: 'st-lisbon',
    toStoreId: 'st-braga',
    items: [
      {
        productId: 'prod-1',
        productName: 'Sensor Industrial Conspicina X-100',
        sku: 'CONSP-SEN-001',
        quantityRequested: 15,
        quantityDispatched: 15,
        quantityReceived: 15,
        batchNumber: undefined,
        serialNumber: 'SN-SENS-2019A'
      }
    ],
    status: 'Received',
    requestedBy: 'João Neto',
    approvedBy: 'Carlos Silva',
    trackingCode: 'EXP-CONSP-002931'
  }
];

export const INITIAL_DOCUMENT_NOTES: DocumentNote[] = [
  {
    id: 'ne-1',
    type: 'Entrada',
    code: 'NE-2026-000001',
    date: '2026-06-20',
    receivedDate: '2026-06-20',
    companyId: 'co-1',
    storeId: 'st-lisbon',
    warehouseId: 'wh-lisbon',
    entityId: 'sup-1',
    entityName: 'Global Tech Distributors S.A.',
    responsible: 'Carlos Silva',
    status: 'Completed',
    movementReason: 'Compra',
    invoiceRef: 'FT-2026-9921',
    shippingDocRef: 'GR-2026-44910',
    observations: 'Conferência efetuada 100% conforme. Todos os coletores Zebra e sensores laser sem anomalias.',
    items: [
      {
        id: 'nei-1',
        productId: 'prod-1',
        name: 'Sensor Industrial Conspicina X-100',
        sku: 'CONSP-SEN-001',
        unit: 'UN',
        quantity: 50,
        quantityExecuted: 50,
        price: 45.00,
        discount: 0,
        vat: 23,
        total: 2250.00,
        location: 'Corredor A - Prateleira 02 - Nível 03 - Posição 01',
        manufactureDate: '2026-01-10'
      },
      {
        id: 'nei-2',
        productId: 'prod-4',
        name: 'Terminal Móvel Zebra T-1000',
        sku: 'CONSP-ZEB-T1000',
        unit: 'UN',
        quantity: 10,
        quantityExecuted: 10,
        price: 380.00,
        discount: 5,
        vat: 23,
        total: 3610.00,
        location: 'Corredor D - Prateleira 03 - Nível 04 - Posição 01',
        serialNumber: 'SN-ZEB-44912093',
        manufactureDate: '2026-03-01'
      }
    ],
    totalCost: 5860.00,
    totalVat: 1347.80,
    totalDiscount: 190.00,
    grandTotal: 7017.80,
    history: [
      {
        id: 'neh-1',
        date: '2026-06-19T10:00:00Z',
        user: 'Carlos Silva',
        action: 'Criado',
        description: 'Nota de Entrada criada em estado Rascunho.'
      },
      {
        id: 'neh-2',
        date: '2026-06-20T11:00:00Z',
        user: 'Carlos Silva',
        action: 'Aprovado',
        description: 'Documento aprovado e conferência autorizada.'
      },
      {
        id: 'neh-3',
        date: '2026-06-20T14:30:00Z',
        user: 'Carlos Silva',
        action: 'Concluído',
        description: 'Receção e entrada física em estoque executada. Lançamento fiscal finalizado.'
      }
    ]
  },
  {
    id: 'ne-2',
    type: 'Entrada',
    code: 'NE-2026-000002',
    date: '2026-07-01',
    companyId: 'co-1',
    storeId: 'st-porto',
    warehouseId: 'wh-porto',
    entityName: 'Ajuste de Inventário Rotativo',
    responsible: 'Mariana Costa',
    status: 'PendingApproval',
    movementReason: 'Ajuste',
    observations: 'Nota de entrada corretiva gerada após contagem cíclica de acopladores na prateleira.',
    items: [
      {
        id: 'nei-3',
        productId: 'prod-3',
        name: 'Acoplador Hidráulico Série H 3/4"',
        sku: 'CONSP-HYD-002',
        unit: 'UN',
        quantity: 12,
        quantityExecuted: 0,
        price: 28.00,
        discount: 0,
        vat: 23,
        total: 336.00,
        location: 'Corredor C - Prateleira 02 - Nível 01 - Posição 02',
        batchNumber: 'LOT-HYD-998'
      }
    ],
    totalCost: 336.00,
    totalVat: 77.28,
    totalDiscount: 0,
    grandTotal: 413.28,
    history: [
      {
        id: 'neh-4',
        date: '2026-07-01T17:15:00Z',
        user: 'Mariana Costa',
        action: 'Submetido',
        description: 'Nota corretiva submetida para aprovação do Diretor de Logística.'
      }
    ]
  },
  {
    id: 'ns-1',
    type: 'Saída',
    code: 'NS-2026-000001',
    date: '2026-06-28',
    companyId: 'co-1',
    storeId: 'st-lisbon',
    warehouseId: 'wh-lisbon',
    entityName: 'Renault Autoeuropa S.A. (Venda)',
    responsible: 'Carlos Silva',
    status: 'Completed',
    movementReason: 'Venda',
    invoiceRef: 'FT-VEN-2026-102',
    shippingDocRef: 'GT-VEN-102',
    observations: 'Despachado via transportadora DHL Express. Guia de transporte validada pela AT.',
    items: [
      {
        id: 'nsi-1',
        productId: 'prod-1',
        name: 'Sensor Industrial Conspicina X-100',
        sku: 'CONSP-SEN-001',
        unit: 'UN',
        quantity: 10,
        quantityExecuted: 10,
        price: 95.00, // Sell price
        discount: 0,
        vat: 23,
        total: 950.00,
        location: 'Corredor A - Prateleira 02 - Nível 03 - Posição 01'
      }
    ],
    totalCost: 950.00,
    totalVat: 218.50,
    totalDiscount: 0,
    grandTotal: 1168.50,
    history: [
      {
        id: 'nsh-1',
        date: '2026-06-27T16:00:00Z',
        user: 'Carlos Silva',
        action: 'Criado',
        description: 'Documento de saída rascunho com base em encomenda de venda.'
      },
      {
        id: 'nsh-2',
        date: '2026-06-28T09:00:00Z',
        user: 'Carlos Silva',
        action: 'Aprovado',
        description: 'Aprovado e impresso ordem de recolha (picking list).'
      },
      {
        id: 'nsh-3',
        date: '2026-06-28T14:15:00Z',
        user: 'Carlos Silva',
        action: 'Concluído',
        description: 'Mercadoria expedida e baixada fisicamente do armazém.'
      }
    ]
  },
  {
    id: 'ns-2',
    type: 'Saída',
    code: 'NS-2026-000002',
    date: '2026-07-02',
    companyId: 'co-1',
    storeId: 'st-lisbon',
    warehouseId: 'wh-lisbon',
    entityName: 'Departamento de Manutenção Lisboa',
    responsible: 'Carlos Silva',
    status: 'Draft',
    movementReason: 'Consumo interno',
    observations: 'Material de teste e reposição interna para bancada técnica.',
    items: [
      {
        id: 'nsi-2',
        productId: 'prod-5',
        name: 'Óleo Lubrificante Sintético Shell 5L',
        sku: 'CONSP-SHL-OIL-5L',
        unit: 'L',
        quantity: 2,
        quantityExecuted: 0,
        price: 32.00, // Cost price (internal consumption)
        discount: 0,
        vat: 23,
        total: 64.00,
        location: 'Corredor B - Prateleira 01 - Nível 02 - Posição 03'
      }
    ],
    totalCost: 64.00,
    totalVat: 14.72,
    totalDiscount: 0,
    grandTotal: 78.72,
    history: [
      {
        id: 'nsh-4',
        date: '2026-07-02T08:00:00Z',
        user: 'Carlos Silva',
        action: 'Criado',
        description: 'Nota de Saída por Consumo Interno rascunhada.'
      }
    ]
  }
];

export const INITIAL_ALERTS: AIAlert[] = [
  {
    id: 'al-1',
    type: 'Expiry',
    title: 'Produtos Próximos do Vencimento',
    message: 'Óleo Lubrificante Sintético Shell 5L (Lote: LOT-SHL-2026B) vence em 2026-08-05 (~33 dias). Recomenda-se escoamento prioritário ou transferência para lojas de alta rotação.',
    severity: 'Medium',
    date: '2026-07-02T07:30:00Z',
    productId: 'prod-5',
    status: 'Active'
  },
  {
    id: 'al-2',
    type: 'Stockout',
    title: 'Risco Elevado de Ruptura (Stockout)',
    message: 'Zebra T-1000 na loja Porto Branch possui apenas 1 unidade. Com o ritmo atual de requisições, o estoque esgotará em 48 horas. A transferência a partir de Lisboa (84 em estoque) é sugerida imediatamente.',
    severity: 'High',
    date: '2026-07-02T06:15:00Z',
    productId: 'prod-4',
    status: 'Active'
  },
  {
    id: 'al-3',
    type: 'LowRotation',
    title: 'Produto Sem Movimentação (Obsoleto)',
    message: 'Sensor Siemens X-100 na loja Braga não regista movimentações há mais de 45 dias. Estoque parado avaliado em 4.275,00 AOA.',
    severity: 'Low',
    date: '2026-06-30T09:00:00Z',
    productId: 'prod-1',
    status: 'Active'
  },
  {
    id: 'al-4',
    type: 'AutoPurchase',
    title: 'Sugestão Inteligente de Compra',
    message: 'Acoplador Hidráulico Série H em Lisboa está abaixo do estoque mínimo (12 / 30). Sugere-se emissão automática de pedido de compra de 80 unidades junto ao fornecedor Iberia Logistics.',
    severity: 'Medium',
    date: '2026-07-02T05:00:00Z',
    productId: 'prod-3',
    suggestedQty: 80,
    status: 'Active'
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'not-1',
    type: 'Approval',
    title: 'Aprovação Pendente de Nota de Entrada',
    message: 'Nota de Entrada NE-2026-000002 aguarda aprovação de supervisor.',
    date: '2026-07-01T17:15:00Z',
    read: false
  },
  {
    id: 'not-2',
    type: 'Transfer',
    title: 'Solicitação de Transferência Recebida',
    message: 'A loja Porto Branch solicitou a transferência TR-2026-0001 de Fibra Óptica e coletores Zebra.',
    date: '2026-07-01T15:30:00Z',
    read: false
  },
  {
    id: 'not-3',
    type: 'Stock',
    title: 'Alerta de Estoque Mínimo',
    message: 'O produto Acoplador Hidráulico Série H 3/4" atingiu estoque mínimo na loja Lisboa.',
    date: '2026-07-02T04:00:00Z',
    read: true
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    userId: 'u-admin',
    userName: 'Carlos Silva (Admin)',
    role: 'Admin',
    date: '2026-07-02T08:00:00Z',
    action: 'Criação de Documento',
    description: 'Criou rascunho de Nota de Saída NS-2026-000002 por consumo interno.',
    before: undefined,
    after: 'Rascunho de NS-2026-000002 com 2 L de Óleo Shell.',
    device: 'Desktop Chrome / Windows 11',
    ipAddress: '194.210.33.82'
  },
  {
    id: 'log-2',
    userId: 'u-porto',
    userName: 'Mariana Costa',
    role: 'Manager',
    date: '2026-07-01T17:15:00Z',
    action: 'Criação de Documento',
    description: 'Criou e submeteu Nota de Entrada NE-2026-000002 corretiva por contagem cíclica.',
    before: undefined,
    after: 'Pendente de aprovação: NE-2026-000002.',
    device: 'Tablet Safari / iPadOS 17',
    ipAddress: '185.82.119.45'
  },
  {
    id: 'log-3',
    userId: 'u-admin',
    userName: 'Carlos Silva (Admin)',
    role: 'Admin',
    date: '2026-06-28T14:15:00Z',
    action: 'Expedição de Documento',
    description: 'Alterou estado da Nota de Saída NS-2026-000001 para Concluído.',
    before: 'Status: Approved',
    after: 'Status: Completed (Estoque baixado)',
    device: 'Desktop Chrome / Windows 11',
    ipAddress: '194.210.33.82'
  }
];

export const ROLE_PERMISSIONS: RolePermission[] = [
  {
    role: 'Admin',
    modules: {
      'Dashboard': 'All',
      'Products': 'All',
      'Documents': 'All',
      'Purchases': 'All',
      'Transfers': 'All',
      'Inventory': 'All',
      'AI': 'All',
      'Settings': 'All'
    }
  },
  {
    role: 'Director',
    modules: {
      'Dashboard': 'All',
      'Products': 'All',
      'Documents': 'All',
      'Purchases': 'All',
      'Transfers': 'All',
      'Inventory': 'All',
      'AI': 'All',
      'Settings': 'Read'
    }
  },
  {
    role: 'Manager',
    modules: {
      'Dashboard': 'Read',
      'Products': 'All',
      'Documents': 'Approve',
      'Purchases': 'Write',
      'Transfers': 'All',
      'Inventory': 'All',
      'AI': 'Read',
      'Settings': 'None'
    }
  },
  {
    role: 'Supervisor',
    modules: {
      'Dashboard': 'Read',
      'Products': 'Read',
      'Documents': 'Approve',
      'Purchases': 'None',
      'Transfers': 'Approve',
      'Inventory': 'All',
      'AI': 'Read',
      'Settings': 'None'
    }
  },
  {
    role: 'Operator',
    modules: {
      'Dashboard': 'None',
      'Products': 'Read',
      'Documents': 'Write',
      'Purchases': 'None',
      'Transfers': 'Write',
      'Inventory': 'All',
      'AI': 'None',
      'Settings': 'None'
    }
  },
  {
    role: 'Buyer',
    modules: {
      'Dashboard': 'Read',
      'Products': 'Read',
      'Documents': 'Read',
      'Purchases': 'All',
      'Transfers': 'None',
      'Inventory': 'None',
      'AI': 'Read',
      'Settings': 'None'
    }
  },
  {
    role: 'Finance',
    modules: {
      'Dashboard': 'All',
      'Products': 'Read',
      'Documents': 'Read',
      'Purchases': 'Approve',
      'Transfers': 'None',
      'Inventory': 'None',
      'AI': 'Read',
      'Settings': 'None'
    }
  },
  {
    role: 'View',
    modules: {
      'Dashboard': 'Read',
      'Products': 'Read',
      'Documents': 'Read',
      'Purchases': 'Read',
      'Transfers': 'Read',
      'Inventory': 'Read',
      'AI': 'None',
      'Settings': 'None'
    }
  }
];
