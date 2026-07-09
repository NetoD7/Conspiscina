/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  ClipboardCheck, 
  Search, 
  Barcode, 
  Play, 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  Package, 
  TrendingUp, 
  TrendingDown, 
  HelpCircle,
  QrCode,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Product, Store, Company, UserRole } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CycleCountViewProps {
  products: Product[];
  stores: Store[];
  companies: Company[];
  currentUserRole: UserRole;
  currentUserName: string;
  onUpdateProductStock: (productId: string, storeId: string, qty: number, location?: string) => void;
  onAddAuditLog?: (action: string, description: string) => void;
  onAddNotification?: (type: string, title: string, message: string) => void;
}

interface CountItem {
  product: Product;
  systemQty: number;
  physicalQty: number;
}

export default function CycleCountView({
  products,
  stores,
  companies,
  currentUserRole,
  currentUserName,
  onUpdateProductStock,
  onAddAuditLog,
  onAddNotification
}: CycleCountViewProps) {
  
  // Navigation & Store selection state
  const [selectedStoreId, setSelectedStoreId] = useState<string>(stores[0]?.id || 'st-lisbon');
  const activeStore = useMemo(() => stores.find(s => s.id === selectedStoreId) || stores[0], [stores, selectedStoreId]);

  // Inventory setup state
  const [inventoryType, setInventoryType] = useState<string>('category');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isInventoryActive, setIsInventoryActive] = useState<boolean>(false);
  
  // Active inventory state
  const [countItems, setCountItems] = useState<CountItem[]>([]);
  const [barcodeInput, setBarcodeInput] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Extract unique categories from products
  const categories = useMemo(() => {
    const list = products.map(p => p.category);
    return ['All', ...Array.from(new Set(list))];
  }, [products]);

  // Get active items if inventory is started
  const handleStartInventory = () => {
    // Filter products based on inventory type and parameters
    let filteredProducts = products.filter(p => p.status === 'Active');

    if (inventoryType === 'category') {
      if (selectedCategory !== 'All') {
        filteredProducts = filteredProducts.filter(p => p.category === selectedCategory);
      }
    } else if (inventoryType === 'critical') {
      // Products where stock is less than or equal to minStock
      filteredProducts = filteredProducts.filter(p => {
        const stock = p.storeStocks[selectedStoreId] ?? 0;
        return stock <= p.minStock;
      });
    } else if (inventoryType === 'high_value') {
      // Top 25% most expensive products
      const sorted = [...filteredProducts].sort((a, b) => b.sellPrice - a.sellPrice);
      const count = Math.max(1, Math.ceil(sorted.length * 0.25));
      filteredProducts = sorted.slice(0, count);
    }

    if (filteredProducts.length === 0) {
      alert('Nenhum produto correspondente encontrado para este critério.');
      return;
    }

    const items: CountItem[] = filteredProducts.map(p => ({
      product: p,
      systemQty: p.storeStocks[selectedStoreId] ?? 0,
      physicalQty: p.storeStocks[selectedStoreId] ?? 0 // Initialize physical quantity to match system to make editing convenient, but allow user to clear/adjust
    }));

    setCountItems(items);
    setIsInventoryActive(true);
    setSuccessMessage(null);

    if (onAddNotification) {
      onAddNotification(
        'System',
        'Inventário Cíclico Iniciado',
        `Iniciada contagem programada para ${items.length} produtos da filial ${activeStore.name}.`
      );
    }
  };

  // Simulating barcode scanner
  const handleBarcodeScan = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!barcodeInput.trim()) return;

    const query = barcodeInput.trim().toLowerCase();
    
    // Find item by barcode, qrCode, code or sku
    const index = countItems.findIndex(item => 
      item.product.barcode.toLowerCase() === query ||
      item.product.sku.toLowerCase() === query ||
      item.product.code.toLowerCase() === query
    );

    if (index !== -1) {
      // Found in the active count! Increment the count by 1
      const updated = [...countItems];
      updated[index].physicalQty += 1;
      setCountItems(updated);
      setBarcodeInput('');
      
      // Temporary highlight/scroll effect can be triggered
      if (onAddNotification) {
        onAddNotification(
          'Stock',
          'Produto Escaneado',
          `Leitor registou +1 unidade de ${updated[index].product.name}.`
        );
      }
    } else {
      // Check if product exists in catalog but not in current count scope
      const globalProd = products.find(p => 
        p.barcode.toLowerCase() === query ||
        p.sku.toLowerCase() === query ||
        p.code.toLowerCase() === query
      );

      if (globalProd) {
        // Offer to append the product to the active count
        if (window.confirm(`Produto "${globalProd.name}" existe no catálogo, mas não está no lote de contagem atual. Deseja adicioná-lo ao inventário em curso?`)) {
          setCountItems(prev => [
            ...prev,
            {
              product: globalProd,
              systemQty: globalProd.storeStocks[selectedStoreId] ?? 0,
              physicalQty: 1
            }
          ]);
          setBarcodeInput('');
        }
      } else {
        alert(`Nenhum produto correspondente ao código "${barcodeInput}" foi encontrado no sistema.`);
      }
    }
  };

  const handleUpdatePhysicalQty = (index: number, val: number) => {
    const updated = [...countItems];
    updated[index].physicalQty = Math.max(0, val);
    setCountItems(updated);
  };

  const handleCancelInventory = () => {
    if (window.confirm('Tem a certeza que deseja cancelar o inventário em curso? Todas as contagens físicas atuais serão descartadas.')) {
      setIsInventoryActive(false);
      setCountItems([]);
      setSuccessMessage(null);
    }
  };

  const handleReconcileInventory = () => {
    if (countItems.length === 0) return;

    // Filter to items that have discrepancies to construct the audit log and notification
    const modifiedItems = countItems.filter(item => item.physicalQty !== item.systemQty);

    // Apply the updates
    countItems.forEach(item => {
      onUpdateProductStock(item.product.id, selectedStoreId, item.physicalQty);
    });

    const summaryText = `Inventário Cíclico concluído para a filial ${activeStore.name}. Ajustados ${modifiedItems.length} de ${countItems.length} produtos.`;

    if (onAddAuditLog) {
      onAddAuditLog(
        'INVENTARIO_CICLICO',
        `${summaryText} Detalhes: ` + modifiedItems.map(item => 
          `${item.product.sku} (Sistema: ${item.systemQty} un | Físico: ${item.physicalQty} un | Dif: ${item.physicalQty - item.systemQty})`
        ).join(', ')
      );
    }

    if (onAddNotification) {
      onAddNotification(
        'Stock',
        'Inventário Conciliado',
        `Acerto de stock concluído com sucesso para a filial ${activeStore.name}. ${modifiedItems.length} divergências sanadas.`
      );
    }

    setSuccessMessage(`Inventário conciliado com sucesso! ${modifiedItems.length} divergências corrigidas.`);
    setIsInventoryActive(false);
    setCountItems([]);
  };

  // Quick statistics for active list
  const activeStats = useMemo(() => {
    if (!isInventoryActive || countItems.length === 0) return { matched: 0, missing: 0, surplus: 0, totalValueDiff: 0 };
    
    let matched = 0;
    let missing = 0;
    let surplus = 0;
    let totalValueDiff = 0;

    countItems.forEach(item => {
      const diff = item.physicalQty - item.systemQty;
      if (diff === 0) matched++;
      else if (diff < 0) {
        missing++;
        totalValueDiff += Math.abs(diff) * item.product.costPrice;
      }
      else {
        surplus++;
        totalValueDiff -= Math.abs(diff) * item.product.costPrice; // negative loss = gain
      }
    });

    return { matched, missing, surplus, totalValueDiff };
  }, [countItems, isInventoryActive]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Inventário Cíclico</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Controlo de stock contínuo e rotativo por amostragem para assegurar a acuidade do inventário físico e contabilidade.
          </p>
        </div>

        {/* Store Selection */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Filial de Contagem:</span>
          <select
            disabled={isInventoryActive}
            value={selectedStoreId}
            onChange={(e) => {
              setSelectedStoreId(e.target.value);
              setSuccessMessage(null);
            }}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-950 dark:focus:ring-white shadow-sm disabled:opacity-60"
          >
            {stores.map(st => (
              <option key={st.id} value={st.id}>
                {st.name} ({st.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Success Notification Alert */}
      {successMessage && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-850 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-300 text-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-md">
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}

      {/* Method description and informational widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main Informative Widget (Objetivos) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <ClipboardCheck className="h-5 w-5" />
            <h3 className="font-sans font-bold text-sm">Objetivos do Processo</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
            <li className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
              <span><strong>Acuracidade Máxima:</strong> Garantir que o sistema e o armazém físico estão 100% sintonizados.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
              <span><strong>Detetar Divergências:</strong> Identificar perdas, quebras de stock, extravios ou erros operacionais.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
              <span><strong>Evitar Paragens:</strong> Executar sem necessidade de congelar a faturação global da empresa.</span>
            </li>
          </ul>
        </div>

        {/* Selection Rules (Como funciona) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-[#009EE0]">
            <Layers className="h-5 w-5" />
            <h3 className="font-sans font-bold text-sm">Métodos de Seleção</h3>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
            <li className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#009EE0] mt-1.5 shrink-0"></span>
              <span><strong>Amostragem Categorial:</strong> Auditoria focada numa só família de produtos em rotação.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#009EE0] mt-1.5 shrink-0"></span>
              <span><strong>Artigos Críticos:</strong> Monitorização apertada para produtos que estão abaixo do stock mínimo.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#009EE0] mt-1.5 shrink-0"></span>
              <span><strong>Curva ABC (Alto Valor):</strong> Foco prioritário nos artigos de maior impacto financeiro.</span>
            </li>
          </ul>
        </div>

        {/* Dynamic statistics when active */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-3">
              <Sparkles className="h-5 w-5" />
              <h3 className="font-sans font-bold text-sm">Status da Contagem</h3>
            </div>
            
            {isInventoryActive ? (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Produtos a auditar:</span>
                  <strong className="text-slate-800 dark:text-slate-200">{countItems.length}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sincronizados (Sem diferença):</span>
                  <strong className="text-emerald-600">{activeStats.matched}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Com falta (Físico &lt; Sistema):</span>
                  <strong className="text-amber-600">{activeStats.missing}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Com excesso (Físico &gt; Sistema):</span>
                  <strong className="text-blue-600">{activeStats.surplus}</strong>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                Nenhum inventário cíclico ativo no momento. Configure os critérios ao lado e clique em iniciar.
              </p>
            )}
          </div>

          {isInventoryActive && activeStats.totalValueDiff !== 0 && (
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-3 flex justify-between items-baseline text-xs">
              <span className="text-slate-400">Diferença Financeira:</span>
              <strong className={`font-mono font-bold ${activeStats.totalValueDiff > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                {activeStats.totalValueDiff > 0 ? '-' : '+'} {Math.abs(activeStats.totalValueDiff).toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
              </strong>
            </div>
          )}
        </div>

      </div>

      {/* Main Workspace layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Creator & Barcode simulator (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Creator panel */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-5">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-indigo-500" />
              Criar Inventário Rotativo / Cíclico
            </h3>

            <div className="space-y-4">
              {/* Inventory Type Select */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Tipo de Inventário</label>
                <select
                  disabled={isInventoryActive}
                  value={inventoryType}
                  onChange={(e) => setInventoryType(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 dark:focus:ring-white dark:text-white"
                >
                  <option value="category">Inventário por Categoria (Amostragem)</option>
                  <option value="critical">Produtos Críticos (Abaixo de Stock Mínimo)</option>
                  <option value="high_value">Produtos de Alto Valor (Top 25% Curva ABC)</option>
                </select>
              </div>

              {/* Category Filter - only relevant if "category" is chosen */}
              {inventoryType === 'category' && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Filtrar Categoria</label>
                  <select
                    disabled={isInventoryActive}
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 dark:focus:ring-white dark:text-white"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat === 'All' ? 'Todas as Categorias' : cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Start Counting button */}
              {!isInventoryActive ? (
                <button
                  type="button"
                  onClick={handleStartInventory}
                  className="w-full bg-[#009EE0] hover:bg-[#008bc5] text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  <Play className="h-4 w-4 shrink-0 fill-current" />
                  Iniciar Inventário
                </button>
              ) : (
                <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-lg border border-indigo-100 dark:border-indigo-900/60 text-xs text-indigo-700 dark:text-indigo-400 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Inventário em Curso</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    A contagem física de produtos da filial correspondente está ativa. Utilize a tabela ou o simulador de código de barras para atualizar as existências.
                  </p>
                </div>
              )}
            </div>

          </div>

          {/* Barcode / Scanner Simulator */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Barcode className="h-4 w-4 text-emerald-500" />
              Simulador de Coletor de Dados
            </h3>
            
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Simular Código Lido (Leitor Laser / Câmera). Ao ler um código válido que faz parte da contagem ativa, a quantidade física será incrementada automaticamente (+1).
            </p>

            <form onSubmit={handleBarcodeScan} className="flex gap-2">
              <input
                type="text"
                disabled={!isInventoryActive}
                placeholder={isInventoryActive ? "Cole/Escreva o Código..." : "Inicie o inventário primeiro..."}
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                className="w-full border rounded-lg px-3 py-1.5 text-xs dark:bg-slate-900 dark:border-slate-800 dark:text-white font-mono placeholder-slate-400 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!isInventoryActive}
                className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-950 text-white font-bold text-xs px-4 py-1.5 rounded-lg transition disabled:opacity-60 cursor-pointer shrink-0"
              >
                Ler
              </button>
            </form>

            {/* Practical list of barcodes for easy clicking/testing during simulation */}
            {isInventoryActive && countItems.length > 0 && (
              <div className="space-y-1.5 pt-2">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Simular Toque/Leitura de Códigos Rápidos:</span>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1 bg-slate-50 dark:bg-slate-850 rounded border">
                  {countItems.slice(0, 10).map(item => (
                    <button
                      key={item.product.id}
                      type="button"
                      onClick={() => {
                        setBarcodeInput(item.product.barcode);
                      }}
                      className="text-[9px] font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border text-slate-600 dark:text-slate-300 transition shrink-0 cursor-pointer"
                    >
                      {item.product.sku} ({item.product.barcode})
                    </button>
                  ))}
                  {countItems.length > 10 && (
                    <span className="text-[9px] text-slate-400 italic pt-0.5 px-1">+{countItems.length - 10} mais...</span>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Physical Count list and Reconcile Form (8 Cols) */}
        <div className="lg:col-span-8">
          
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            
            {/* Header of Table */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/60">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-slate-400" />
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                  Contagem e Ajuste de Diferenças
                </h3>
              </div>
              
              <div>
                {isInventoryActive ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/80 rounded-full">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    ATIVO (CONTAGEM)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full">
                    INATIVO
                  </span>
                )}
              </div>
            </div>

            {/* List and Table Grid */}
            <div className="p-0 overflow-x-auto">
              {!isInventoryActive ? (
                <div className="p-12 text-center space-y-4">
                  <div className="mx-auto h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-500">
                    <ClipboardCheck className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <strong className="text-sm font-semibold text-slate-900 dark:text-white block">Aguardando Início</strong>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                      Selecione a filial de contagem, configure o filtro e clique em <strong>Iniciar Inventário</strong> no painel esquerdo para carregar o lote de contagem física.
                    </p>
                  </div>
                </div>
              ) : (
                <table className="w-full text-left border-collapse min-w-[550px]">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider bg-slate-50/50 dark:bg-slate-900/30">
                      <th className="py-3 px-4">Produto</th>
                      <th className="py-3 px-4 text-center">Sistema</th>
                      <th className="py-3 px-4 text-center">Física (Contada)</th>
                      <th className="py-3 px-4 text-center">Diferença</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {countItems.map((item, idx) => {
                      const diff = item.physicalQty - item.systemQty;
                      
                      return (
                        <tr key={item.product.id} className="hover:bg-slate-55/30 dark:hover:bg-slate-850/20 transition">
                          {/* Product Info */}
                          <td className="py-3 px-4 flex items-start gap-2.5">
                            <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-1.5 border dark:border-slate-700 shrink-0">
                              <Package className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                            </div>
                            <div className="space-y-0.5">
                              <strong className="font-semibold text-slate-800 dark:text-white block line-clamp-1">
                                {item.product.name}
                              </strong>
                              <div className="flex items-center gap-1.5 font-mono text-[9px] text-slate-400 dark:text-slate-500">
                                <span>SKU: {item.product.sku}</span>
                                <span>•</span>
                                <span className="flex items-center gap-0.5"><Barcode className="h-2.5 w-2.5" /> {item.product.barcode}</span>
                              </div>
                            </div>
                          </td>

                          {/* System Stock */}
                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-700 dark:text-slate-300">
                            {item.systemQty} {item.product.unit}
                          </td>

                          {/* Physical Count edit */}
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleUpdatePhysicalQty(idx, item.physicalQty - 1)}
                                className="h-6 w-6 rounded border bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-xs flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer select-none"
                              >
                                -
                              </button>
                              
                              <input
                                type="number"
                                min="0"
                                value={item.physicalQty}
                                onChange={(e) => handleUpdatePhysicalQty(idx, Number(e.target.value))}
                                className="w-16 text-center border rounded py-0.5 px-1 text-xs dark:bg-slate-950 dark:border-slate-800 dark:text-white font-mono font-bold focus:outline-none"
                              />

                              <button
                                type="button"
                                onClick={() => handleUpdatePhysicalQty(idx, item.physicalQty + 1)}
                                className="h-6 w-6 rounded border bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-xs flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer select-none"
                              >
                                +
                              </button>
                            </div>
                          </td>

                          {/* Difference Badge */}
                          <td className="py-3 px-4 text-center">
                            {diff === 0 ? (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-full">
                                <CheckCircle2 className="h-3 w-3" /> OK
                              </span>
                            ) : diff < 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-full font-mono">
                                <TrendingDown className="h-3 w-3 text-amber-500" /> {diff}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-full font-mono">
                                <TrendingUp className="h-3 w-3 text-indigo-500" /> +{diff}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Bottom Actions footer */}
            {isInventoryActive && (
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans leading-normal">
                  * Verifique se todas as posições foram auditadas e reconciliadas com o sistema antes de submeter o lote de acerto.
                </p>
                <div className="flex gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCancelInventory}
                    className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 rounded-lg transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleReconcileInventory}
                    className="bg-[#009EE0] hover:bg-[#0089c2] text-white font-bold text-xs px-4 py-2 rounded-lg transition cursor-pointer shadow-sm flex items-center gap-1"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Submeter & Conciliar Estoque
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
