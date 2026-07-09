/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Search, 
  Clock, 
  Layers, 
  CheckCircle, 
  Star, 
  Phone, 
  Mail, 
  DollarSign, 
  Info, 
  Eye,
  Calendar,
  User
} from 'lucide-react';
import { PurchaseRequest, Supplier, Product, UserRole } from '../types';
import { formatCurrency } from '../utils';

interface PurchasesViewProps {
  purchases: PurchaseRequest[];
  suppliers: Supplier[];
  products: Product[];
  currentUserRole: UserRole;
  currentUserName: string;
  onAddPurchase: (purchase: PurchaseRequest) => void;
  onUpdatePurchaseStatus: (purchaseId: string, status: PurchaseRequest['status']) => void;
  onAddSupplier?: (newSupplier: Supplier) => void;
}

export default function PurchasesView({
  purchases,
  suppliers,
  products,
  currentUserRole,
  currentUserName,
  onAddPurchase,
  onUpdatePurchaseStatus,
  onAddSupplier
}: PurchasesViewProps) {
  const [activeTab, setActiveTab] = useState<'requests' | 'suppliers'>('requests');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPurchase, setSelectedPurchase] = useState<PurchaseRequest | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isCreatingSupplier, setIsCreatingSupplier] = useState(false);

  // Supplier Form states
  const [supCompanyName, setSupCompanyName] = useState('');
  const [supFiscalName, setSupFiscalName] = useState('');
  const [supNif, setSupNif] = useState('');
  const [supContactName, setSupContactName] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supBankAccount, setSupBankAccount] = useState('');
  const [supHistoryNotes, setSupHistoryNotes] = useState('');
  const [supLeadTime, setSupLeadTime] = useState(5);
  const [supRating, setSupRating] = useState(5);

  const handleSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supCompanyName || !supNif || !supContactName || !supPhone || !supEmail) {
      alert('Por favor, preencha todos os campos obrigatórios do Fornecedor.');
      return;
    }

    if (onAddSupplier) {
      const newSupplier: Supplier = {
        id: `sup-${Date.now()}`,
        companyName: supCompanyName,
        fiscalName: supFiscalName || supCompanyName,
        nif: supNif,
        contactName: supContactName,
        phone: supPhone,
        email: supEmail,
        bankAccount: supBankAccount || 'N/A',
        historyNotes: supHistoryNotes || 'Novo fornecedor registado no sistema.',
        productsSupplied: [],
        leadTimeDays: Number(supLeadTime),
        rating: Number(supRating)
      };
      onAddSupplier(newSupplier);
    }

    // Reset
    setSupCompanyName('');
    setSupFiscalName('');
    setSupNif('');
    setSupContactName('');
    setSupPhone('');
    setSupEmail('');
    setSupBankAccount('');
    setSupHistoryNotes('');
    setIsCreatingSupplier(false);
  };

  // Form states
  const [formSupplierId, setFormSupplierId] = useState(suppliers[0]?.id || '');
  const [formItems, setFormItems] = useState<{ productId: string; qty: number; price: number }[]>([]);
  const [tempProductId, setTempProductId] = useState('');
  const [tempQty, setTempQty] = useState(1);
  const [tempPrice, setTempPrice] = useState(0);

  const handleAddItemToForm = () => {
    if (!tempProductId) return;
    if (formItems.find(i => i.productId === tempProductId)) {
      alert('Produto já adicionado.');
      return;
    }
    const prod = products.find(p => p.id === tempProductId)!;
    setFormItems([...formItems, { productId: tempProductId, qty: tempQty, price: tempPrice || prod.costPrice }]);
    setTempProductId('');
    setTempQty(1);
    setTempPrice(0);
  };

  const handleRemoveItemFromForm = (pId: string) => {
    setFormItems(formItems.filter(i => i.productId !== pId));
  };

  const handleSubmitPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (formItems.length === 0) {
      alert('Adicione pelo menos um produto para compra.');
      return;
    }

    const subTotal = formItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
    const taxes = subTotal * 0.23; // 23% VAT
    const grandTotal = subTotal + taxes + 50; // €50 transport flat

    const newPurchase: PurchaseRequest = {
      id: `pc-${Date.now()}`,
      code: `PC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      companyId: 'co-1',
      supplierId: formSupplierId,
      items: formItems.map(item => {
        const prod = products.find(p => p.id === item.productId)!;
        return {
          productId: item.productId,
          productName: prod.name,
          sku: prod.sku,
          quantity: item.qty,
          quantityReceived: 0,
          price: item.price,
          vat: 23,
          discount: 0,
          total: item.qty * item.price
        };
      }),
      taxes,
      discounts: 0,
      shippingCost: 50,
      total: grandTotal,
      date: new Date().toISOString(),
      status: 'PendingApproval',
      requestedBy: currentUserName
    };

    onAddPurchase(newPurchase);
    setIsCreating(false);
    setSelectedPurchase(newPurchase);
    setFormItems([]);
  };

  const getStatusBadgeClass = (status: PurchaseRequest['status']) => {
    switch (status) {
      case 'Draft': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'PendingApproval': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Approved': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Received': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Cancelled': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100';
    }
  };

  const getStatusName = (status: PurchaseRequest['status']) => {
    switch (status) {
      case 'Draft': return 'Rascunho';
      case 'PendingApproval': return 'Pendente Aprovação';
      case 'Approved': return 'Aprovado / Emitido';
      case 'Received': return 'Recebido e Lançado';
      case 'Cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const filteredPurchases = purchases.filter(p => {
    const term = searchTerm.toLowerCase();
    const supName = suppliers.find(s => s.id === p.supplierId)?.companyName.toLowerCase() || '';
    return p.code.toLowerCase().includes(term) || supName.includes(term) || p.requestedBy.toLowerCase().includes(term);
  });

  const filteredSuppliers = suppliers.filter(s => {
    const term = searchTerm.toLowerCase();
    return s.companyName.toLowerCase().includes(term) || s.nif.includes(term) || s.contactName.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Compras & Fornecedores</h1>
          <p className="text-sm text-slate-500">Ordens de compra corporativas e relacionamento com fornecedores homologados.</p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => { setActiveTab('requests'); setSelectedPurchase(null); }}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition ${
              activeTab === 'requests' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            Pedidos de Compra
          </button>
          <button 
            onClick={() => { setActiveTab('suppliers'); setSelectedPurchase(null); }}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition ${
              activeTab === 'suppliers' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            Diretório de Fornecedores
          </button>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex justify-between items-center bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder={activeTab === 'requests' ? 'Pesquisar ordem, comprador...' : 'Pesquisar fornecedor, NIF...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 pl-9 pr-4 py-2 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
          />
        </div>

        {activeTab === 'requests' && (
          <button 
            onClick={() => setIsCreating(true)} 
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition flex items-center gap-2 shadow-sm"
          >
            <Plus className="h-4 w-4" /> Novo Pedido de Compra
          </button>
        )}

        {activeTab === 'suppliers' && (
          <button 
            onClick={() => setIsCreatingSupplier(true)} 
            className="rounded-lg bg-[#009EE0] hover:bg-[#0089c2] px-4 py-2 text-xs font-bold text-white transition flex items-center gap-2 shadow-sm"
          >
            <Plus className="h-4 w-4" /> Novo Fornecedor
          </button>
        )}
      </div>

      {/* Supplier Creation form */}
      {isCreatingSupplier && activeTab === 'suppliers' && (
        <form onSubmit={handleSupplierSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <h3 className="font-display font-bold text-slate-900 text-lg flex items-center gap-2">
            <Plus className="h-5 w-5 text-slate-700" /> Homologar Novo Fornecedor
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Nome Comercial *</label>
              <input 
                type="text" 
                placeholder="Ex: Aquatech Angola S.A."
                required
                value={supCompanyName}
                onChange={(e) => setSupCompanyName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Razão Social</label>
              <input 
                type="text" 
                placeholder="Ex: Aquatech Sistemas de Tratamento de Água S.A."
                value={supFiscalName}
                onChange={(e) => setSupFiscalName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">NIF Fornecedor *</label>
              <input 
                type="text" 
                placeholder="Ex: 540223344"
                required
                value={supNif}
                onChange={(e) => setSupNif(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Pessoa de Contacto *</label>
              <input 
                type="text" 
                placeholder="Ex: Sofia Martinez"
                required
                value={supContactName}
                onChange={(e) => setSupContactName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Telefone Directo *</label>
              <input 
                type="text" 
                placeholder="Ex: +244 923 888 777"
                required
                value={supPhone}
                onChange={(e) => setSupPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">E-mail do Vendedor *</label>
              <input 
                type="email" 
                placeholder="Ex: sofia@aquatech.com"
                required
                value={supEmail}
                onChange={(e) => setSupEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">IBAN / Conta Bancária</label>
              <input 
                type="text" 
                placeholder="Ex: AO06 0040 0000 1234 5678 9012 3"
                value={supBankAccount}
                onChange={(e) => setSupBankAccount(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Tempo de Entrega (Dias) *</label>
              <input 
                type="number" 
                min="1"
                required
                value={supLeadTime}
                onChange={(e) => setSupLeadTime(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Avaliação Inicial *</label>
              <select 
                value={supRating} 
                onChange={(e) => setSupRating(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              >
                <option value={5}>⭐⭐⭐⭐⭐ (5 Estrelas)</option>
                <option value={4}>⭐⭐⭐⭐ (4 Estrelas)</option>
                <option value={3}>⭐⭐⭐ (3 Estrelas)</option>
                <option value={2}>⭐⭐ (2 Estrelas)</option>
                <option value={1}>⭐ (1 Estrela)</option>
              </select>
            </div>

            <div className="col-span-1 md:col-span-3">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Notas de Histórico ou Condições Comerciais</label>
              <textarea 
                rows={3}
                placeholder="Ex: Condições de pagamento a 30 dias..."
                value={supHistoryNotes}
                onChange={(e) => setSupHistoryNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
              ></textarea>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button 
              type="button"
              onClick={() => setIsCreatingSupplier(false)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="rounded-lg bg-slate-900 hover:bg-slate-800 px-5 py-2 text-xs font-bold text-white transition shadow-sm"
            >
              Homologar Fornecedor
            </button>
          </div>
        </form>
      )}

      {/* Creation form */}
      {isCreating && activeTab === 'requests' && (
        <form onSubmit={handleSubmitPurchase} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <h3 className="font-display font-bold text-slate-900 text-lg flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-slate-700" /> Criar Pedido de Compra
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Selecione o Fornecedor</label>
              <select 
                value={formSupplierId} 
                onChange={(e) => {
                  setFormSupplierId(e.target.value);
                  setFormItems([]); // Reset items
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 bg-slate-50"
              >
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.companyName}</option>)}
              </select>
            </div>
          </div>

          {/* Add product to order */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase text-slate-700">Artigos a Comprar</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Produto do Fornecedor</label>
                <select 
                  value={tempProductId} 
                  onChange={(e) => {
                    setTempProductId(e.target.value);
                    const prod = products.find(p => p.id === e.target.value);
                    if (prod) setTempPrice(prod.costPrice);
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none"
                >
                  <option value="">-- Selecione o Produto --</option>
                  {products.filter(p => p.supplierId === formSupplierId).map(p => (
                    <option key={p.id} value={p.id}>
                      {p.sku} | {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2">
                <div className="w-full">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Qtd</label>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      min="1"
                      value={tempQty}
                      onChange={(e) => setTempQty(Number(e.target.value))}
                      className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none font-bold"
                    />
                    <button 
                      type="button" 
                      onClick={handleAddItemToForm}
                      className="flex-1 bg-slate-900 text-white text-xs font-bold py-2 rounded-lg hover:bg-slate-800 transition"
                    >
                      Adicionar Artigo
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form items table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase text-slate-700">Resumo de Itens no Pedido</h4>
            {formItems.length === 0 ? (
              <div className="border border-dashed border-slate-200 rounded-lg py-8 text-center text-xs text-slate-400 bg-slate-50/20">
                Selecione produtos para adicionar a este lote de compra.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="p-3">SKU</th>
                      <th className="p-3">Produto</th>
                      <th className="p-3 text-center">Qtd</th>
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
                          <td className="p-3 text-center font-bold text-slate-900">{item.qty} un</td>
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
              Submeter para Aprovação Comercial
            </button>
          </div>
        </form>
      )}

      {/* Main grids depending on active tab */}
      {activeTab === 'requests' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* List side */}
          <div className={`space-y-3 lg:col-span-5 ${selectedPurchase ? 'hidden lg:block' : 'col-span-1'}`}>
            {filteredPurchases.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white py-12 text-center text-slate-400">
                <ShoppingBag className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                <p className="text-sm">Nenhum pedido de compra localizado.</p>
              </div>
            ) : (
              filteredPurchases.map(p => {
                const supName = suppliers.find(s => s.id === p.supplierId)?.companyName || 'Fornecedor';
                return (
                  <div 
                    key={p.id}
                    onClick={() => setSelectedPurchase(p)}
                    className={`rounded-xl border p-4 shadow-sm cursor-pointer transition flex items-center justify-between ${
                      selectedPurchase?.id === p.id 
                        ? 'border-slate-900 bg-slate-50/50' 
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1.5 flex-1 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-slate-950">{p.code}</span>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(p.status)}`}>
                          {getStatusName(p.status)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 font-semibold truncate">{supName}</p>
                      <div className="flex items-center gap-x-2 text-[10px] text-slate-400 font-mono">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(p.date).toLocaleDateString()}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><User className="h-3 w-3" /> {p.requestedBy}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-800 block font-bold uppercase">{p.items.length} itens</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Details side */}
          <div className={`lg:col-span-7 ${selectedPurchase ? 'col-span-1' : 'hidden lg:block'}`}>
            {selectedPurchase ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                <div className="flex justify-between items-start border-b border-slate-100 pb-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setSelectedPurchase(null)} className="lg:hidden text-xs font-bold text-slate-500 hover:text-slate-800 mr-1">← Voltar</button>
                      <span className="font-mono text-lg font-bold text-slate-900">{selectedPurchase.code}</span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(selectedPurchase.status)}`}>
                        {getStatusName(selectedPurchase.status)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">Criado em: <strong className="text-slate-700">{new Date(selectedPurchase.date).toLocaleString('pt-PT')}</strong> por <strong className="text-slate-700">{selectedPurchase.requestedBy}</strong></p>
                  </div>
                </div>

                {/* Supplier Info card */}
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 space-y-2 text-xs">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">Para Fornecedor</span>
                  <strong className="text-slate-900 text-sm block">
                    {suppliers.find(s => s.id === selectedPurchase.supplierId)?.companyName}
                  </strong>
                  <div className="grid grid-cols-2 gap-2 text-slate-500 font-sans mt-2">
                    <p>NIF: <strong className="text-slate-700 font-mono">{suppliers.find(s => s.id === selectedPurchase.supplierId)?.nif}</strong></p>
                    <p>Contacto: <strong className="text-slate-700">{suppliers.find(s => s.id === selectedPurchase.supplierId)?.contactName}</strong></p>
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase text-slate-700">Artigos Adquiridos</h4>
                  <div className="border border-slate-100 rounded-lg overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-100">
                        <tr>
                          <th className="p-3">Artigo</th>
                          <th className="p-3 text-center">Qtd Solicitada</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-slate-600">
                        {selectedPurchase.items.map(item => (
                          <tr key={item.productId} className="hover:bg-slate-50/10">
                            <td className="p-3 font-sans">
                              <span className="font-bold font-mono text-slate-900 block">{item.sku}</span>
                              <span className="text-[11px] text-slate-400 block">{item.productName}</span>
                            </td>
                            <td className="p-3 text-center font-bold text-slate-700">{item.quantity} un</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Physical summaries */}
                  <div className="flex flex-col items-end text-xs font-mono space-y-1.5 pt-3">
                    <div className="w-52 flex justify-between text-slate-600">
                      <span>Artigos Diferentes:</span>
                      <span>{selectedPurchase.items.length}</span>
                    </div>
                    <div className="w-52 flex justify-between font-bold text-slate-950 border-t border-slate-100 pt-1.5 text-sm">
                      <span>Qtd. Planeada Total:</span>
                      <span>{selectedPurchase.items.reduce((s, i) => s + i.quantity, 0)} un</span>
                    </div>
                  </div>
                </div>

                {/* Approvals Transitions panel */}
                {selectedPurchase.status === 'PendingApproval' && (
                  <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400 block">Status Operação</span>
                      <strong>Aguardando Autorização Administrativa</strong>
                    </div>

                    {['Admin', 'Director', 'Finance'].includes(currentUserRole) ? (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => onUpdatePurchaseStatus(selectedPurchase.id, 'Approved')}
                          className="rounded-lg bg-slate-900 text-white font-bold px-3 py-1.5 text-xs hover:bg-slate-800 transition shadow"
                        >
                          Aprovar Encomenda
                        </button>
                        <button 
                          onClick={() => onUpdatePurchaseStatus(selectedPurchase.id, 'Cancelled')}
                          className="rounded-lg border border-slate-200 bg-white text-rose-600 font-bold px-3 py-1.5 text-xs hover:bg-rose-50 transition"
                        >
                          Rejeitar
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic text-[10px]">Permitido apenas ao departamento Supervisor / Diretor</span>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-32 text-center text-slate-400">
                <ShoppingBag className="mx-auto h-12 w-12 text-slate-300 mb-2" />
                <p className="text-sm font-bold">Nenhuma Ordem Selecionada</p>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Selecione uma ordem de compra na lista para ver o detalhamento e efetuar autorização executiva.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* TAB 2: Suppliers Directory */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredSuppliers.map(sup => (
            <div key={sup.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 hover:border-slate-300 transition">
              <div className="flex justify-between items-start">
                <div className="rounded-lg bg-slate-100 p-2.5 text-slate-700 border border-slate-200">
                  <Plus className="h-5 w-5 rotate-45" />
                </div>
                
                {/* Rating score stars */}
                <div className="flex gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < sup.rating ? 'fill-amber-500' : 'text-slate-200'}`} />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-slate-900 text-sm leading-tight">{sup.companyName}</h3>
                <span className="text-[10px] text-slate-400 font-mono font-semibold block mt-0.5">NIF: {sup.nif}</span>
              </div>

              <div className="text-xs text-slate-600 space-y-1 border-t border-b border-slate-100 py-3 font-sans">
                <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" /> {sup.phone}</p>
                <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-slate-400" /> {sup.email}</p>
                <p className="text-slate-400 text-[10px] mt-1">NIB Bank: <strong className="text-slate-600 font-mono text-[9px]">{sup.bankAccount}</strong></p>
              </div>

              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Prazo Médio Entrega:</span>
                  <span className="font-bold text-slate-800">{sup.leadTimeDays} dias</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-normal italic mt-1 bg-slate-50 p-2 rounded-md">
                  {sup.historyNotes}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
