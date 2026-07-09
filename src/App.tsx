/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  LayoutDashboard, 
  FileText, 
  Tag, 
  RefreshCw, 
  ShoppingBag, 
  Cpu, 
  BarChart, 
  User, 
  Moon, 
  Sun, 
  Bell, 
  ShieldAlert, 
  Menu, 
  X,
  MapPin,
  Sparkles,
  Map,
  ClipboardCheck,
  TrendingUp,
  LogOut
} from 'lucide-react';

import { 
  INITIAL_COMPANIES, 
  INITIAL_STORES, 
  INITIAL_WAREHOUSES, 
  INITIAL_SUPPLIERS, 
  INITIAL_PRODUCTS, 
  INITIAL_PURCHASE_REQUESTS, 
  INITIAL_TRANSFERS, 
  INITIAL_DOCUMENT_NOTES, 
  INITIAL_ALERTS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_AUDIT_LOGS,
  ROLE_PERMISSIONS
} from './data';

import { 
  Product, 
  DocumentNote, 
  StoreTransfer, 
  PurchaseRequest, 
  AIAlert, 
  Notification, 
  AuditLog, 
  UserRole,
  StockMovement,
  Company,
  Store,
  Warehouse,
  Supplier
} from './types';

// Component imports
import DashboardView from './components/DashboardView';
import DocumentNotesView from './components/DocumentNotesView';
import ProductsView from './components/ProductsView';
import TransfersView from './components/TransfersView';
import PurchasesView from './components/PurchasesView';
import StructureView from './components/StructureView';
import AIPanelView from './components/AIPanelView';
import ReportsView from './components/ReportsView';
import Logo from './components/Logo';
import WarehouseMapView from './components/WarehouseMapView';
import CycleCountView from './components/CycleCountView';
import ForecastStockoutView from './components/ForecastStockoutView';
import AuthScreen from './components/AuthScreen';

export default function App() {
  // Global States
  const [activeView, setActiveView] = useState<string>('Dashboard');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState<boolean>(false);

  // Core Data States
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [notes, setNotes] = useState<DocumentNote[]>(INITIAL_DOCUMENT_NOTES);
  const [transfers, setTransfers] = useState<StoreTransfer[]>(INITIAL_TRANSFERS);
  const [purchases, setPurchases] = useState<PurchaseRequest[]>(INITIAL_PURCHASE_REQUESTS);
  const [alerts, setAlerts] = useState<AIAlert[]>(INITIAL_ALERTS);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);

  // Structural & Enterprise States
  const [companies, setCompanies] = useState<Company[]>(INITIAL_COMPANIES);
  const [stores, setStores] = useState<Store[]>(INITIAL_STORES);
  const [warehouses, setWarehouses] = useState<Warehouse[]>(INITIAL_WAREHOUSES);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);

  // Manual Registrations Callbacks
  const handleAddCompany = (newCompany: Company) => {
    setCompanies(prev => [...prev, newCompany]);
    
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: 'admin',
      userName: currentUserName,
      role: currentUserRole,
      date: new Date().toISOString(),
      action: 'ADD_COMPANY',
      description: `Empresa "${newCompany.name}" (NIF: ${newCompany.nif}) registada manualmente com sucesso.`,
      device: 'Desktop - Chrome',
      ipAddress: '192.168.1.100'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    const newNotification: Notification = {
      id: `not-${Date.now()}`,
      type: 'System',
      title: 'Empresa Registada',
      message: `A empresa "${newCompany.name}" foi adicionada à estrutura organizacional corporativa.`,
      date: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const handleAddStore = (newStore: Store, newWarehouse?: Warehouse) => {
    setStores(prev => [...prev, newStore]);
    if (newWarehouse) {
      setWarehouses(prev => [...prev, newWarehouse]);
    }
    
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: 'admin',
      userName: currentUserName,
      role: currentUserRole,
      date: new Date().toISOString(),
      action: 'ADD_STORE',
      description: `Filial/Loja "${newStore.name}" (${newStore.code}) registada manualmente com sucesso.`,
      device: 'Desktop - Chrome',
      ipAddress: '192.168.1.100'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    const newNotification: Notification = {
      id: `not-${Date.now()}`,
      type: 'System',
      title: 'Nova Loja Registada',
      message: `A loja "${newStore.name}" (${newStore.code}) foi adicionada à estrutura operacional.`,
      date: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const handleAddSupplier = (newSupplier: Supplier) => {
    setSuppliers(prev => [...prev, newSupplier]);

    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: 'admin',
      userName: currentUserName,
      role: currentUserRole,
      date: new Date().toISOString(),
      action: 'ADD_SUPPLIER',
      description: `Fornecedor "${newSupplier.companyName}" (NIF: ${newSupplier.nif}) homologado manualmente no sistema.`,
      device: 'Desktop - Chrome',
      ipAddress: '192.168.1.100'
    };
    setAuditLogs(prev => [newLog, ...prev]);

    const newNotification: Notification = {
      id: `not-${Date.now()}`,
      type: 'Purchase',
      title: 'Novo Fornecedor Homologado',
      message: `O fornecedor "${newSupplier.companyName}" foi registado com sucesso.`,
      date: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  // User Authentication & Session States
  const [currentUser, setCurrentUser] = useState<{ id: string; fullName: string; role: UserRole } | null>(() => {
    const saved = localStorage.getItem('conspicina_current_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return null; }
    }
    return null;
  });

  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem('conspicina_current_user');
    if (saved) {
      try { return JSON.parse(saved).role as UserRole; } catch (e) { return 'Admin'; }
    }
    return 'Admin';
  });

  const [currentUserName, setCurrentUserName] = useState<string>(() => {
    const saved = localStorage.getItem('conspicina_current_user');
    if (saved) {
      try { return JSON.parse(saved).fullName; } catch (e) { return 'Carlos Silva (Admin)'; }
    }
    return 'Carlos Silva (Admin)';
  });

  const handleLoginSuccess = (user: { id: string; fullName: string; role: UserRole }) => {
    localStorage.setItem('conspicina_current_user', JSON.stringify(user));
    setCurrentUser(user);
    setCurrentUserRole(user.role);
    setCurrentUserName(user.fullName);
  };

  const handleLogout = () => {
    localStorage.removeItem('conspicina_current_user');
    setCurrentUser(null);
    setCurrentUserRole('Admin');
    setCurrentUserName('Carlos Silva (Admin)');
    setActiveView('Dashboard');
  };

  // Auto-derived stock movements list for the reports tab
  const [movements, setMovements] = useState<StockMovement[]>([
    {
      id: 'mov-1',
      date: '2026-06-28T14:15:00Z',
      type: 'Outflow',
      reason: 'Sale',
      productId: 'prod-1',
      productName: 'Sensor Industrial Conspicina X-100',
      sku: 'CONSP-SEN-001',
      quantity: 10,
      fromStoreId: 'st-lisbon',
      locationDetails: 'Corredor A - Prateleira 02 - Nível 03 - Posição 01',
      user: 'Carlos Silva',
      previousStock: 94,
      currentStock: 84
    },
    {
      id: 'mov-2',
      date: '2026-06-20T14:30:00Z',
      type: 'Inflow',
      reason: 'Purchase',
      productId: 'prod-1',
      productName: 'Sensor Industrial Conspicina X-100',
      sku: 'CONSP-SEN-001',
      quantity: 50,
      toStoreId: 'st-lisbon',
      locationDetails: 'Corredor A - Prateleira 02 - Nível 03 - Posição 01',
      user: 'Carlos Silva',
      previousStock: 34,
      currentStock: 84
    }
  ]);

  // Adjust name automatically based on role selection
  useEffect(() => {
    if (currentUser) {
      if (currentUserRole === currentUser.role) {
        setCurrentUserName(currentUser.fullName);
      } else {
        setCurrentUserName(`${currentUser.fullName} (${currentUserRole})`);
      }
    } else {
      switch (currentUserRole) {
        case 'Admin': setCurrentUserName('Carlos Silva (Admin)'); break;
        case 'Director': setCurrentUserName('Carlos Diretor'); break;
        case 'Manager': setCurrentUserName('Mariana Costa (Gerente Porto)'); break;
        case 'Supervisor': setCurrentUserName('Antero Supervisor'); break;
        case 'Operator': setCurrentUserName('Miguel Operador'); break;
        case 'Buyer': setCurrentUserName('Manuel Comprador'); break;
        case 'Finance': setCurrentUserName('Dora Financeira'); break;
        case 'View': setCurrentUserName('Consultor Externo'); break;
      }
    }
  }, [currentUserRole, currentUser]);

  // Handle Note Status Changes & Physical Inventory adjustments
  const handleUpdateNoteStatus = (
    noteId: string, 
    newStatus: DocumentNote['status'],
    execQtys?: { [productId: string]: number }
  ) => {
    setNotes(prevNotes => prevNotes.map(note => {
      if (note.id !== noteId) return note;

      const previousStatus = note.status;
      let updatedItems = [...note.items];

      // If transition to completed/executed, adjust stocks
      if (newStatus === 'Completed' && execQtys) {
        // Adjust the master products stock level
        setProducts(prevProducts => prevProducts.map(p => {
          const executedQty = execQtys[p.id] ?? 0;
          if (executedQty === 0) return p;

          const currentStoreStock = p.storeStocks[note.storeId] ?? 0;
          let newStoreStock = currentStoreStock;

          if (note.type === 'Entrada') {
            newStoreStock += executedQty;
          } else {
            newStoreStock = Math.max(0, currentStoreStock - executedQty);
          }

          // Register in-memory Stock Movement ledger
          const newMov: StockMovement = {
            id: `mov-${Date.now()}-${p.id}`,
            date: new Date().toISOString(),
            type: note.type === 'Entrada' ? 'Inflow' : 'Outflow',
            reason: note.movementReason as any,
            productId: p.id,
            productName: p.name,
            sku: p.sku,
            quantity: executedQty,
            fromStoreId: note.type === 'Saída' ? note.storeId : undefined,
            toStoreId: note.type === 'Entrada' ? note.storeId : undefined,
            locationDetails: p.storeLocations[note.storeId] || 'Geral',
            user: currentUserName,
            previousStock: currentStoreStock,
            currentStock: newStoreStock
          };
          setMovements(prevMovs => [newMov, ...prevMovs]);

          return {
            ...p,
            storeStocks: {
              ...p.storeStocks,
              [note.storeId]: newStoreStock
            }
          };
        }));

        // Update items executed quantities inside note
        updatedItems = note.items.map(item => ({
          ...item,
          quantityExecuted: execQtys[item.productId] ?? item.quantity
        }));
      }

      const updatedHistory = [
        ...note.history,
        {
          id: `h-${Date.now()}`,
          date: new Date().toISOString(),
          user: currentUserName,
          action: newStatus,
          description: `Documento alterado de ${previousStatus} para ${newStatus}.`
        }
      ];

      // Create Audit Log entry
      const auditMsg = `Alterou status da Nota ${note.code} para ${newStatus}.`;
      const newAudit: AuditLog = {
        id: `log-${Date.now()}`,
        userId: `u-${currentUserRole.toLowerCase()}`,
        userName: currentUserName,
        role: currentUserRole,
        date: new Date().toISOString(),
        action: 'Atualização Documento',
        description: auditMsg,
        before: `Status: ${previousStatus}`,
        after: `Status: ${newStatus}`,
        device: 'Web Client / AI Studio',
        ipAddress: '194.210.45.101'
      };
      setAuditLogs(prevLogs => [newAudit, ...prevLogs]);

      // Trigger automatic warning notifications
      if (newStatus === 'Completed') {
        const newNot: Notification = {
          id: `not-${Date.now()}`,
          type: 'Stock',
          title: `Lançamento Concluído: ${note.code}`,
          message: `Nota de ${note.type} executada. Estoques físicos sincronizados em tempo real.`,
          date: new Date().toISOString(),
          read: false
        };
        setNotifications(prevNots => [newNot, ...prevNots]);
      }

      return {
        ...note,
        status: newStatus,
        items: updatedItems,
        history: updatedHistory
      };
    }));
  };

  // Handle Store Transfers status transitions with dual-store stock rebalancing
  const handleUpdateTransferStatus = (
    transferId: string, 
    newStatus: StoreTransfer['status'],
    dispatchQtys?: { [productId: string]: number },
    receiveQtys?: { [productId: string]: number }
  ) => {
    setTransfers(prevTransfers => prevTransfers.map(tr => {
      if (tr.id !== transferId) return tr;

      const previousStatus = tr.status;
      let updatedItems = [...tr.items];

      // If transition to Dispatched, subtract stock from origin store
      if (newStatus === 'Dispatched' && dispatchQtys) {
        setProducts(prevProducts => prevProducts.map(p => {
          const dispQty = dispatchQtys[p.id] ?? 0;
          if (dispQty === 0) return p;

          const currentOriginStock = p.storeStocks[tr.fromStoreId] ?? 0;
          const newOriginStock = Math.max(0, currentOriginStock - dispQty);

          return {
            ...p,
            storeStocks: {
              ...p.storeStocks,
              [tr.fromStoreId]: newOriginStock
            }
          };
        }));

        updatedItems = tr.items.map(item => ({
          ...item,
          quantityDispatched: dispatchQtys[item.productId] ?? item.quantityRequested
        }));
      }

      // If transition to Received, add stock to destination store
      if (newStatus === 'Received' && receiveQtys) {
        setProducts(prevProducts => prevProducts.map(p => {
          const recQty = receiveQtys[p.id] ?? 0;
          if (recQty === 0) return p;

          const currentDestStock = p.storeStocks[tr.toStoreId] ?? 0;
          const newDestStock = currentDestStock + recQty;

          return {
            ...p,
            storeStocks: {
              ...p.storeStocks,
              [tr.toStoreId]: newDestStock
            }
          };
        }));

        updatedItems = tr.items.map(item => ({
          ...item,
          quantityReceived: receiveQtys[item.productId] ?? item.quantityDispatched
        }));
      }

      // Audit Log
      const newAudit: AuditLog = {
        id: `log-${Date.now()}`,
        userId: `u-${currentUserRole.toLowerCase()}`,
        userName: currentUserName,
        role: currentUserRole,
        date: new Date().toISOString(),
        action: 'Transferência Status',
        description: `Alterou status da transferência ${tr.code} para ${newStatus}.`,
        before: `Status: ${previousStatus}`,
        after: `Status: ${newStatus}`,
        device: 'Web Client',
        ipAddress: '194.210.45.101'
      };
      setAuditLogs(prevLogs => [newAudit, ...prevLogs]);

      return {
        ...tr,
        status: newStatus,
        items: updatedItems,
        approvedBy: newStatus === 'Approved' ? currentUserName : tr.approvedBy
      };
    }));
  };

  // Add newly created Note from UI Form
  const handleAddNote = (newNote: DocumentNote) => {
    setNotes(prevNotes => [newNote, ...prevNotes]);

    const newAudit: AuditLog = {
      id: `log-${Date.now()}`,
      userId: `u-${currentUserRole.toLowerCase()}`,
      userName: currentUserName,
      role: currentUserRole,
      date: new Date().toISOString(),
      action: 'Emissão Documento',
      description: `Emitiu Nota de ${newNote.type} ${newNote.code} em estado Rascunho.`,
      device: 'Web Client',
      ipAddress: '194.210.45.101'
    };
    setAuditLogs(prevLogs => [newAudit, ...prevLogs]);

    const newNot: Notification = {
      id: `not-${Date.now()}`,
      type: 'Approval',
      title: `Novo Documento Emitido: ${newNote.code}`,
      message: `A Nota de ${newNote.type} aguarda submissão e aprovação fiscal no armazém.`,
      date: new Date().toISOString(),
      read: false
    };
    setNotifications(prevNots => [newNot, ...prevNots]);
  };

  // Add product master catalog
  const handleAddProduct = (newProduct: Product) => {
    setProducts(prevProducts => [newProduct, ...prevProducts]);

    const newAudit: AuditLog = {
      id: `log-${Date.now()}`,
      userId: `u-${currentUserRole.toLowerCase()}`,
      userName: currentUserName,
      role: currentUserRole,
      date: new Date().toISOString(),
      action: 'Cadastro Produto',
      description: `Cadastrou o SKU ${newProduct.sku} (${newProduct.name}) no diretório mestre.`,
      device: 'Desktop Client',
      ipAddress: '194.210.45.101'
    };
    setAuditLogs(prevLogs => [newAudit, ...prevLogs]);
  };

  // Add transfer request
  const handleAddTransfer = (newTransfer: StoreTransfer) => {
    setTransfers(prevTransfers => [newTransfer, ...prevTransfers]);

    const newAudit: AuditLog = {
      id: `log-${Date.now()}`,
      userId: `u-${currentUserRole.toLowerCase()}`,
      userName: currentUserName,
      role: currentUserRole,
      date: new Date().toISOString(),
      action: 'Solicitação Transferência',
      description: `Criou solicitação de transferência ${newTransfer.code}.`,
      device: 'Tablet App',
      ipAddress: '194.210.45.101'
    };
    setAuditLogs(prevLogs => [newAudit, ...prevLogs]);
  };

  // Add Purchase request
  const handleAddPurchase = (newPurchase: PurchaseRequest) => {
    setPurchases(prevPurchases => [newPurchase, ...prevPurchases]);

    const newAudit: AuditLog = {
      id: `log-${Date.now()}`,
      userId: `u-${currentUserRole.toLowerCase()}`,
      userName: currentUserName,
      role: currentUserRole,
      date: new Date().toISOString(),
      action: 'Requisição Compra',
      description: `Submeteu pedido de compra ${newPurchase.code} para autorização comercial.`,
      device: 'Web Client',
      ipAddress: '194.210.45.101'
    };
    setAuditLogs(prevLogs => [newAudit, ...prevLogs]);
  };

  const handleUpdatePurchaseStatus = (purchaseId: string, status: PurchaseRequest['status']) => {
    setPurchases(prevPurchases => prevPurchases.map(p => {
      if (p.id !== purchaseId) return p;

      // If approved, trigger stock increase or simulate entry
      if (status === 'Approved') {
        // Automatically spawn a Nota de Entrada Completed for Luanda Hub to automate stock entry
        const uniqueCode = `NE-2026-${Math.floor(100000 + Math.random() * 900000)}`;
        const associatedNote: DocumentNote = {
          id: `doc-pur-${Date.now()}`,
          type: 'Entrada',
          code: uniqueCode,
          date: new Date().toISOString().split('T')[0],
          companyId: p.companyId,
          storeId: 'st-lisbon',
          warehouseId: 'wh-lisbon',
          entityName: INITIAL_SUPPLIERS.find(s => s.id === p.supplierId)?.companyName || 'Fornecedor',
          responsible: currentUserName,
          status: 'Completed',
          movementReason: 'Compra',
          observations: `Gerada automaticamente após aprovação do Pedido de Compra ${p.code}.`,
          items: p.items.map(item => ({
            id: `item-${Date.now()}-${item.productId}`,
            productId: item.productId,
            name: item.productName,
            sku: item.sku,
            unit: 'UN',
            quantity: item.quantity,
            quantityExecuted: item.quantity,
            price: item.price,
            discount: 0,
            vat: 14,
            total: item.total
          })),
          totalCost: p.total - p.taxes,
          totalVat: p.taxes,
          totalDiscount: 0,
          grandTotal: p.total,
          history: [
            {
              id: `h-pur-${Date.now()}`,
              date: new Date().toISOString(),
              user: currentUserName,
              action: 'Completed',
              description: `Nota de Entrada gerada e integrada a partir do Pedido de Compra ${p.code}.`
            }
          ]
        };

        // Trigger stock addition in products state
        setProducts(prevProducts => prevProducts.map(prod => {
          const item = p.items.find(i => i.productId === prod.id);
          if (!item) return prod;
          const currentStock = prod.storeStocks['st-lisbon'] ?? 0;
          return {
            ...prod,
            storeStocks: {
              ...prod.storeStocks,
              'st-lisbon': currentStock + item.quantity
            }
          };
        }));

        setNotes(prevNotes => [associatedNote, ...prevNotes]);
      }

      return { ...p, status };
    }));
  };

  const handleSolveAlert = (alertId: string) => {
    setAlerts(prevAlerts => prevAlerts.map(a => a.id === alertId ? { ...a, status: 'Resolved' } : a));
  };

  const handleTriggerAutoPurchase = (productId: string, qty: number, supplierId: string) => {
    const prod = products.find(p => p.id === productId)!;
    const subTotal = qty * prod.costPrice;
    const taxes = subTotal * 0.23;
    const uniqueCode = `PC-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newPurchase: PurchaseRequest = {
      id: `pc-ai-${Date.now()}`,
      code: uniqueCode,
      companyId: 'co-1',
      supplierId,
      items: [
        {
          productId,
          productName: prod.name,
          sku: prod.sku,
          quantity: qty,
          quantityReceived: 0,
          price: prod.costPrice,
          vat: 23,
          discount: 0,
          total: subTotal
        }
      ],
      taxes,
      discounts: 0,
      shippingCost: 35,
      total: subTotal + taxes + 35,
      date: new Date().toISOString(),
      status: 'Approved', // Auto approved due to AI suggestion trigger
      requestedBy: 'Conspicina Smart AI'
    };

    setPurchases(prevPurchases => [newPurchase, ...prevPurchases]);

    // Add associated Completed Entrada Note
    const uniqueNoteCode = `NE-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const associatedNote: DocumentNote = {
      id: `doc-ai-${Date.now()}`,
      type: 'Entrada',
      code: uniqueNoteCode,
      date: new Date().toISOString().split('T')[0],
      companyId: 'co-1',
      storeId: 'st-lisbon',
      warehouseId: 'wh-lisbon',
      entityName: INITIAL_SUPPLIERS.find(s => s.id === supplierId)?.companyName || 'Fornecedor',
      responsible: 'Sistema Conspicina AI',
      status: 'Completed',
      movementReason: 'Compra',
      observations: `Sugestão de compra AI executada e recebida automaticamente na filial Luanda Hub.`,
      items: [
        {
          id: `item-${Date.now()}`,
          productId,
          name: prod.name,
          sku: prod.sku,
          unit: prod.unit,
          quantity: qty,
          quantityExecuted: qty,
          price: prod.costPrice,
          discount: 0,
          vat: 14,
          total: subTotal
        }
      ],
      totalCost: subTotal,
      totalVat: taxes,
      totalDiscount: 0,
      grandTotal: subTotal + taxes + 35,
      history: [
        {
          id: `h-${Date.now()}`,
          date: new Date().toISOString(),
          user: 'Sistema Conspicina AI',
          action: 'Completed',
          description: `Mercadoria lançada automaticamente no armazém por sugestão inteligente.`
        }
      ]
    };

    setNotes(prevNotes => [associatedNote, ...prevNotes]);

    // Update physical stocks
    setProducts(prevProducts => prevProducts.map(p => {
      if (p.id !== productId) return p;
      const currentStock = p.storeStocks['st-lisbon'] ?? 0;
      return {
        ...p,
        storeStocks: {
          ...p.storeStocks,
          'st-lisbon': currentStock + qty
        }
      };
    }));

    // Register movement
    const newMov: StockMovement = {
      id: `mov-${Date.now()}`,
      date: new Date().toISOString(),
      type: 'Inflow',
      reason: 'Purchase',
      productId: prod.id,
      productName: prod.name,
      sku: prod.sku,
      quantity: qty,
      toStoreId: 'st-lisbon',
      locationDetails: prod.storeLocations['st-lisbon'] || 'Geral',
      user: 'Conspicina AI Agent',
      previousStock: prod.storeStocks['st-lisbon'] ?? 0,
      currentStock: (prod.storeStocks['st-lisbon'] ?? 0) + qty
    };
    setMovements(prevMovs => [newMov, ...prevMovs]);

    const newNotification: Notification = {
      id: `not-${Date.now()}`,
      type: 'System',
      title: 'Compra Inteligente Emitida',
      message: `A sugestão de compra para ${qty} un de ${prod.sku} foi aprovada e integrada com sucesso.`,
      date: new Date().toISOString(),
      read: false
    };
    setNotifications(prevNots => [newNotification, ...prevNots]);
  };

  const handleUpdateProductStock = (productId: string, storeId: string, qty: number, location?: string) => {
    setProducts(prevProducts => prevProducts.map(p => {
      if (p.id !== productId) return p;
      const updatedLocations = { ...p.storeLocations };
      if (location) {
        updatedLocations[storeId] = location;
      }
      return {
        ...p,
        storeStocks: {
          ...p.storeStocks,
          [storeId]: qty
        },
        storeLocations: updatedLocations
      };
    }));
  };

  const handleToggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;

  if (!currentUser) {
    return (
      <AuthScreen 
        onLoginSuccess={handleLoginSuccess}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />
    );
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Top Banner & Demo Control Rails */}
      <div className="bg-slate-900 text-white px-4 py-2 flex flex-wrap justify-between items-center text-xs gap-3 font-mono no-print">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
            Conspicina Stock Enterprise
          </span>
          <span className="text-slate-400">Filiais Sincronizadas: {stores.map(s => s.name).join(', ')}</span>
        </div>

        {/* User profile selection & Permission simulation dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-bold uppercase text-[9px]">Simular Perfil:</span>
          <select 
            value={currentUserRole} 
            onChange={(e) => setCurrentUserRole(e.target.value as UserRole)}
            className="bg-slate-800 border border-slate-700 text-white font-bold rounded px-2 py-1 focus:outline-none"
          >
            {ROLE_PERMISSIONS.map(rp => (
              <option key={rp.role} value={rp.role}>{rp.role}</option>
            ))}
          </select>
          <span className="text-slate-500 text-[10px] hidden md:inline">({currentUserName})</span>
        </div>
      </div>

      {/* Main Layout Wrap */}
      <div className="flex-1 flex">
        
        {/* Sidebar Navigation */}
        <aside className={`w-64 border-r shrink-0 transition-all no-print ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        } hidden md:flex flex-col justify-between h-full`}>
          <div className="flex flex-col flex-1 overflow-y-auto">
            <div className="p-4 border-b flex items-center justify-between border-slate-100 dark:border-slate-800">
              <Logo size="md" theme={isDarkMode ? 'dark' : 'light'} />
            </div>

            <nav className="p-4 space-y-1">
              {[
                { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'Notes', label: 'Notas Entrada/Saída', icon: FileText },
                { id: 'Products', label: 'Produtos', icon: Tag },
                { id: 'CycleCount', label: 'Inventário Cíclico', icon: ClipboardCheck },
                { id: 'WarehouseMap', label: 'Mapa de Armazém', icon: Map },
                { id: 'ForecastStockout', label: 'Previsões & Ruptura', icon: TrendingUp },
                { id: 'Transfers', label: 'Transferências', icon: RefreshCw },
                { id: 'Purchases', label: 'Compras & Fornecedores', icon: ShoppingBag },
                { id: 'AI', label: 'Painel IA', icon: Cpu },
                { id: 'Structure', label: 'Estrutura Filiais', icon: Building2 },
                { id: 'Reports', label: 'Relatórios & Auditoria', icon: BarChart }
              ].map(item => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveView(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all duration-150 ${
                      isActive 
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm' 
                        : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    {item.label}
                    {item.id === 'AI' && (
                      <span className="ml-auto bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full uppercase flex items-center gap-0.5">
                        <Sparkles className="h-2 w-2" /> IA
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* User profile info & logout button */}
          <div className="mt-auto p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/20 space-y-3 shrink-0">
            <div className="flex items-center gap-2.5 px-1.5">
              <div className="h-8.5 w-8.5 rounded-full bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-sm uppercase">
                {currentUser ? currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2) : 'US'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{currentUser?.fullName}</p>
                <p className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400">{currentUserRole}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
              id="sidebar_logout_btn"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sair da Conta</span>
            </button>
          </div>
        </aside>

        {/* Mobile menu slide-drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm md:hidden no-print" onClick={() => setMobileMenuOpen(false)}>
            <div className={`w-64 max-w-xs h-full flex flex-col p-5 shadow-2xl relative transition-transform ${
              isDarkMode ? 'bg-slate-900' : 'bg-white'
            }`} onClick={e => e.stopPropagation()}>
              
              <div className="flex items-center justify-between border-b pb-4 mb-4 border-slate-100 dark:border-slate-800">
                <Logo size="sm" theme={isDarkMode ? 'dark' : 'light'} />
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-5 w-5 text-slate-500 dark:text-slate-400" />
                </button>
              </div>

              <nav className="space-y-1">
                {[
                  { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
                  { id: 'Notes', label: 'Notas Entrada/Saída', icon: FileText },
                  { id: 'Products', label: 'Produtos', icon: Tag },
                  { id: 'CycleCount', label: 'Inventário Cíclico', icon: ClipboardCheck },
                  { id: 'WarehouseMap', label: 'Mapa de Armazém', icon: Map },
                  { id: 'ForecastStockout', label: 'Previsões & Ruptura', icon: TrendingUp },
                  { id: 'Transfers', label: 'Transferências', icon: RefreshCw },
                  { id: 'Purchases', label: 'Compras & Fornecedores', icon: ShoppingBag },
                  { id: 'AI', label: 'Painel IA', icon: Cpu },
                  { id: 'Structure', label: 'Estrutura Filiais', icon: Building2 },
                  { id: 'Reports', label: 'Relatórios & Auditoria', icon: BarChart }
                ].map(item => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveView(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition ${
                        isActive 
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950' 
                          : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              {/* Mobile user profile and logout */}
              <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-2.5 px-1.5">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-sm uppercase">
                    {currentUser ? currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2) : 'US'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{currentUser?.fullName}</p>
                    <p className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400">{currentUserRole}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                  id="mobile_logout_btn"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Sair da Conta</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-y-auto">
          
          {/* Top header navigation */}
          <header className={`h-16 shrink-0 border-b flex items-center justify-between px-6 no-print ${
            isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <button className="md:hidden" onClick={() => setMobileMenuOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 flex-wrap max-w-md">
              <span className="text-xs font-mono font-medium text-slate-400">Status Operações:</span>
              {stores.slice(0, 3).map((st, idx) => (
                <span key={st.id} className={`rounded-full px-2 py-0.5 text-[10px] font-bold border flex items-center gap-1 ${
                  idx === 0 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/55' 
                    : idx === 1
                    ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900/55'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-900/55'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                    idx === 0 ? 'bg-emerald-500' : idx === 1 ? 'bg-blue-500' : 'bg-indigo-500'
                  }`}></span>
                  {st.name.replace('Conspicina ', '')} Ativo
                </span>
              ))}
              {stores.length > 3 && (
                <span className="text-[9px] font-bold text-slate-400 font-mono">
                  +{stores.length - 3} mais
                </span>
              )}
            </div>

            {/* Notifications & theme toggler */}
            <div className="flex items-center gap-4 relative">
              
              {/* Theme toggle */}
              <button 
                onClick={handleToggleDarkMode}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* Notification drop */}
              <div className="relative">
                <button 
                  onClick={() => setNotificationDropdownOpen(!notificationDropdownOpen)}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition relative"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </button>

                {/* Dropdown panel */}
                {notificationDropdownOpen && (
                  <div className={`absolute right-0 mt-2 w-80 rounded-xl border p-4 shadow-xl z-50 ${
                    isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                  }`}>
                    <div className="flex justify-between items-center border-b pb-2 mb-2 border-slate-100 dark:border-slate-800">
                      <strong className="text-xs font-bold uppercase tracking-wider">Alertas do Sistema ({unreadNotifications})</strong>
                      <button 
                        onClick={() => {
                          setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                          setNotificationDropdownOpen(false);
                        }} 
                        className="text-[10px] text-blue-600 font-bold hover:underline"
                      >
                        Marcar todas lidas
                      </button>
                    </div>

                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {notifications.map(not => (
                        <div key={not.id} className={`p-2.5 rounded-lg text-xs leading-normal ${not.read ? 'opacity-60' : 'bg-slate-50 dark:bg-slate-800/50'}`}>
                          <strong className="block font-semibold text-slate-900 dark:text-white">{not.title}</strong>
                          <span className="block text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">{not.message}</span>
                          <span className="block text-[9px] text-slate-400 font-mono mt-1">{new Date(not.date).toLocaleTimeString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User badge */}
              <div className="flex items-center gap-2 border-l pl-4 border-slate-200 dark:border-slate-800">
                <div className="h-8 w-8 rounded-full bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-bold flex items-center justify-center text-xs">
                  {currentUserName.substring(0, 2).toUpperCase()}
                </div>
                <div className="hidden lg:block text-xs text-left leading-none">
                  <span className="block font-semibold text-slate-900 dark:text-white">{currentUserName.split(' ')[0]}</span>
                  <span className="text-[10px] text-slate-400 font-bold font-mono">{currentUserRole}</span>
                </div>
              </div>
            </div>
          </header>

          {/* Active View Router wrapper */}
          <div className="flex-1 p-6 max-w-7xl w-full mx-auto">
            {activeView === 'Dashboard' && (
              <DashboardView 
                products={products}
                notes={notes}
                transfers={transfers}
                purchases={purchases}
                alerts={alerts}
                onNavigate={setActiveView}
              />
            )}

            {activeView === 'Notes' && (
              <DocumentNotesView 
                notes={notes}
                products={products}
                stores={stores}
                companies={companies}
                currentUserRole={currentUserRole}
                currentUserName={currentUserName}
                onAddNote={handleAddNote}
                onUpdateNoteStatus={handleUpdateNoteStatus}
              />
            )}

            {activeView === 'Products' && (
              <ProductsView 
                products={products}
                stores={stores}
                suppliers={suppliers}
                onAddProduct={handleAddProduct}
                onUpdateProductStock={handleUpdateProductStock}
              />
            )}

            {activeView === 'Transfers' && (
              <TransfersView 
                transfers={transfers}
                stores={stores}
                products={products}
                currentUserRole={currentUserRole}
                currentUserName={currentUserName}
                onAddTransfer={handleAddTransfer}
                onUpdateTransferStatus={handleUpdateTransferStatus}
              />
            )}

            {activeView === 'Purchases' && (
              <PurchasesView 
                purchases={purchases}
                suppliers={suppliers}
                products={products}
                currentUserRole={currentUserRole}
                currentUserName={currentUserName}
                onAddPurchase={handleAddPurchase}
                onUpdatePurchaseStatus={handleUpdatePurchaseStatus}
                onAddSupplier={handleAddSupplier}
              />
            )}

            {activeView === 'Structure' && (
              <StructureView 
                companies={companies}
                stores={stores}
                warehouses={warehouses}
                suppliers={suppliers}
                onAddCompany={handleAddCompany}
                onAddStore={handleAddStore}
                onAddSupplier={handleAddSupplier}
              />
            )}

            {activeView === 'AI' && (
              <AIPanelView 
                products={products}
                alerts={alerts}
                suppliers={suppliers}
                onSolveAlert={handleSolveAlert}
                onTriggerAutoPurchase={handleTriggerAutoPurchase}
              />
            )}

            {activeView === 'Reports' && (
              <ReportsView 
                products={products}
                movements={movements}
                auditLogs={auditLogs}
              />
            )}

            {activeView === 'WarehouseMap' && (
              <WarehouseMapView 
                products={products}
                warehouses={warehouses}
                stores={stores}
                companies={companies}
                currentUserRole={currentUserRole}
                currentUserName={currentUserName}
                onUpdateProductStock={handleUpdateProductStock}
                onAddTransfer={handleAddTransfer}
                onAddAuditLog={(action, description) => {
                  const newLog = {
                    id: `log-${Date.now()}`,
                    userId: 'admin',
                    userName: currentUserName,
                    role: currentUserRole,
                    date: new Date().toISOString(),
                    action,
                    description,
                    device: 'Desktop - Chrome',
                    ipAddress: '192.168.1.100'
                  };
                  setAuditLogs(prev => [newLog, ...prev]);
                }}
                onAddNotification={(type, title, message) => {
                  const newNot = {
                    id: `not-${Date.now()}`,
                    type: type as any,
                    title,
                    message,
                    date: new Date().toISOString(),
                    read: false
                  };
                  setNotifications(prev => [newNot, ...prev]);
                }}
              />
            )}

            {activeView === 'ForecastStockout' && (
              <ForecastStockoutView 
                products={products}
                stores={stores}
                companies={companies}
                suppliers={suppliers}
                currentUserRole={currentUserRole}
                currentUserName={currentUserName}
                onTriggerAutoPurchase={handleTriggerAutoPurchase}
                onAddAuditLog={(action, description) => {
                  const newLog = {
                    id: `log-${Date.now()}`,
                    userId: 'admin',
                    userName: currentUserName,
                    role: currentUserRole,
                    date: new Date().toISOString(),
                    action,
                    description,
                    device: 'Desktop - Chrome',
                    ipAddress: '192.168.1.100'
                  };
                  setAuditLogs(prev => [newLog, ...prev]);
                }}
                onAddNotification={(type, title, message) => {
                  const newNot = {
                    id: `not-${Date.now()}`,
                    type: type as any,
                    title,
                    message,
                    date: new Date().toISOString(),
                    read: false
                  };
                  setNotifications(prev => [newNot, ...prev]);
                }}
              />
            )}

            {activeView === 'CycleCount' && (
              <CycleCountView 
                products={products}
                stores={stores}
                companies={companies}
                currentUserRole={currentUserRole}
                currentUserName={currentUserName}
                onUpdateProductStock={handleUpdateProductStock}
                onAddAuditLog={(action, description) => {
                  const newLog = {
                    id: `log-${Date.now()}`,
                    userId: 'admin',
                    userName: currentUserName,
                    role: currentUserRole,
                    date: new Date().toISOString(),
                    action,
                    description,
                    device: 'Desktop - Chrome',
                    ipAddress: '192.168.1.100'
                  };
                  setAuditLogs(prev => [newLog, ...prev]);
                }}
                onAddNotification={(type, title, message) => {
                  const newNot = {
                    id: `not-${Date.now()}`,
                    type: type as any,
                    title,
                    message,
                    date: new Date().toISOString(),
                    read: false
                  };
                  setNotifications(prev => [newNot, ...prev]);
                }}
              />
            )}
          </div>

          {/* Clean Enterprise Footer */}
          <footer className={`h-12 border-t flex items-center justify-between px-6 text-[10px] font-mono text-slate-400 no-print ${
            isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <span>&copy; 2026 Conspicina Stock Enterprise v2.5. Sincronização Ativa.</span>
            <span>Estabilidade 100% | SSL Encriptado</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
