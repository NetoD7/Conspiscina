/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Warehouse, 
  MapPin, 
  Layers, 
  Search, 
  Plus, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingDown, 
  Info, 
  ArrowRightLeft, 
  Edit, 
  X, 
  Package, 
  Clock, 
  ChevronRight, 
  Percent, 
  Calendar,
  Sparkles
} from 'lucide-react';
import { Product, Warehouse as WarehouseType, Store, Company, StockMovement, UserRole } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { formatCurrency } from '../utils';

interface WarehouseMapViewProps {
  products: Product[];
  warehouses: WarehouseType[];
  stores: Store[];
  companies: Company[];
  currentUserRole: UserRole;
  currentUserName: string;
  onUpdateProductStock: (productId: string, storeId: string, qty: number, location?: string) => void;
  onAddTransfer?: (newTransfer: any) => void;
  onAddAuditLog?: (action: string, description: string) => void;
  onAddNotification?: (type: string, title: string, message: string) => void;
}

export default function WarehouseMapView({
  products,
  warehouses,
  stores,
  companies,
  currentUserRole,
  currentUserName,
  onUpdateProductStock,
  onAddTransfer,
  onAddAuditLog,
  onAddNotification
}: WarehouseMapViewProps) {
  // Navigation & Filtering States
  const [selectedStoreId, setSelectedStoreId] = useState<string>(stores[0]?.id || 'st-lisbon');
  const activeStore = useMemo(() => stores.find(s => s.id === selectedStoreId) || stores[0], [stores, selectedStoreId]);
  const activeWarehouse = useMemo(() => warehouses.find(w => w.storeId === selectedStoreId) || warehouses[0], [warehouses, selectedStoreId]);

  const [selectedAisle, setSelectedAisle] = useState<string>(activeWarehouse?.aisles[0] || 'Corredor A');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCell, setSelectedCell] = useState<{
    shelf: string;
    level: string;
    position: string;
  } | null>(null);

  // Quick Action form states
  const [isAdjustingStock, setIsAdjustingStock] = useState(false);
  const [isAllocatingProduct, setIsAllocatingProduct] = useState(false);
  const [newStockQty, setNewStockQty] = useState<number>(0);
  const [selectedProductToAllocate, setSelectedProductToAllocate] = useState<string>('');
  
  // Transfer state
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferTargetStoreId, setTransferTargetStoreId] = useState<string>('');
  const [transferQty, setTransferQty] = useState<number>(1);

  // Auto-reset selected Aisle when active warehouse changes
  React.useEffect(() => {
    if (activeWarehouse) {
      setSelectedAisle(activeWarehouse.aisles[0] || 'Corredor A');
      setSelectedCell(null);
    }
  }, [selectedStoreId, activeWarehouse]);

  // Find all products located in the current warehouse/store
  const warehouseProducts = useMemo(() => {
    return products.filter(p => p.storeLocations[selectedStoreId]);
  }, [products, selectedStoreId]);

  // Create a helper to quickly look up product by precise coordinates
  const productLocationMap = useMemo(() => {
    const map: { [coords: string]: Product } = {};
    products.forEach(p => {
      const loc = p.storeLocations[selectedStoreId];
      if (loc) {
        map[loc] = p;
      }
    });
    return map;
  }, [products, selectedStoreId]);

  // Find the product at the currently selected cell
  const productAtSelectedCell = useMemo(() => {
    if (!selectedCell) return null;
    const cellLocationStr = `${selectedAisle} - ${selectedCell.shelf} - ${selectedCell.level} - ${selectedCell.position}`;
    return productLocationMap[cellLocationStr] || null;
  }, [selectedCell, selectedAisle, productLocationMap]);

  // KPI calculations for selected warehouse
  const kpis = useMemo(() => {
    if (!activeWarehouse) return { occupancyRate: 0, totalPositions: 0, occupiedPositions: 0, lowStockCount: 0, nearExpiryCount: 0 };
    
    const aislesCount = activeWarehouse.aisles.length;
    const shelvesCount = activeWarehouse.shelves.length;
    const levelsCount = activeWarehouse.levels.length;
    const positionsCount = activeWarehouse.positions.length;
    
    const totalPositions = aislesCount * shelvesCount * levelsCount * positionsCount;
    
    // Count occupied coordinates for the active store
    let occupiedPositions = 0;
    let lowStockCount = 0;
    let nearExpiryCount = 0;

    products.forEach(p => {
      const loc = p.storeLocations[selectedStoreId];
      if (loc && loc.startsWith(selectedAisle)) {
        occupiedPositions++;
        const currentStock = p.storeStocks[selectedStoreId] ?? 0;
        if (currentStock <= p.minStock) {
          lowStockCount++;
        }
        if (p.expiryDate) {
          const expDate = new Date(p.expiryDate);
          const diffTime = expDate.getTime() - new Date().getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          if (diffDays <= 45 && diffDays > 0) {
            nearExpiryCount++;
          }
        }
      }
    });

    const occupancyRate = totalPositions > 0 ? (occupiedPositions / totalPositions) * 100 : 0;

    return {
      occupancyRate: Math.round(occupancyRate * 10) / 10,
      totalPositions,
      occupiedPositions,
      lowStockCount,
      nearExpiryCount
    };
  }, [activeWarehouse, products, selectedStoreId, selectedAisle]);

  // Short labels for visualization
  const getShortLevelLabel = (lvlName: string) => {
    const match = lvlName.match(/\d+/);
    return match ? `N${parseInt(match[0])}` : lvlName.substring(0, 2).toUpperCase();
  };

  const getShortPositionLabel = (posName: string) => {
    const match = posName.match(/\d+/);
    return match ? `P${parseInt(match[0])}` : posName.substring(0, 2).toUpperCase();
  };

  // Check if a cell coordinate matches any search query (product name, sku, etc.)
  const isCellMatchingSearch = (shelf: string, level: string, position: string) => {
    if (!searchQuery.trim()) return false;
    const cellLocationStr = `${selectedAisle} - ${shelf} - ${level} - ${position}`;
    const p = productLocationMap[cellLocationStr];
    if (!p) return false;
    
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q)
    );
  };

  // Direct handlers for state adjustments
  const handleSaveStockAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCell || !productAtSelectedCell) return;

    onUpdateProductStock(productAtSelectedCell.id, selectedStoreId, newStockQty);
    
    if (onAddAuditLog) {
      onAddAuditLog(
        'AJUSTE_MAPA',
        `Ajustou quantidade de ${productAtSelectedCell.name} na posição ${selectedAisle} - ${selectedCell.shelf} - ${selectedCell.level} - ${selectedCell.position} para ${newStockQty} ${productAtSelectedCell.unit}.`
      );
    }

    if (onAddNotification) {
      onAddNotification(
        'Stock',
        'Stock Ajustado via Mapa',
        `O stock de ${productAtSelectedCell.name} foi alterado para ${newStockQty} unidades diretamente no visualizador de coordenadas.`
      );
    }

    setIsAdjustingStock(false);
  };

  const handleAllocateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCell || !selectedProductToAllocate) return;

    const targetProduct = products.find(p => p.id === selectedProductToAllocate);
    if (!targetProduct) return;

    const cellLocationStr = `${selectedAisle} - ${selectedCell.shelf} - ${selectedCell.level} - ${selectedCell.position}`;
    
    // Allocate by updating stock and location
    const currentStock = targetProduct.storeStocks[selectedStoreId] ?? 0;
    onUpdateProductStock(targetProduct.id, selectedStoreId, currentStock === 0 ? 10 : currentStock, cellLocationStr);

    if (onAddAuditLog) {
      onAddAuditLog(
        'ALOCACAO_MAPA',
        `Alocou produto ${targetProduct.name} para a coordenada ${cellLocationStr}.`
      );
    }

    if (onAddNotification) {
      onAddNotification(
        'System',
        'Endereçamento Concluído',
        `Produto ${targetProduct.sku} foi alocado para a coordenada ${cellLocationStr} com sucesso.`
      );
    }

    setIsAllocatingProduct(false);
    setSelectedProductToAllocate('');
  };

  const handleDeallocateProduct = () => {
    if (!selectedCell || !productAtSelectedCell) return;

    const cellLocationStr = `${selectedAisle} - ${selectedCell.shelf} - ${selectedCell.level} - ${selectedCell.position}`;
    
    // Clear location mapping for this store
    onUpdateProductStock(productAtSelectedCell.id, selectedStoreId, productAtSelectedCell.storeStocks[selectedStoreId] ?? 0, 'Geral / Não Alocado');

    if (onAddAuditLog) {
      onAddAuditLog(
        'DESALOCACAO_MAPA',
        `Removeu endereçamento de ${productAtSelectedCell.name} da coordenada ${cellLocationStr}.`
      );
    }

    if (onAddNotification) {
      onAddNotification(
        'System',
        'Endereçamento Removido',
        `Coordenada ${cellLocationStr} está agora vazia e disponível.`
      );
    }

    setSelectedCell(null);
  };

  const handleQuickTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCell || !productAtSelectedCell || !transferTargetStoreId) return;

    const sourceStock = productAtSelectedCell.storeStocks[selectedStoreId] ?? 0;
    if (transferQty > sourceStock) {
      alert('Quantidade de transferência excede o stock disponível nesta filial!');
      return;
    }

    if (onAddTransfer) {
      const newTransferCode = `TR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const newTransfer = {
        id: `tr-${Date.now()}`,
        code: newTransferCode,
        requestDate: new Date().toISOString(),
        fromStoreId: selectedStoreId,
        toStoreId: transferTargetStoreId,
        items: [
          {
            productId: productAtSelectedCell.id,
            productName: productAtSelectedCell.name,
            sku: productAtSelectedCell.sku,
            quantityRequested: transferQty,
            quantityDispatched: 0,
            quantityReceived: 0
          }
        ],
        status: 'Requested',
        requestedBy: currentUserName
      };
      
      onAddTransfer(newTransfer);
      
      if (onAddAuditLog) {
        onAddAuditLog(
          'TRANSFER_MAPA',
          `Iniciou guia de transferência rápida ${newTransferCode} de ${transferQty} un de ${productAtSelectedCell.sku} do Mapa de Armazém.`
        );
      }

      if (onAddNotification) {
        onAddNotification(
          'Transfer',
          'Pedido de Transferência Criado',
          `Pedido ${newTransferCode} foi aberto para transferir ${transferQty} un de ${productAtSelectedCell.sku}.`
        );
      }
      
      alert(`Pedido de transferência rápida ${newTransferCode} criado com sucesso!`);
    }

    setIsTransferring(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Mapa de Armazém</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Relatório de layout físico e endereçamento tridimensional de produtos em prateleiras e posições binárias.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Warehouse Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Armazém:</span>
            <select
              value={selectedStoreId}
              onChange={(e) => {
                setSelectedStoreId(e.target.value);
                setSelectedCell(null);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-950 dark:focus:ring-white shadow-sm"
            >
              {stores.map(st => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.code})
                </option>
              ))}
            </select>
          </div>

          {/* Search bar */}
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Pesquisar produto no mapa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-950 dark:focus:ring-white dark:text-white"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Occupancy Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Taxa de Ocupação ({selectedAisle})</span>
            <div className="flex items-baseline gap-2">
              <strong className="text-2xl font-extrabold text-slate-900 dark:text-white">{kpis.occupancyRate}%</strong>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                ({kpis.occupiedPositions}/{kpis.totalPositions} posições)
              </span>
            </div>
            {/* Simple progress bar */}
            <div className="h-1.5 w-32 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
              <div 
                className={`h-full rounded-full ${kpis.occupancyRate > 80 ? 'bg-rose-500' : kpis.occupancyRate > 50 ? 'bg-amber-500' : 'bg-blue-500'}`}
                style={{ width: `${Math.min(100, kpis.occupancyRate)}%` }}
              ></div>
            </div>
          </div>
          <div className="rounded-lg bg-blue-50 dark:bg-blue-950/40 p-3 text-blue-600 dark:text-blue-400">
            <Percent className="h-5 w-5" />
          </div>
        </div>

        {/* Low Stock Coordinates Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Posições com Baixo Stock</span>
            <strong className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 block">{kpis.lowStockCount}</strong>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3 text-amber-500" /> Risco iminente de rutura (stockout)
            </p>
          </div>
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 p-3 text-amber-600 dark:text-amber-400">
            <TrendingDown className="h-5 w-5" />
          </div>
        </div>

        {/* Near Expiry Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Lotes Próximos de Vencer</span>
            <strong className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 block">{kpis.nearExpiryCount}</strong>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Clock className="h-3 w-3 text-rose-500" /> Validade inferior a 45 dias
            </p>
          </div>
          <div className="rounded-lg bg-rose-50 dark:bg-rose-950/40 p-3 text-rose-600 dark:text-rose-400">
            <Calendar className="h-5 w-5" />
          </div>
        </div>

        {/* Free Positions Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Capacidade Disponível</span>
            <strong className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 block">
              {kpis.totalPositions - kpis.occupiedPositions}
            </strong>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Posições livres para armazenagem
            </p>
          </div>
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 p-3 text-emerald-600 dark:text-emerald-400">
            <Warehouse className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main Coordinate Map Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left 9-column grid layout (from user mockup) */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Card Wrapper matching mockup */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
            
            {/* Interactive blue header block */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-indigo-950 p-6 text-white border-b border-slate-800 flex items-start gap-4">
              <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-3.5 text-blue-400 shrink-0">
                <Layers className="h-6 w-6 shrink-0" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  Visualizador de Coordenadas de Armazém
                </h3>
                <p className="text-xs text-slate-400 leading-normal max-w-3xl">
                  Selecione um corredor ou nível para inspecionar posições exatas. O padrão industrial de indexação de posições garante a localização precisa de mercadorias em corredores, prateleiras, níveis e posições binárias.
                </p>
              </div>
            </div>

            {/* Aisle Selection Toolbar inside card */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {activeWarehouse?.aisles.map(aisle => (
                  <button
                    key={aisle}
                    onClick={() => {
                      setSelectedAisle(aisle);
                      setSelectedCell(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition duration-150 border ${
                      selectedAisle === aisle
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 border-transparent shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    {aisle}
                  </button>
                ))}
              </div>

              {/* Status color code legend */}
              <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-slate-200 dark:bg-slate-800"></span> Livre
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-blue-500"></span> Ocupado
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse"></span> Stock Baixo
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-rose-500"></span> Crítico / Vencendo
                </span>
              </div>
            </div>

            {/* The 3-shelf Grid Layout */}
            <div className="p-6 bg-slate-950 text-slate-100 overflow-x-auto">
              <div className="flex flex-col md:flex-row gap-6 min-w-[760px]">
                
                {activeWarehouse?.shelves.map(shelf => {
                  return (
                    <div 
                      key={shelf} 
                      className="flex-1 bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-4"
                    >
                      {/* Shelf Title & Badge */}
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold font-sans text-slate-300">
                          {shelf.replace('Prateleira', 'Prateleira (Estante)')}
                        </h4>
                        <span className="font-mono text-[9px] font-extrabold px-1.5 py-0.5 bg-slate-800 text-slate-400 border border-slate-700 rounded uppercase">
                          {shelf.includes('01') ? 'A-01' : shelf.includes('02') ? 'A-02' : shelf.includes('03') ? 'A-03' : 'A-XX'}
                        </span>
                      </div>

                      {/* Levels & Positions Grid */}
                      <div className="space-y-2">
                        {/* Levels from top to bottom (reversed array) */}
                        {[...activeWarehouse.levels].reverse().map(lvl => {
                          const shortLvl = getShortLevelLabel(lvl);

                          return (
                            <div key={lvl} className="flex items-center gap-2">
                              {/* Level Tag */}
                              <span className="w-6 text-[10px] font-mono font-bold text-slate-500 select-none text-right">
                                {shortLvl}
                              </span>

                              {/* Positions in row */}
                              <div className="flex-1 grid grid-cols-5 gap-1.5">
                                {activeWarehouse.positions.slice(0, 5).map(pos => {
                                  const shortPos = getShortPositionLabel(pos);
                                  const cellLocationStr = `${selectedAisle} - ${shelf} - ${lvl} - ${pos}`;
                                  const associatedProd = productLocationMap[cellLocationStr];
                                  
                                  const isOccupied = !!associatedProd;
                                  const isSelected = selectedCell && selectedCell.shelf === shelf && selectedCell.level === lvl && selectedCell.position === pos;
                                  const isSearched = isCellMatchingSearch(shelf, lvl, pos);
                                  
                                  // Determine color coding
                                  let cellClass = 'bg-slate-800/40 text-slate-400 hover:bg-slate-800 border border-slate-800';
                                  let dotClass = 'hidden';

                                  if (isOccupied) {
                                    const stock = associatedProd.storeStocks[selectedStoreId] ?? 0;
                                    const isLow = stock <= associatedProd.minStock;
                                    const isExpiring = associatedProd.expiryDate && (new Date(associatedProd.expiryDate).getTime() - new Date().getTime()) <= (45 * 24 * 60 * 60 * 1000);

                                    if (isExpiring) {
                                      cellClass = 'bg-rose-950/30 text-rose-300 hover:bg-rose-950/50 border border-rose-800/80';
                                      dotClass = 'bg-rose-500';
                                    } else if (isLow) {
                                      cellClass = 'bg-amber-950/30 text-amber-300 hover:bg-amber-950/50 border border-amber-800/80';
                                      dotClass = 'bg-amber-500 animate-pulse';
                                    } else {
                                      cellClass = 'bg-blue-950/30 text-blue-300 hover:bg-blue-950/50 border border-blue-850/80';
                                      dotClass = 'bg-blue-400';
                                    }
                                  }

                                  if (isSelected) {
                                    cellClass = 'ring-2 ring-blue-500 text-white font-bold bg-blue-900/60 border-transparent';
                                  } else if (isSearched) {
                                    cellClass = 'ring-2 ring-indigo-400 animate-pulse bg-indigo-900/50 text-indigo-100 border-transparent';
                                  }

                                  return (
                                    <button
                                      key={pos}
                                      onClick={() => {
                                        setSelectedCell({ shelf, level: lvl, position: pos });
                                        setIsAdjustingStock(false);
                                        setIsAllocatingProduct(false);
                                        setIsTransferring(false);
                                      }}
                                      className={`py-2 text-[10px] font-mono font-bold rounded flex flex-col items-center justify-center relative cursor-pointer select-none transition-all duration-100 ${cellClass}`}
                                    >
                                      <span className="relative z-10">{shortPos}</span>
                                      
                                      {/* Tiny occupied indicator dot */}
                                      <span className={`absolute bottom-1 h-1 w-1 rounded-full ${dotClass}`}></span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

              </div>
            </div>

            {/* Layout Footer Help Note */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900/30 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 font-sans">
              <Info className="h-4 w-4 text-[#009EE0] shrink-0" />
              <span>
                <strong>Dica de Operação:</strong> Clique em qualquer coordenada livre (cinzenta) para endereçar um produto do catálogo mestre, ou clique numa ocupada (azul/laranja) para obter detalhes, ajustar o stock físico, ou iniciar uma transferência inter-filiais em tempo real.
              </span>
            </div>

          </div>

        </div>

        {/* Right 3-column interaction panel */}
        <div className="lg:col-span-3 space-y-6">
          
          <AnimatePresence mode="wait">
            {selectedCell ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5"
              >
                {/* Panel Header */}
                <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-[#009EE0] uppercase tracking-wider font-mono">Coordenada Inspecionada</span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
                      {getShortLevelLabel(selectedCell.level)} - {selectedCell.shelf.replace('Prateleira ', '')} - {getShortPositionLabel(selectedCell.position)}
                    </h3>
                  </div>
                  <button 
                    onClick={() => {
                      setSelectedCell(null);
                      setIsAdjustingStock(false);
                      setIsAllocatingProduct(false);
                      setIsTransferring(false);
                    }}
                    className="p-1 rounded-md text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Coordinate metadata block */}
                <div className="bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 text-[10px] font-mono text-slate-500 dark:text-slate-400 space-y-1">
                  <p><span className="font-semibold text-slate-700 dark:text-slate-300">Corredor:</span> {selectedAisle}</p>
                  <p><span className="font-semibold text-slate-700 dark:text-slate-300">Estante:</span> {selectedCell.shelf}</p>
                  <p><span className="font-semibold text-slate-700 dark:text-slate-300">Vertical:</span> {selectedCell.level}</p>
                  <p><span className="font-semibold text-slate-700 dark:text-slate-300">Posição:</span> {selectedCell.position}</p>
                </div>

                {/* If coordinate is occupied */}
                {productAtSelectedCell ? (
                  <div className="space-y-4">
                    
                    {/* Product Basic Card */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Produto Armazenado</span>
                      <div className="flex gap-3">
                        {productAtSelectedCell.images?.[0] && (
                          <img 
                            src={productAtSelectedCell.images[0]} 
                            alt={productAtSelectedCell.name} 
                            referrerPolicy="no-referrer"
                            className="h-14 w-14 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                          />
                        )}
                        <div className="space-y-1">
                          <strong className="text-xs font-semibold text-slate-900 dark:text-white block line-clamp-2 leading-tight">
                            {productAtSelectedCell.name}
                          </strong>
                          <span className="text-[10px] font-mono text-slate-400 block font-bold">
                            SKU: {productAtSelectedCell.sku}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stock level info */}
                    <div className="border-t border-b border-slate-100 dark:border-slate-800 py-3 space-y-2">
                      <div className="flex justify-between text-xs items-baseline">
                        <span className="text-slate-500">Stock Disponível:</span>
                        <div className="text-right">
                          <strong className="text-base font-extrabold text-slate-900 dark:text-white">
                            {productAtSelectedCell.storeStocks[selectedStoreId] ?? 0} {productAtSelectedCell.unit}
                          </strong>
                        </div>
                      </div>

                      {/* Stock Level Slider visualization */}
                      <div>
                        <div className="flex justify-between text-[9px] font-mono text-slate-400">
                          <span>Mín: {productAtSelectedCell.minStock}</span>
                          <span>Máx: {productAtSelectedCell.maxStock}</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
                          <div 
                            className={`h-full rounded-full ${
                              (productAtSelectedCell.storeStocks[selectedStoreId] ?? 0) <= productAtSelectedCell.minStock
                                ? 'bg-amber-500'
                                : (productAtSelectedCell.storeStocks[selectedStoreId] ?? 0) >= productAtSelectedCell.maxStock
                                ? 'bg-purple-500'
                                : 'bg-green-500'
                            }`}
                            style={{ 
                              width: `${Math.min(100, ((productAtSelectedCell.storeStocks[selectedStoreId] ?? 0) / productAtSelectedCell.maxStock) * 100)}%` 
                            }}
                          ></div>
                        </div>
                        {/* Expiry alerts */}
                        {productAtSelectedCell.expiryDate && (
                          <div className="mt-2 p-2 rounded bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 text-[10px] leading-relaxed flex items-start gap-1">
                            <Clock className="h-3 w-3 shrink-0 mt-0.5" />
                            <span>Lote vence em: <strong className="font-mono">{productAtSelectedCell.expiryDate}</strong></span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive forms wrapper */}
                    {isAdjustingStock ? (
                      <form onSubmit={handleSaveStockAdjustment} className="space-y-3 bg-slate-50 dark:bg-slate-850 p-3 rounded-lg border">
                        <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Ajustar Stock Físico</h4>
                        <div className="flex gap-2">
                          <input 
                            type="number" 
                            min="0" 
                            required
                            value={newStockQty}
                            onChange={(e) => setNewStockQty(Number(e.target.value))}
                            className="w-full border rounded px-2.5 py-1 text-xs dark:bg-slate-900 dark:border-slate-800 dark:text-white font-mono"
                          />
                          <button 
                            type="submit"
                            className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-950 text-white font-bold text-xs px-3 py-1 rounded transition shrink-0"
                          >
                            Salvar
                          </button>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setIsAdjustingStock(false)} 
                          className="text-[10px] text-slate-400 hover:underline"
                        >
                          Cancelar
                        </button>
                      </form>
                    ) : isTransferring ? (
                      <form onSubmit={handleQuickTransfer} className="space-y-3 bg-slate-50 dark:bg-slate-850 p-3 rounded-lg border">
                        <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Transferência Rápida</h4>
                        
                        <div className="space-y-2">
                          <label className="block text-[9px] uppercase font-bold text-slate-400">Filial Destinatária</label>
                          <select
                            required
                            value={transferTargetStoreId}
                            onChange={(e) => setTransferTargetStoreId(e.target.value)}
                            className="w-full border rounded px-2 py-1 text-xs dark:bg-slate-900 dark:border-slate-800 dark:text-white"
                          >
                            <option value="">Selecione...</option>
                            {stores.filter(s => s.id !== selectedStoreId).map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-[9px] uppercase font-bold text-slate-400">Quantidade</label>
                          <input 
                            type="number" 
                            min="1" 
                            max={productAtSelectedCell.storeStocks[selectedStoreId] ?? 0}
                            required
                            value={transferQty}
                            onChange={(e) => setTransferQty(Number(e.target.value))}
                            className="w-full border rounded px-2 py-1 text-xs dark:bg-slate-900 dark:border-slate-800 dark:text-white font-mono"
                          />
                        </div>

                        <div className="flex gap-2 pt-1">
                          <button 
                            type="submit"
                            className="w-full bg-[#009EE0] hover:bg-[#0089c2] text-white font-bold text-xs py-1.5 rounded transition"
                          >
                            Confirmar Guia
                          </button>
                          <button 
                            type="button"
                            onClick={() => setIsTransferring(false)}
                            className="border hover:bg-slate-100 dark:hover:bg-slate-800 dark:border-slate-800 text-slate-500 font-bold text-xs py-1.5 px-2 rounded transition"
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-2">
                        <button 
                          onClick={() => {
                            setNewStockQty(productAtSelectedCell.storeStocks[selectedStoreId] ?? 0);
                            setIsAdjustingStock(true);
                          }}
                          className="w-full border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg py-2 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5 text-blue-500" /> Ajustar Stock Físico
                        </button>

                        {onAddTransfer && (
                          <button 
                            onClick={() => {
                              setTransferTargetStoreId('');
                              setTransferQty(1);
                              setIsTransferring(true);
                            }}
                            className="w-full border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg py-2 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            <ArrowRightLeft className="h-3.5 w-3.5 text-indigo-500" /> Transferência Rápida
                          </button>
                        )}

                        <button 
                          onClick={() => {
                            if (window.confirm(`Deseja remover o endereçamento físico de "${productAtSelectedCell.name}" desta posição? O stock permanecerá na filial como Geral.`)) {
                              handleDeallocateProduct();
                            }
                          }}
                          className="w-full border border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg py-2 text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5 text-rose-500" /> Remover Endereço
                        </button>
                      </div>
                    )}

                  </div>
                ) : (
                  // Coordinate is EMPTY
                  <div className="space-y-4">
                    <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-6 text-center space-y-2">
                      <span className="block h-2 w-2 rounded-full bg-green-500 mx-auto"></span>
                      <strong className="text-xs font-semibold text-slate-800 dark:text-slate-300 block">Posição Disponível</strong>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                        Nenhum produto está atualmente mapeado para esta coordenada binária no armazém.
                      </p>
                    </div>

                    {isAllocatingProduct ? (
                      <form onSubmit={handleAllocateProduct} className="space-y-3 bg-slate-50 dark:bg-slate-850 p-3 rounded-lg border">
                        <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Alocar Produto</h4>
                        
                        <div className="space-y-1.5">
                          <label className="block text-[9px] uppercase font-bold text-slate-400">Escolha o Produto</label>
                          <select
                            required
                            value={selectedProductToAllocate}
                            onChange={(e) => setSelectedProductToAllocate(e.target.value)}
                            className="w-full border rounded px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 dark:border-slate-800 dark:text-white"
                          >
                            <option value="">Selecione...</option>
                            {products.filter(p => !p.storeLocations[selectedStoreId]).map(p => (
                              <option key={p.id} value={p.id}>{p.sku} - {p.name}</option>
                            ))}
                          </select>
                        </div>

                        <p className="text-[9px] text-slate-400">
                          * Nota: Se o produto não possuir estoque na filial, será atribuída uma carga fictícia padrão de 10 unidades.
                        </p>

                        <div className="flex gap-2 pt-1">
                          <button 
                            type="submit"
                            className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-950 text-white font-bold text-xs py-1.5 rounded transition"
                          >
                            Confirmar
                          </button>
                          <button 
                            type="button"
                            onClick={() => setIsAllocatingProduct(false)}
                            className="border hover:bg-slate-100 dark:hover:bg-slate-800 dark:border-slate-800 text-slate-500 font-bold text-xs py-1.5 px-2 rounded transition"
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button 
                        onClick={() => {
                          setSelectedProductToAllocate('');
                          setIsAllocatingProduct(true);
                        }}
                        className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-950 text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
                      >
                        <Plus className="h-4 w-4 shrink-0" /> Endereçar Produto
                      </button>
                    )}

                  </div>
                )}

              </motion.div>
            ) : (
              // Default state: show list of mapped products
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4"
              >
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Diretório Endereçado ({warehouseProducts.length})</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal mt-0.5">
                    Lista completa de SKUs ativos e localizados em tempo real no armazém da filial corrente.
                  </p>
                </div>

                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {warehouseProducts.length === 0 ? (
                    <p className="text-xs italic text-slate-400 text-center py-6">Nenhum produto endereçado neste armazém.</p>
                  ) : (
                    warehouseProducts.map(p => {
                      const loc = p.storeLocations[selectedStoreId];
                      const currentStock = p.storeStocks[selectedStoreId] ?? 0;
                      
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            if (loc) {
                              // Parse coords
                              // e.g., "Corredor A - Prateleira 02 - Nível 03 - Posição 01"
                              const parts = loc.split(' - ');
                              if (parts.length === 4) {
                                setSelectedAisle(parts[0]);
                                setSelectedCell({
                                  shelf: parts[1],
                                  level: parts[2],
                                  position: parts[3]
                                });
                              }
                            }
                          }}
                          className="w-full text-left p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-[#009EE0]/60 dark:hover:border-[#009EE0]/60 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-slate-100/40 dark:hover:bg-slate-800/30 flex items-start gap-2.5 transition group"
                        >
                          <div className="rounded-lg bg-white dark:bg-slate-800 p-1 border dark:border-slate-700 shrink-0 mt-0.5">
                            <Package className="h-4.5 w-4.5 text-slate-400 group-hover:text-[#009EE0] transition shrink-0" />
                          </div>
                          <div className="space-y-1 overflow-hidden flex-1">
                            <strong className="text-[11px] font-semibold text-slate-800 dark:text-white block truncate leading-tight">
                              {p.name}
                            </strong>
                            <span className="text-[10px] font-mono font-medium text-[#009EE0] block leading-none">
                              {p.sku} • {currentStock} {p.unit}
                            </span>
                            <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono flex items-center gap-0.5 truncate leading-none">
                              <MapPin className="h-2.5 w-2.5 shrink-0 text-slate-300" />
                              {loc.replace(`${selectedAisle} - `, '')}
                            </span>
                          </div>
                          <ChevronRight className="h-3.5 w-3.5 text-slate-300 mt-1.5 shrink-0 group-hover:translate-x-0.5 transition" />
                        </button>
                      );
                    })
                  )}
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
