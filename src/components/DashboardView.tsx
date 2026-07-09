/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  RefreshCw, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Clock, 
  Building2, 
  FileText, 
  Cpu, 
  Layers 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Product, DocumentNote, StoreTransfer, AIAlert, PurchaseRequest } from '../types';

interface DashboardViewProps {
  products: Product[];
  notes: DocumentNote[];
  transfers: StoreTransfer[];
  purchases: PurchaseRequest[];
  alerts: AIAlert[];
  onNavigate: (view: string) => void;
}

export default function DashboardView({ 
  products, 
  notes, 
  transfers, 
  purchases, 
  alerts,
  onNavigate 
}: DashboardViewProps) {
  
  // Calculate total units in stock
  const totalUnitsInStock = products.reduce((acc, p) => {
    const totalStock = Object.values(p.storeStocks).reduce((sum, qty) => sum + qty, 0);
    return acc + totalStock;
  }, 0);

  // Calculate product outflows (outflows from completed/executed Saída notes)
  const productOutflows: { [pId: string]: number } = {};
  products.forEach(p => {
    productOutflows[p.id] = 0;
  });

  notes.forEach(note => {
    if (note.type === 'Saída' && (note.status === 'Completed' || note.status === 'Executed' || note.status === 'Approved')) {
      note.items.forEach(item => {
        if (productOutflows[item.productId] !== undefined) {
          productOutflows[item.productId] += (item.quantityExecuted || item.quantity || 0);
        } else {
          productOutflows[item.productId] = (item.quantityExecuted || item.quantity || 0);
        }
      });
    }
  });

  // Sort products based on outflows
  const sortedByOutflow = [...products].sort((a, b) => productOutflows[b.id] - productOutflows[a.id]);
  
  const highestOutflow = sortedByOutflow[0];
  const highestOutflowQty = highestOutflow ? productOutflows[highestOutflow.id] : 0;

  const lowestOutflow = sortedByOutflow[sortedByOutflow.length - 1];
  const lowestOutflowQty = lowestOutflow ? productOutflows[lowestOutflow.id] : 0;

  // Total products count
  const totalProductsCount = products.length;

  // Products below minimum stock (aggregate across all stores or average)
  const lowStockProducts = products.filter(p => {
    const totalStock = Object.values(p.storeStocks).reduce((sum, qty) => sum + qty, 0);
    return totalStock < p.minStock;
  });

  // Out of stock in at least one store
  const outOfStockInAnyStore = products.filter(p => 
    Object.values(p.storeStocks).some(qty => qty === 0)
  );

  // Expiry alerts
  const nearExpiryProducts = products.filter(p => p.expiryDate);

  // Pending notes
  const pendingNotes = notes.filter(n => n.status === 'PendingApproval' || n.status === 'Draft');
  
  // Pending transfers
  const pendingTransfers = transfers.filter(t => t.status === 'Requested' || t.status === 'Approved' || t.status === 'Picking');

  // Pending purchases
  const pendingPurchases = purchases.filter(p => p.status === 'PendingApproval' || p.status === 'Approved');

  // Chart Data: Stock Inflow vs Outflow over last few days
  const movementChartData = [
    { name: 'Seg', Entradas: 45, Saídas: 30 },
    { name: 'Ter', Entradas: 80, Saídas: 55 },
    { name: 'Qua', Entradas: 65, Saídas: 70 },
    { name: 'Qui', Entradas: 120, Saídas: 85 },
    { name: 'Sex', Entradas: 95, Saídas: 60 },
    { name: 'Sáb', Entradas: 30, Saídas: 40 },
    { name: 'Dom', Entradas: 10, Saídas: 15 },
  ];

  // Stock evolution chart data (simulated monthly units)
  const stockEvolutionData = [
    { name: 'Jan', Unidades: Math.round(totalUnitsInStock * 0.85) },
    { name: 'Fev', Unidades: Math.round(totalUnitsInStock * 0.88) },
    { name: 'Mar', Unidades: Math.round(totalUnitsInStock * 0.94) },
    { name: 'Abr', Unidades: Math.round(totalUnitsInStock * 0.91) },
    { name: 'Mai', Unidades: Math.round(totalUnitsInStock * 0.98) },
    { name: 'Jun', Unidades: totalUnitsInStock },
  ];

  // Category distribution data
  const categories = products.reduce((acc: { [key: string]: number }, p) => {
    acc[p.category] = (acc[p.category] || 0) + Object.values(p.storeStocks).reduce((sum, qty) => sum + qty, 0);
    return acc;
  }, {});

  const categoryPieData = Object.keys(categories).map(cat => ({
    name: cat,
    value: categories[cat]
  }));

  const COLORS = ['#0f172a', '#2563eb', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Dashboard Executivo</h1>
          <p className="text-sm text-slate-500">Controlo integrado em tempo real para múltiplos armazéns e filiais.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 border border-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Sistema Conectado
          </span>
          <span className="text-xs font-mono text-slate-400 bg-slate-50 px-2.5 py-1.5 rounded-md border border-slate-100">
            UTC: 2026-07-02
          </span>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* KPI 1: Highest Output Product */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm hover:border-slate-300 transition duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Maior Saída</span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700 border border-emerald-100">
              <ArrowUpRight className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-display text-lg font-bold text-slate-900 truncate" title={highestOutflow && highestOutflowQty > 0 ? highestOutflow.name : 'Nenhum fluxo'}>
              {highestOutflow && highestOutflowQty > 0 ? highestOutflow.sku : 'Nenhum'}
            </h3>
            <p className="text-[10px] font-medium text-slate-400 truncate mt-0.5" title={highestOutflow && highestOutflowQty > 0 ? highestOutflow.name : ''}>
              {highestOutflow && highestOutflowQty > 0 ? highestOutflow.name : 'Nenhum fluxo registrado'}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Total de <span className="font-semibold text-emerald-600">{highestOutflowQty}</span> unidades
            </p>
          </div>
        </div>

        {/* KPI 2: Lowest Output Product */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm hover:border-slate-300 transition duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Menor Saída</span>
            <div className="rounded-lg bg-rose-50 p-2 text-rose-700 border border-rose-100">
              <ArrowDownLeft className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-display text-lg font-bold text-slate-900 truncate" title={lowestOutflow ? lowestOutflow.name : 'Nenhum fluxo'}>
              {lowestOutflow ? lowestOutflow.sku : 'Nenhum'}
            </h3>
            <p className="text-[10px] font-medium text-slate-400 truncate mt-0.5" title={lowestOutflow ? lowestOutflow.name : ''}>
              {lowestOutflow ? lowestOutflow.name : 'Nenhum fluxo registrado'}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Total de <span className="font-semibold text-rose-600">{lowestOutflowQty}</span> unidades
            </p>
          </div>
        </div>

        {/* KPI 3: Total Items */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm hover:border-slate-300 transition duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Produtos Cadastrados</span>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-700 border border-blue-100">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-display text-2xl font-bold text-slate-900">{totalProductsCount}</h3>
            <p className="mt-1 text-xs text-slate-500">
              Totalizando <span className="font-mono text-slate-700 font-semibold">{products.reduce((sum, p) => sum + Object.values(p.storeStocks).reduce((a, b) => a + b, 0), 0)}</span> unidades físicas em estoque
            </p>
          </div>
        </div>

        {/* KPI 4: Stock alerts */}
        <div className={`rounded-xl border p-6 shadow-sm transition duration-200 ${
          lowStockProducts.length > 0 
            ? 'border-amber-200 bg-amber-50/40 hover:border-amber-300' 
            : 'border-slate-200/80 bg-white hover:border-slate-300'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Ruptura / Estoque Mínimo</span>
            <div className={`rounded-lg p-2 ${
              lowStockProducts.length > 0 
                ? 'bg-amber-100 text-amber-800' 
                : 'bg-slate-100 text-slate-700'
            }`}>
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-display text-2xl font-bold text-slate-900">
              {lowStockProducts.length} <span className="text-sm font-normal text-slate-500">produtos</span>
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {outOfStockInAnyStore.length > 0 
                ? `${outOfStockInAnyStore.length} produtos zerados em alguma loja` 
                : 'Sem produtos completamente esgotados'}
            </p>
          </div>
        </div>

        {/* KPI 5: Pending Operations */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm hover:border-slate-300 transition duration-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Operações Pendentes</span>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-700 border border-indigo-100">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="font-display text-2xl font-bold text-slate-900">
              {pendingNotes.length + pendingTransfers.length + pendingPurchases.length}
            </h3>
            <p className="mt-1 text-xs text-slate-500 flex flex-wrap gap-x-2">
              <span>{pendingNotes.length} Notas</span>•
              <span>{pendingTransfers.length} Transf.</span>•
              <span>{pendingPurchases.length} Compras</span>
            </p>
          </div>
        </div>
      </div>

      {/* AI Smart Summary Alert Box */}
      {alerts.length > 0 && (
        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-blue-100 p-2.5 text-blue-800 border border-blue-200">
              <Cpu className="h-5 w-5 animate-pulse" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-blue-900 text-sm">Painel de Recomendações de Inteligência Artificial</h4>
                <button 
                  onClick={() => onNavigate('AI')} 
                  className="text-xs font-bold text-blue-700 hover:text-blue-900 transition flex items-center gap-1"
                >
                  Ver Recomendações Completas →
                </button>
              </div>
              <p className="text-xs text-blue-700/90 leading-relaxed">
                A IA detetou <strong>{alerts.length} alertas inteligentes</strong> para otimização de custos e escoamento. 
                Risco crítico de stockout para <span className="font-medium text-blue-950">Zebra T-1000</span> na filial do Porto e sugestão de compra automatizada para <span className="font-medium text-blue-950">Acoplador Hidráulico</span> em Lisboa.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Stock Unit Volume Evolution */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-slate-900">Evolução do Volume do Estoque</h3>
              <p className="text-xs text-slate-500">Evolução das unidades físicas em estoque nos últimos 6 meses</p>
            </div>
            <span className="rounded-md bg-slate-50 border border-slate-100 px-2 py-1 text-xs font-mono text-slate-600">
              Total: {totalUnitsInStock} un
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stockEvolutionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  formatter={(value: any) => [`${value} un`, 'Quantidade']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', border: 'none', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="Unidades" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Daily flows */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-slate-900">Movimentações Diárias</h3>
              <p className="text-xs text-slate-500">Entradas vs. Saídas de mercadoria no ciclo semanal atual</p>
            </div>
            <div className="flex gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-blue-600">
                <span className="h-2 w-2 rounded-full bg-blue-600"></span> Entradas
              </span>
              <span className="flex items-center gap-1.5 text-slate-800">
                <span className="h-2 w-2 rounded-full bg-slate-800"></span> Saídas
              </span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={movementChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', border: 'none', fontSize: '12px' }}
                />
                <Bar dataKey="Entradas" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Saídas" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Executive Overview List & Category Share */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Share Recharts Pie */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-semibold text-slate-900">Participação por Categoria</h3>
            <p className="text-xs text-slate-500">Distribuição física das unidades em estoque</p>
          </div>
          <div className="h-44 w-full relative flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '6px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
              <span className="text-xl font-bold text-slate-800">
                {products.reduce((acc, p) => acc + Object.values(p.storeStocks).reduce((a, b) => a + b, 0), 0)}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400">Unidades</span>
            </div>
          </div>
          <div className="space-y-1.5 text-xs text-slate-600">
            {categoryPieData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  {item.name}
                </span>
                <span className="font-mono font-medium text-slate-800">{item.value} un</span>
              </div>
            ))}
          </div>
        </div>

        {/* High Priority Actions */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display font-semibold text-slate-900">Ações Operacionais Urgentes</h3>
              <p className="text-xs text-slate-500">Documentos e fluxos que exigem validação executiva</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {pendingNotes.length + pendingTransfers.length} Pendentes
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {/* Notas Pendentes */}
            {notes.filter(n => n.status === 'PendingApproval').map(note => (
              <div key={note.id} className="flex items-center justify-between py-3 hover:bg-slate-50/50 px-2 rounded-lg transition">
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg p-2 ${
                    note.type === 'Entrada' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                  }`}>
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                      {note.code}
                      <span className="text-[10px] text-slate-400 font-normal">({note.type})</span>
                    </h4>
                    <p className="text-[10px] text-slate-500">
                      Emitido por: <strong className="text-slate-600">{note.responsible}</strong> • Origem/Destino: <strong className="text-slate-600">{note.entityName}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    {note.items.reduce((s, i) => s + i.quantity, 0)} un
                  </span>
                  <button 
                    onClick={() => onNavigate('Notes')} 
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Aprovar
                  </button>
                </div>
              </div>
            ))}

            {/* Transferências Pendentes */}
            {transfers.filter(t => t.status === 'Requested').map(transfer => (
              <div key={transfer.id} className="flex items-center justify-between py-3 hover:bg-slate-50/50 px-2 rounded-lg transition">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-50 text-blue-700 p-2">
                    <RefreshCw className="h-4 w-4 animate-spin-slow" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800">
                      {transfer.code} <span className="text-[10px] text-slate-400 font-normal">(Transferência)</span>
                    </h4>
                    <p className="text-[10px] text-slate-500">
                      De: <strong className="text-slate-600">Lisboa</strong> → Para: <strong className="text-slate-600">Porto</strong> • Solicitado por: <strong className="text-slate-600">{transfer.requestedBy}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    {transfer.items.reduce((s, i) => s + i.quantityRequested, 0)} itens
                  </span>
                  <button 
                    onClick={() => onNavigate('Transfers')} 
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Analisar
                  </button>
                </div>
              </div>
            ))}

            {/* Compras Pendentes */}
            {purchases.filter(p => p.status === 'PendingApproval').map(pur => (
              <div key={pur.id} className="flex items-center justify-between py-3 hover:bg-slate-50/50 px-2 rounded-lg transition">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-amber-50 text-amber-700 p-2">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-800">
                      {pur.code} <span className="text-[10px] text-slate-400 font-normal">(Pedido de Compra)</span>
                    </h4>
                    <p className="text-[10px] text-slate-500">
                      Requisitante: <strong className="text-slate-600">{pur.requestedBy}</strong> • Itens: <strong className="text-slate-600">{pur.items.length}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    {pur.items.reduce((s, i) => s + i.quantity, 0)} un
                  </span>
                  <button 
                    onClick={() => onNavigate('Purchases')} 
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Aprovar
                  </button>
                </div>
              </div>
            ))}

            {notes.filter(n => n.status === 'PendingApproval').length === 0 &&
             transfers.filter(t => t.status === 'Requested').length === 0 &&
             purchases.filter(p => p.status === 'PendingApproval').length === 0 && (
              <div className="py-8 text-center text-xs text-slate-400">
                Sem tarefas pendentes de aprovação no momento. Ótimo trabalho!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
