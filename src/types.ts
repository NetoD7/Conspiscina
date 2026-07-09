/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 
  | 'Admin' 
  | 'Director' 
  | 'Manager' 
  | 'Supervisor' 
  | 'Operator' 
  | 'Buyer' 
  | 'Finance' 
  | 'View';

export interface Company {
  id: string;
  name: string;
  nif: string;
  address: string;
  contact: string;
  email: string;
  logoUrl?: string;
  settings: {
    defaultVat: number;
    currency: string;
    lowStockThreshold: number;
    autoApproveTransfers: boolean;
  };
}

export interface Store {
  id: string;
  companyId: string;
  code: string;
  name: string;
  location: string;
  manager: string;
  contact: string;
  warehouseId: string;
}

export interface Warehouse {
  id: string;
  storeId: string;
  name: string;
  aisles: string[]; // e.g. ["A", "B", "C"]
  shelves: string[]; // e.g. ["01", "02", "03", "04", "05"]
  levels: string[]; // e.g. ["01", "02", "03"]
  positions: string[]; // e.g. ["01", "02", "03", "04", "05", "06", "07", "08"]
}

export interface Product {
  id: string;
  code: string;
  barcode: string;
  qrCode: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  subcategory: string;
  brand: string;
  model: string;
  unit: string; // e.g., "UN", "KG", "L", "M"
  weight: number; // in kg
  dimensions: string; // e.g., "10x20x30 cm"
  images: string[];
  supplierId: string;
  alternativeSupplierId?: string;
  costPrice: number;
  avgPrice: number;
  sellPrice: number;
  margin: number; // percentage
  vat: number; // percentage (e.g., 23)
  minStock: number;
  maxStock: number;
  batchNumber?: string;
  serialNumber?: string;
  manufactureDate?: string;
  expiryDate?: string;
  status: 'Active' | 'Inactive' | 'Discontinued';
  
  // Track stocks across different stores
  storeStocks: { [storeId: string]: number };
  // Track exact locations in the warehouses of stores
  // format: storeId -> "Aisle A - Shelf 05 - Level 03 - Position 08"
  storeLocations: { [storeId: string]: string };
}

export interface Supplier {
  id: string;
  companyName: string;
  fiscalName: string;
  nif: string;
  contactName: string;
  phone: string;
  email: string;
  bankAccount: string;
  historyNotes: string;
  productsSupplied: string[]; // Product IDs
  leadTimeDays: number;
  rating: number; // 1 to 5 stars
}

export interface PurchaseRequest {
  id: string;
  code: string; // e.g., "PC-2026-0001"
  companyId: string;
  supplierId: string;
  items: PurchaseRequestItem[];
  taxes: number;
  discounts: number;
  shippingCost: number;
  total: number;
  date: string;
  approvalDate?: string;
  status: 'Draft' | 'PendingApproval' | 'Approved' | 'Received' | 'Cancelled';
  requestedBy: string;
  approvedBy?: string;
}

export interface PurchaseRequestItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  quantityReceived: number;
  price: number;
  vat: number;
  discount: number;
  total: number;
}

export interface StockMovement {
  id: string;
  date: string;
  type: 'Inflow' | 'Outflow' | 'Transfer';
  reason: 
    | 'Purchase' 
    | 'Sale' 
    | 'InternalUse' 
    | 'Transfer' 
    | 'Loss' 
    | 'Damage' 
    | 'Theft' 
    | 'Expiry' 
    | 'Adjustment' 
    | 'Return'
    | 'Bonus'
    | 'Donation';
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  fromStoreId?: string;
  toStoreId?: string;
  locationDetails?: string;
  note?: string;
  user: string;
  previousStock: number;
  currentStock: number;
}

export interface StoreTransfer {
  id: string;
  code: string; // e.g., "TR-2026-0001"
  requestDate: string;
  approvalDate?: string;
  dispatchDate?: string;
  receiveDate?: string;
  fromStoreId: string;
  toStoreId: string;
  items: StoreTransferItem[];
  status: 'Requested' | 'Approved' | 'Picking' | 'Dispatched' | 'Received' | 'Cancelled';
  requestedBy: string;
  approvedBy?: string;
  trackingCode?: string;
}

export interface StoreTransferItem {
  productId: string;
  productName: string;
  sku: string;
  quantityRequested: number;
  quantityDispatched: number;
  quantityReceived: number;
  batchNumber?: string;
  serialNumber?: string;
}

export interface InventoryCycle {
  id: string;
  code: string; // e.g., "INV-2026-0001"
  date: string;
  type: 'General' | 'Partial' | 'Cyclic' | 'Rotative';
  storeId: string;
  status: 'Draft' | 'InProgress' | 'Completed';
  items: InventoryCycleItem[];
  countedBy: string;
  notes?: string;
}

export interface InventoryCycleItem {
  productId: string;
  productName: string;
  sku: string;
  expectedQty: number;
  countedQty: number;
  difference: number;
  batchNumber?: string;
  serialNumber?: string;
  adjustmentDone: boolean;
}

export interface AIAlert {
  id: string;
  type: 'Stockout' | 'Expiry' | 'LowRotation' | 'Anomaly' | 'AutoPurchase';
  title: string;
  message: string;
  severity: 'Low' | 'Medium' | 'High';
  date: string;
  productId?: string;
  suggestedQty?: number;
  status: 'Active' | 'Resolved';
}

export interface Notification {
  id: string;
  type: 'System' | 'Stock' | 'Transfer' | 'Purchase' | 'Expiry' | 'Approval';
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  date: string;
  action: string;
  description: string;
  before?: string;
  after?: string;
  device: string;
  ipAddress: string;
}

export interface RolePermission {
  role: UserRole;
  modules: {
    [moduleName: string]: 'None' | 'Read' | 'Write' | 'Approve' | 'All';
  };
}

export interface DocumentNote {
  id: string; // e.g., "NE-2026-000001" or "NS-2026-000001"
  type: 'Entrada' | 'Saída';
  code: string;
  date: string;
  receivedDate?: string; // For Entrada
  companyId: string;
  storeId: string;
  warehouseId: string;
  entityId?: string; // Supplier ID (for Entrada) or Client/Department/Store ID (for Saída)
  entityName: string; // Supplier name, Client name, or Store name
  responsible: string;
  status: 'Draft' | 'PendingApproval' | 'Approved' | 'Executed' | 'Completed' | 'Archived' | 'Cancelled';
  items: DocumentNoteItem[];
  observations?: string;
  invoiceRef?: string;
  shippingDocRef?: string;
  totalCost: number;
  totalVat: number;
  totalDiscount: number;
  grandTotal: number;
  history: NoteHistoryItem[];
  movementReason: string; // Reason e.g., "Compra", "Venda", "Perda", "Ajuste", "Devolução"
}

export interface DocumentNoteItem {
  id: string;
  productId: string;
  name: string;
  sku: string;
  unit: string;
  quantity: number;
  quantityExecuted: number; // Received or Shipped qty
  price: number; // Purchase price (for Entrada) or Cost/Sale price (for Saída)
  discount: number; // percentage or fixed amount
  vat: number; // percentage
  total: number;
  batchNumber?: string;
  serialNumber?: string;
  manufactureDate?: string;
  expiryDate?: string;
  location?: string; // exact location inside warehouse
}

export interface NoteHistoryItem {
  id: string;
  date: string;
  user: string;
  action: string;
  description: string;
}
