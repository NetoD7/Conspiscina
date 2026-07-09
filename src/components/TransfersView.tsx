/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  RefreshCw, 
  Plus, 
  ArrowRight, 
  Truck, 
  CheckCircle, 
  XCircle, 
  Search, 
  User, 
  Clock, 
  PackageCheck, 
  MapPin, 
  Calendar 
} from 'lucide-react';
import { StoreTransfer, Store, Product, UserRole } from '../types';

interface TransfersViewProps {
  transfers: StoreTransfer[];
  stores: Store[];
  products: Product[];
  currentUserRole: UserRole;
  currentUserName: string;
  onAddTransfer: (transfer: StoreTransfer) => void;
  onUpdateTransferStatus: (transferId: string, status: StoreTransfer['status'], dispatchQtys?: { [productId: string]: number }, receiveQtys?: { [productId: string]: number }) => void;
}

export default function TransfersView({
  transfers,
  stores,
  products,
  currentUserRole,
  currentUserName,
  onAddTransfer,
  onUpdateTransferStatus
}: TransfersViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTransfer, setSelectedTransfer] = useState<StoreTransfer | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Form states
  const [formFromStore, setFormFromStore] = useState(stores[0]?.id || '');
  const [formToStore, setFormToStore] = useState(stores[1]?.id || '');
  const [formItems, setFormItems] = useState<{ productId: string; qty: number }[]>([]);
  const [tempProductId, setTempProductId] = useState('');
  const [tempQty, setTempQty] = useState(1);

  // Dispatch/Receive temp counters
  const [dispatchQtys, setDispatchQtys] = useState<{ [pId: string]: number }>({});
  const [receiveQtys, setReceiveQtys] = useState<{ [pId: string]: number }>({});

  const handleAddItemToForm = () => {
    if (!tempProductId) return;
    if (formItems.find(i => i.productId === tempProductId)) {
      alert('Produto já adicionado.');
      return;
    }
    const prod = products.find(p => p.id === tempProductId);
    if (!prod) return;

    // Check if origin store has enough stock
    const availableStock = prod.storeStocks[formFromStore] ?? 0;
    if (availableStock < tempQty) {
      alert(`Quantidade indisponível no estoque de origem (Estoque atual em ${stores.find(s => s.id === formFromStore)?.name}: ${availableStock}).`);
      return;
    }

    setFormItems([...formItems, { productId: tempProductId, qty: tempQty }]);
    setTempProductId('');
    setTempQty(1);
  };

  const handleRemoveItemFromForm = (pId: string) => {
    setFormItems(formItems.filter(i => i.productId !== pId));
  };

  const handleSubmitTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (formFromStore === formToStore) {
      alert('As lojas de origem e destino devem ser diferentes.');
      return;
    }
    if (formItems.length === 0) {
      alert('Adicione pelo menos um produto para transferência.');
      return;
    }

    const newTransfer: StoreTransfer = {
      id: `tr-${Date.now()}`,
      code: `TR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      requestDate: new Date().toISOString(),
      fromStoreId: formFromStore,
      toStoreId: formToStore,
      items: formItems.map(item => {
        const prod = products.find(p => p.id === item.productId)!;
        return {
          productId: item.productId,
          productName: prod.name,
          sku: prod.sku,
          quantityRequested: item.qty,
          quantityDispatched: 0,
          quantityReceived: 0
        };
      }),
      status: 'Requested',
      requestedBy: currentUserName
    };

    onAddTransfer(newTransfer);
    setIsCreating(false);
    setSelectedTransfer(newTransfer);
    setFormItems([]);
  };

  const startDispatching = (tr: StoreTransfer) => {
    const qtys: { [pId: string]: number } = {};
    tr.items.forEach(item => {
      qtys[item.productId] = item.quantityRequested; // Default to full request
    });
    setDispatchQtys(qtys);
  };

  const startReceiving = (tr: StoreTransfer) => {
    const qtys: { [pId: string]: number } = {};
    tr.items.forEach(item => {
      qtys[item.productId] = item.quantityDispatched; // Default to full dispatch
    });
    setReceiveQtys(qtys);
  };

  const getStatusBadge = (status: StoreTransfer['status']) => {
    switch (status) {
      case 'Requested': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Approved': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Picking': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Dispatched': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Received': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Cancelled': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusName = (status: StoreTransfer['status']) => {
    switch (status) {
      case 'Requested': return 'Solicitado';
      case 'Approved': return 'Aprovado';
      case 'Picking': return 'Em Separação';
      case 'Dispatched': return 'Em Trânsito / Expedido';
      case 'Received': return 'Recebido e Concluído';
      case 'Cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const filteredTransfers = transfers.filter(tr => {
    const fromStore = stores.find(s => s.id === tr.fromStoreId)?.name.toLowerCase() || '';
    const toStore = stores.find(s => s.id === tr.toStoreId)?.name.toLowerCase() || '';
    const term = searchTerm.toLowerCase();
    return tr.code.toLowerCase().includes(term) || fromStore.includes(term) || toStore.includes(term) || tr.requestedBy.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Transferências entre Lojas</h1>
          <p className="text-sm text-slate-500">Reequilíbrio e movimentação de estoque com rastreabilidade em tempo real.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)} 
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 transition flex items-center gap-2 shadow-sm"
        >
          <Plus className="h-4 w-4" /> Solicitar Transferência
        </button>
      </div>

      {/* Search filter */}
      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input 
          type="text" 
          placeholder="Pesquisar por Código, Filiais..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-lg border border-slate-200 pl-9 pr-4 py-2 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white shadow-sm"
        />
      </div>

      {/* Creating Form */}
      {isCreating && (
        <form onSubmit={handleSubmitTransfer} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <h3 className="font-display font-bold text-slate-900 text-lg flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-slate-700" /> Nova Solicitação de Transferência
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Loja de Origem (Saída de Estoque)</label>
              <select 
                value={formFromStore} 
                onChange={(e) => {
                  setFormFromStore(e.target.value);
                  setFormItems([]); // Reset items as stock availability changes
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 bg-slate-50"
              >
                {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Loja de Destino (Entrada de Estoque)</label>
              <select 
                value={formToStore} 
                onChange={(e) => setFormToStore(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 bg-slate-50"
              >
                {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>

          {/* Add product to transfer */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase text-slate-700">Escolher Produtos para Transferência</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Produto</label>
                <select 
                  value={tempProductId} 
                  onChange={(e) => setTempProductId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none"
                >
                  <option value="">-- Selecione o Produto --</option>
                  {products.map(p => {
                    const originStock = p.storeStocks[formFromStore] ?? 0;
                    return (
                      <option key={p.id} value={p.id} disabled={originStock === 0}>
                        {p.sku} | {p.name} (Disponível na Origem: {originStock} {p.unit})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex gap-2">
                <div className="w-24">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Quantidade</label>
                  <input 
                    type="number" 
                    min="1"
                    value={tempQty}
                    onChange={(e) => setTempQty(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none"
                  />
                </div>
                <button 
                  type="button" 
                  onClick={handleAddItemToForm}
                  className="flex-1 bg-slate-900 text-white text-xs font-bold py-2 rounded-lg hover:bg-slate-800 transition self-end"
                >
                  Adicionar
                </button>
              </div>
            </div>
          </div>

          {/* Selected items table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase text-slate-700">Tabela de Itens para Transferência</h4>
            {formItems.length === 0 ? (
              <div className="border border-dashed border-slate-200 rounded-lg py-8 text-center text-xs text-slate-400 bg-slate-50/20">
                Adicione produtos usando o painel acima.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="p-3">SKU</th>
                      <th className="p-3">Produto</th>
                      <th className="p-3 text-center">Quant. Transferida</th>
                      <th className="p-3 text-center">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-slate-600">
                    {formItems.map(item => {
                      const prod = products.find(p => p.id === item.productId)!;
                      return (
                        <tr key={item.productId} className="hover:bg-slate-50/50">
                          <td className="p-3 font-semibold text-slate-900">{prod.sku}</td>
                          <td className="p-3 font-sans text-slate-800">{prod.name}</td>
                          <td className="p-3 text-center font-bold text-slate-900">{item.qty} {prod.unit}</td>
                          <td className="p-3 text-center">
                            <button 
                              type="button" 
                              onClick={() => handleRemoveItemFromForm(item.productId)}
                              className="text-rose-600 hover:text-rose-800 p-1"
                            >
                              Remover
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button 
              type="button" 
              onClick={() => setIsCreating(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-bold text-white hover:bg-slate-800 transition shadow-sm"
            >
              Emitir Ordem de Transferência
            </button>
          </div>
        </form>
      )}

      {/* Grid: List left, details right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Transfers list side */}
        <div className={`space-y-3 lg:col-span-5 ${selectedTransfer ? 'hidden lg:block' : 'col-span-1'}`}>
          {filteredTransfers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white py-12 text-center text-slate-400">
              <RefreshCw className="mx-auto h-8 w-8 text-slate-300 mb-2" />
              <p className="text-sm">Nenhuma transferência encontrada.</p>
            </div>
          ) : (
            filteredTransfers.map(tr => {
              const origin = stores.find(s => s.id === tr.fromStoreId)?.name.split(' ')[1] || 'Origem';
              const dest = stores.find(s => s.id === tr.toStoreId)?.name.split(' ')[1] || 'Destino';
              const itemsCount = tr.items.reduce((s, i) => s + i.quantityRequested, 0);

              return (
                <div 
                  key={tr.id}
                  onClick={() => setSelectedTransfer(tr)}
                  className={`rounded-xl border p-4 shadow-sm cursor-pointer transition flex items-center justify-between ${
                    selectedTransfer?.id === tr.id 
                      ? 'border-slate-900 bg-slate-50/50' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1.5 flex-1 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-slate-950">{tr.code}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusBadge(tr.status)}`}>
                        {getStatusName(tr.status)}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      {origin} <ArrowRight className="h-3.5 w-3.5 text-slate-400" /> {dest}
                    </p>
                    <div className="flex items-center gap-x-2 text-[10px] text-slate-400 font-mono">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(tr.requestDate).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><User className="h-3 w-3" /> {tr.requestedBy}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold font-mono text-slate-800">{itemsCount} un</span>
                    <span className="text-[9px] text-slate-400 block font-semibold uppercase mt-0.5">{tr.items.length} SKUs</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected transfer details side */}
        <div className={`lg:col-span-7 ${selectedTransfer ? 'col-span-1' : 'hidden lg:block'}`}>
          {selectedTransfer ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              {/* Header */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <button onClick={() => setSelectedTransfer(null)} className="lg:hidden text-xs font-bold text-slate-500 hover:text-slate-800 mr-1">← Voltar</button>
                    <span className="font-mono text-lg font-bold text-slate-900">{selectedTransfer.code}</span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(selectedTransfer.status)}`}>
                      {getStatusName(selectedTransfer.status)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">Solicitado em: <strong className="text-slate-700">{new Date(selectedTransfer.requestDate).toLocaleString('pt-PT')}</strong> por <strong className="text-slate-700">{selectedTransfer.requestedBy}</strong></p>
                </div>
              </div>

              {/* Physical Route Map widget */}
              <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600">
                <div className="space-y-1 max-w-[40%]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Expedição Origem</span>
                  <strong className="text-slate-900 text-sm block">{stores.find(s => s.id === selectedTransfer.fromStoreId)?.name}</strong>
                  <span className="text-slate-400 block truncate">{stores.find(s => s.id === selectedTransfer.fromStoreId)?.location}</span>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center px-4">
                  <Truck className="h-5 w-5 text-indigo-600 animate-bounce" />
                  <div className="w-full border-t border-dashed border-indigo-300 h-0 my-1 relative">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-indigo-600"></div>
                  </div>
                  <span className="font-mono text-[9px] font-bold text-indigo-600 uppercase tracking-wider">{selectedTransfer.trackingCode || 'Sem Guia Emitida'}</span>
                </div>

                <div className="space-y-1 text-right max-w-[40%]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Entrada Destino</span>
                  <strong className="text-slate-900 text-sm block">{stores.find(s => s.id === selectedTransfer.toStoreId)?.name}</strong>
                  <span className="text-slate-400 block truncate">{stores.find(s => s.id === selectedTransfer.toStoreId)?.location}</span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1">
                  <PackageCheck className="h-4 w-4" /> Artigos no Pedido de Transferência
                </h4>

                <div className="border border-slate-100 rounded-lg overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-100">
                      <tr>
                        <th className="p-3">Artigo / SKU</th>
                        <th className="p-3 text-center">Pedida</th>
                        <th className="p-3 text-center">Expedida</th>
                        <th className="p-3 text-center">Recebida</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono text-slate-600">
                      {selectedTransfer.items.map(item => (
                        <tr key={item.productId} className="hover:bg-slate-50/20">
                          <td className="p-3">
                            <span className="font-bold text-slate-900 block">{item.sku}</span>
                            <span className="font-sans text-[11px] text-slate-400 block">{item.productName}</span>
                          </td>
                          <td className="p-3 text-center font-bold text-slate-700">{item.quantityRequested} un</td>
                          <td className="p-3 text-center font-bold text-purple-700">
                            {selectedTransfer.status === 'Requested' ? '-' : `${item.quantityDispatched} un`}
                          </td>
                          <td className="p-3 text-center font-bold text-emerald-700">
                            {selectedTransfer.status === 'Received' ? `${item.quantityReceived} un` : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dynamic Action Transitions per Role/Permissions */}
              <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/60 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <h4 className="text-xs font-bold uppercase text-slate-800 flex items-center gap-1">
                    <Clock className="h-4 w-4 text-slate-500" /> Operações de Logística
                  </h4>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Ação permitida</span>
                </div>

                {/* Transitions triggers */}
                {selectedTransfer.status === 'Requested' && (
                  <div className="flex gap-2">
                    {['Admin', 'Director', 'Manager', 'Supervisor'].includes(currentUserRole) ? (
                      <>
                        <button 
                          onClick={() => {
                            onUpdateTransferStatus(selectedTransfer.id, 'Approved');
                            setSelectedTransfer(null);
                          }}
                          className="rounded-lg bg-slate-900 text-white px-4 py-1.5 text-xs font-bold hover:bg-slate-800 transition"
                        >
                          Aprovar Pedido
                        </button>
                        <button 
                          onClick={() => {
                            onUpdateTransferStatus(selectedTransfer.id, 'Cancelled');
                            setSelectedTransfer(null);
                          }}
                          className="rounded-lg border border-slate-200 bg-white text-rose-600 px-4 py-1.5 text-xs font-bold hover:bg-rose-50 transition"
                        >
                          Recusar Ordem
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">Aguardando aprovação de um supervisor de estoque.</span>
                    )}
                  </div>
                )}

                {/* Approved -> Picking */}
                {selectedTransfer.status === 'Approved' && (
                  <button 
                    onClick={() => {
                      onUpdateTransferStatus(selectedTransfer.id, 'Picking');
                      setSelectedTransfer(null);
                    }}
                    className="w-full rounded-lg bg-indigo-600 text-white py-2 text-xs font-bold hover:bg-indigo-700 transition"
                  >
                    Iniciar Recolha física em Lisboa (Picking)
                  </button>
                )}

                {/* Picking -> Dispatched */}
                {selectedTransfer.status === 'Picking' && (
                  <div className="space-y-3">
                    <span className="block text-[10px] font-bold uppercase text-slate-500">Conferir quantidades a expedir:</span>
                    {selectedTransfer.items.map(item => (
                      <div key={item.productId} className="flex justify-between items-center text-xs font-mono">
                        <span className="text-slate-600">{item.sku} ({item.productName})</span>
                        <div className="flex items-center gap-1">
                          <span>Qtd Recolhida:</span>
                          <input 
                            type="number" 
                            min="0"
                            max={item.quantityRequested}
                            value={dispatchQtys[item.productId] ?? item.quantityRequested}
                            onChange={(e) => setDispatchQtys({
                              ...dispatchQtys,
                              [item.productId]: Math.min(item.quantityRequested, Number(e.target.value))
                            })}
                            className="w-16 border rounded text-center font-bold px-1 py-0.5"
                          />
                        </div>
                      </div>
                    ))}
                    <button 
                      onClick={() => {
                        onUpdateTransferStatus(selectedTransfer.id, 'Dispatched', dispatchQtys);
                        setSelectedTransfer(null);
                      }}
                      className="w-full rounded-lg bg-purple-600 text-white py-2 text-xs font-bold hover:bg-purple-700 transition"
                    >
                      Expedir Mercadoria (Em Trânsito)
                    </button>
                  </div>
                )}

                {/* Dispatched -> Received */}
                {selectedTransfer.status === 'Dispatched' && (
                  <div className="space-y-3">
                    <span className="block text-[10px] font-bold uppercase text-slate-500">Conferir quantidades à receção (Porto):</span>
                    {selectedTransfer.items.map(item => (
                      <div key={item.productId} className="flex justify-between items-center text-xs font-mono">
                        <span className="text-slate-600">{item.sku} - {item.productName}</span>
                        <div className="flex items-center gap-1">
                          <span>Qtd Recebida:</span>
                          <input 
                            type="number" 
                            min="0"
                            max={item.quantityDispatched}
                            value={receiveQtys[item.productId] ?? item.quantityDispatched}
                            onChange={(e) => setReceiveQtys({
                              ...receiveQtys,
                              [item.productId]: Math.min(item.quantityDispatched, Number(e.target.value))
                            })}
                            className="w-16 border rounded text-center font-bold px-1 py-0.5"
                          />
                        </div>
                      </div>
                    ))}
                    <button 
                      onClick={() => {
                        onUpdateTransferStatus(selectedTransfer.id, 'Received', undefined, receiveQtys);
                        setSelectedTransfer(null);
                      }}
                      className="w-full rounded-lg bg-emerald-600 text-white py-2 text-xs font-bold hover:bg-emerald-700 transition"
                    >
                      Conferir e Lançar Entrada em Estoque no Porto
                    </button>
                  </div>
                )}

                {/* Finalized or Cancelled */}
                {selectedTransfer.status === 'Received' && (
                  <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4" /> Transferência concluída. Estoques reajustados em Lisboa (-{selectedTransfer.items.reduce((s, i) => s + i.quantityDispatched, 0)} un) e Porto (+{selectedTransfer.items.reduce((s, i) => s + i.quantityReceived, 0)} un).
                  </p>
                )}

                {selectedTransfer.status === 'Cancelled' && (
                  <p className="text-xs text-rose-700 font-semibold flex items-center gap-1.5">
                    <XCircle className="h-4 w-4" /> Ordem cancelada pela administração. Nenhum impacto patrimonial.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-32 text-center text-slate-400">
              <RefreshCw className="mx-auto h-12 w-12 text-slate-300 mb-2" />
              <p className="text-sm font-bold">Nenhuma Ordem Selecionada</p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">Escolha uma transferência na listagem lateral para controlar as fases de picking, guia de expedição física e conferência de recebimento.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
