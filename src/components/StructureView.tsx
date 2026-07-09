/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Settings, 
  Warehouse, 
  Plus, 
  User, 
  Clock, 
  Mail, 
  Phone,
  FolderPlus,
  Truck,
  ArrowLeft,
  Briefcase,
  Star,
  Layers
} from 'lucide-react';
import { Company, Store, Warehouse as WarehouseType, Supplier } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface StructureViewProps {
  companies: Company[];
  stores: Store[];
  warehouses: WarehouseType[];
  suppliers: Supplier[];
  onAddCompany: (newCompany: Company) => void;
  onAddStore: (newStore: Store, newWarehouse?: WarehouseType) => void;
  onAddSupplier: (newSupplier: Supplier) => void;
}

type FormMode = 'none' | 'store' | 'company' | 'supplier';

export default function StructureView({
  companies,
  stores,
  warehouses,
  suppliers,
  onAddCompany,
  onAddStore,
  onAddSupplier
}: StructureViewProps) {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(companies[0]?.id || '');
  const [activeSubTab, setActiveSubTab] = useState<'stores' | 'company_details'>('stores');
  const [formMode, setFormMode] = useState<FormMode>('none');

  const selectedCompany = companies.find(c => c.id === selectedCompanyId) || companies[0];
  const companyStores = stores.filter(s => s.companyId === selectedCompanyId);

  // Form States for Store (Loja)
  const [storeCode, setStoreCode] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeLocation, setStoreLocation] = useState('');
  const [storeManager, setStoreManager] = useState('');
  const [storeContact, setStoreContact] = useState('');
  const [storeCompanyId, setStoreCompanyId] = useState(selectedCompanyId);
  const [createWarehouse, setCreateWarehouse] = useState(true);
  
  // Warehouse layout specifics
  const [whName, setWhName] = useState('');
  const [whAisles, setWhAisles] = useState('Corredor A, Corredor B, Corredor C');
  const [whShelves, setWhShelves] = useState('Prateleira 01, Prateleira 02, Prateleira 03');
  const [whLevels, setWhLevels] = useState('Nível 01, Nível 02, Nível 03');
  const [whPositions, setWhPositions] = useState('Posição 01, Posição 02, Posição 03, Posição 04');

  // Form States for Company (Empresa)
  const [compName, setCompName] = useState('');
  const [compNif, setCompNif] = useState('');
  const [compAddress, setCompAddress] = useState('');
  const [compContact, setCompContact] = useState('');
  const [compEmail, setCompEmail] = useState('');
  const [compCurrency, setCompCurrency] = useState('AOA');
  const [compVat, setCompVat] = useState(23);
  const [compLowThreshold, setCompLowThreshold] = useState(15);
  const [compAutoApprove, setCompAutoApprove] = useState(false);

  // Form States for Supplier (Fornecedor)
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

  // Handlers
  const handleStoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeCode || !storeName || !storeLocation || !storeManager || !storeContact) {
      alert('Por favor, preencha todos os campos obrigatórios da Loja.');
      return;
    }

    const newStoreId = `st-${Date.now()}`;
    const newWarehouseId = createWarehouse ? `wh-${Date.now()}` : '';

    const newStore: Store = {
      id: newStoreId,
      companyId: storeCompanyId,
      code: storeCode,
      name: storeName,
      location: storeLocation,
      manager: storeManager,
      contact: storeContact,
      warehouseId: newWarehouseId
    };

    let newWarehouse: WarehouseType | undefined;
    if (createWarehouse) {
      const aislesArr = whAisles.split(',').map(s => s.trim()).filter(Boolean);
      const shelvesArr = whShelves.split(',').map(s => s.trim()).filter(Boolean);
      const levelsArr = whLevels.split(',').map(s => s.trim()).filter(Boolean);
      const positionsArr = whPositions.split(',').map(s => s.trim()).filter(Boolean);

      newWarehouse = {
        id: newWarehouseId,
        storeId: newStoreId,
        name: whName || `Armazém ${storeName}`,
        aisles: aislesArr.length > 0 ? aislesArr : ['Corredor A'],
        shelves: shelvesArr.length > 0 ? shelvesArr : ['Prateleira 01'],
        levels: levelsArr.length > 0 ? levelsArr : ['Nível 01'],
        positions: positionsArr.length > 0 ? positionsArr : ['Posição 01']
      };
    }

    onAddStore(newStore, newWarehouse);
    
    // Reset fields
    setStoreCode('');
    setStoreName('');
    setStoreLocation('');
    setStoreManager('');
    setStoreContact('');
    setWhName('');
    setFormMode('none');
  };

  const handleCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName || !compNif || !compAddress || !compContact || !compEmail) {
      alert('Por favor, preencha todos os campos obrigatórios da Empresa.');
      return;
    }

    const newCompany: Company = {
      id: `co-${Date.now()}`,
      name: compName,
      nif: compNif,
      address: compAddress,
      contact: compContact,
      email: compEmail,
      settings: {
        defaultVat: Number(compVat),
        currency: compCurrency,
        lowStockThreshold: Number(compLowThreshold),
        autoApproveTransfers: compAutoApprove
      }
    };

    onAddCompany(newCompany);

    // Reset fields
    setCompName('');
    setCompNif('');
    setCompAddress('');
    setCompContact('');
    setCompEmail('');
    setFormMode('none');
  };

  const handleSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supCompanyName || !supNif || !supContactName || !supPhone || !supEmail) {
      alert('Por favor, preencha todos os campos obrigatórios do Fornecedor.');
      return;
    }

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

    // Reset fields
    setSupCompanyName('');
    setSupFiscalName('');
    setSupNif('');
    setSupContactName('');
    setSupPhone('');
    setSupEmail('');
    setSupBankAccount('');
    setSupHistoryNotes('');
    setFormMode('none');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Estrutura Organizacional</h1>
          <p className="text-sm text-slate-500">Múltiplas Empresas, Lojas e Armazéns sob o mesmo painel corporativo.</p>
        </div>

        {formMode === 'none' && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Action buttons to register manually */}
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  setStoreCompanyId(selectedCompanyId);
                  setFormMode('store');
                }}
                className="rounded-lg bg-[#009EE0] hover:bg-[#0089c2] px-3.5 py-2 text-xs font-bold text-white transition flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="h-4 w-4" /> Nova Loja/Filial
              </button>
              <button 
                onClick={() => setFormMode('company')}
                className="rounded-lg bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-white transition flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="h-4 w-4" /> Nova Empresa
              </button>
              <button 
                onClick={() => setFormMode('supplier')}
                className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="h-4 w-4" /> Novo Fornecedor
              </button>
            </div>

            <div className="h-6 w-[1px] bg-slate-200 mx-2 hidden sm:block"></div>

            {/* Company Switcher */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Empresa Ativa:</label>
              <select 
                value={selectedCompanyId} 
                onChange={(e) => setSelectedCompanyId(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-950 shadow-sm"
              >
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {formMode === 'store' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-md space-y-6"
          >
            <div className="flex items-center justify-between border-b pb-4 border-slate-100">
              <div className="flex items-center gap-2.5">
                <button 
                  onClick={() => setFormMode('none')}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div>
                  <h3 className="font-display font-bold text-slate-900 text-lg">Registar Nova Filial ou Loja</h3>
                  <p className="text-xs text-slate-500">Crie um novo ponto de atendimento e configure o armazém associado.</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleStoreSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Empresa Proprietária *</label>
                  <select 
                    value={storeCompanyId} 
                    onChange={(e) => setStoreCompanyId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-slate-50 font-medium"
                  >
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Código da Filial *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: ST-LIS-01, FILIAL-SUL"
                    required
                    value={storeCode}
                    onChange={(e) => setStoreCode(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Nome Comercial da Loja *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Cons Piscina Lisboa Centro"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Localização Física / Morada *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Estrada Nacional 10, Alverca, Lisboa"
                    required
                    value={storeLocation}
                    onChange={(e) => setStoreLocation(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Gerente de Loja Responsável *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Pedro Fonseca"
                    required
                    value={storeManager}
                    onChange={(e) => setStoreManager(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Contacto Direto *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: +244 923 123 456"
                    required
                    value={storeContact}
                    onChange={(e) => setStoreContact(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>
              </div>

              {/* Warehouse Configuration section */}
              <div className="border-t border-slate-100 pt-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Warehouse className="h-5 w-5 text-slate-600" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Criação Automatizada do Armazém Físico</h4>
                      <p className="text-[11px] text-slate-400">Configure as prateleiras, corredores e posições para esta filial.</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={createWarehouse}
                      onChange={(e) => setCreateWarehouse(e.target.checked)}
                    />
                    <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-focus:ring-1 peer-focus:ring-slate-400 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-slate-900"></div>
                    <span className="ml-2 text-xs font-semibold text-slate-700">Ativo</span>
                  </label>
                </div>

                {createWarehouse && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100"
                  >
                    <div className="col-span-1 md:col-span-2">
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Nome do Armazém</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Armazém Norte Alverca (Deixe em branco para auto-gerar)"
                        value={whName}
                        onChange={(e) => setWhName(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Lista de Corredores (Separados por vírgulas)</label>
                      <input 
                        type="text" 
                        value={whAisles}
                        onChange={(e) => setWhAisles(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                      />
                      <span className="text-[9px] text-slate-400 font-sans">Locais físicos para receber mercadoria</span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Lista de Prateleiras (Separados por vírgulas)</label>
                      <input 
                        type="text" 
                        value={whShelves}
                        onChange={(e) => setWhShelves(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Lista de Níveis Verticais (Separados por vírgulas)</label>
                      <input 
                        type="text" 
                        value={whLevels}
                        onChange={(e) => setWhLevels(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Lista de Posições (Separados por vírgulas)</label>
                      <input 
                        type="text" 
                        value={whPositions}
                        onChange={(e) => setWhPositions(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                      />
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button 
                  type="button"
                  onClick={() => setFormMode('none')}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="rounded-lg bg-slate-900 hover:bg-slate-800 px-5 py-2 text-xs font-bold text-white transition shadow-sm"
                >
                  Guardar e Registar Loja
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {formMode === 'company' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-md space-y-6"
          >
            <div className="flex items-center justify-between border-b pb-4 border-slate-100">
              <div className="flex items-center gap-2.5">
                <button 
                  onClick={() => setFormMode('none')}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div>
                  <h3 className="font-display font-bold text-slate-900 text-lg">Registar Nova Empresa / Entidade Fiscal</h3>
                  <p className="text-xs text-slate-500">Configure um novo CNPJ/NIF para faturamento independente de mercadoria.</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleCompanySubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Nome Social da Empresa *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Cons Piscina Portugal Lda."
                    required
                    value={compName}
                    onChange={(e) => setCompName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">NIF Fiscal *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 541700123"
                    required
                    value={compNif}
                    onChange={(e) => setCompNif(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Morada Sede Fiscal *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Avenida Lenine, Edifício Torres Atlântico, Luanda"
                    required
                    value={compAddress}
                    onChange={(e) => setCompAddress(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Telefone Principal *</label>
                  <input 
                    type="text" 
                    placeholder="Ex: +244 222 987 654"
                    required
                    value={compContact}
                    onChange={(e) => setCompContact(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">E-mail Corporativo *</label>
                  <input 
                    type="email" 
                    placeholder="Ex: geral@conspiscina.ao"
                    required
                    value={compEmail}
                    onChange={(e) => setCompEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Moeda Padrão *</label>
                  <select 
                    value={compCurrency} 
                    onChange={(e) => setCompCurrency(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  >
                    <option value="AOA">Kwanza (AOA)</option>
                    <option value="EUR">Euro (€)</option>
                    <option value="USD">Dólar ($)</option>
                    <option value="BRL">Real (R$)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Taxa IVA Padrão (%) *</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="100"
                    required
                    value={compVat}
                    onChange={(e) => setCompVat(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Limiar Mínimo para Alerta de Stock *</label>
                  <input 
                    type="number" 
                    min="1"
                    required
                    value={compLowThreshold}
                    onChange={(e) => setCompLowThreshold(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div className="flex items-center pt-6">
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      className="sr-only peer"
                      checked={compAutoApprove}
                      onChange={(e) => setCompAutoApprove(e.target.checked)}
                    />
                    <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-focus:ring-1 peer-focus:ring-slate-400 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-slate-900"></div>
                    <span className="ml-2 text-xs font-bold text-slate-700">Auto-Aprovação de Transferências</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button 
                  type="button"
                  onClick={() => setFormMode('none')}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="rounded-lg bg-slate-900 hover:bg-slate-800 px-5 py-2 text-xs font-bold text-white transition shadow-sm"
                >
                  Registar Empresa
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {formMode === 'supplier' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-md space-y-6"
          >
            <div className="flex items-center justify-between border-b pb-4 border-slate-100">
              <div className="flex items-center gap-2.5">
                <button 
                  onClick={() => setFormMode('none')}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div>
                  <h3 className="font-display font-bold text-slate-900 text-lg">Homologar Novo Fornecedor</h3>
                  <p className="text-xs text-slate-500">Registe o distribuidor e seus termos de fornecimento no diretório oficial.</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSupplierSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Nome de Fantasia / Comercial *</label>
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
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Razão Social / Nome Fiscal</label>
                  <input 
                    type="text" 
                    placeholder="Ex: Aquatech Sistemas de Tratamento de Água S.A."
                    value={supFiscalName}
                    onChange={(e) => setSupFiscalName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">NIF Fornecedor *</label>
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
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Pessoa de Contacto *</label>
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
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Telefone Directo *</label>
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
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">E-mail do Vendedor *</label>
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
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">IBAN / Conta Bancária</label>
                  <input 
                    type="text" 
                    placeholder="Ex: AO06 0040 0000 1234 5678 9012 3"
                    value={supBankAccount}
                    onChange={(e) => setSupBankAccount(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Tempo Médio de Entrega (Dias) *</label>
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
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Avaliação Inicial do Fornecedor *</label>
                  <select 
                    value={supRating} 
                    onChange={(e) => setSupRating(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5 Estrelas - Excelente)</option>
                    <option value={4}>⭐⭐⭐⭐ (4 Estrelas - Muito Bom)</option>
                    <option value={3}>⭐⭐⭐ (3 Estrelas - Regular)</option>
                    <option value={2}>⭐⭐ (2 Estrelas - Baixo Rendimento)</option>
                    <option value={1}>⭐ (1 Estrela - Crítico)</option>
                  </select>
                </div>

                <div className="col-span-1 md:col-span-3">
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Notas de Histórico ou Condições Comerciais</label>
                  <textarea 
                    rows={3}
                    placeholder="Ex: Entrega direta na filial de Lisboa, condições de pagamento a 30 dias..."
                    value={supHistoryNotes}
                    onChange={(e) => setSupHistoryNotes(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                  ></textarea>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button 
                  type="button"
                  onClick={() => setFormMode('none')}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="rounded-lg bg-slate-900 hover:bg-slate-800 px-5 py-2 text-xs font-bold text-white transition shadow-sm"
                >
                  Registar Fornecedor
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {formMode === 'none' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Internal Navigation */}
            <div className="flex gap-4 border-b border-slate-200 text-xs font-bold">
              <button 
                onClick={() => setActiveSubTab('stores')}
                className={`pb-2.5 border-b-2 transition flex items-center gap-1.5 ${
                  activeSubTab === 'stores' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <MapPin className="h-4 w-4" /> Filiais & Lojas Associadas ({companyStores.length})
              </button>
              <button 
                onClick={() => setActiveSubTab('company_details')}
                className={`pb-2.5 border-b-2 transition flex items-center gap-1.5 ${
                  activeSubTab === 'company_details' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Building2 className="h-4 w-4" /> Configurações Fiscais da Empresa
              </button>
            </div>

            {/* Content panel */}
            {activeSubTab === 'stores' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {companyStores.length === 0 ? (
                  <div className="col-span-1 md:col-span-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-16 text-center text-slate-400 flex flex-col items-center justify-center p-6">
                    <MapPin className="mx-auto h-10 w-10 text-slate-300 mb-2" />
                    <p className="text-sm font-bold text-slate-700">Nenhuma Loja Registada nesta Empresa</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto mb-4">Crie a sua primeira filial com um clique para gerir stocks e transferências.</p>
                    <button 
                      onClick={() => {
                        setStoreCompanyId(selectedCompanyId);
                        setFormMode('store');
                      }}
                      className="rounded-lg bg-[#009EE0] hover:bg-[#0089c2] px-4 py-2 text-xs font-bold text-white transition flex items-center gap-1.5 shadow-sm"
                    >
                      <Plus className="h-4 w-4" /> Registar Loja Manualmente
                    </button>
                  </div>
                ) : (
                  <>
                    {companyStores.map(store => {
                      const wh = warehouses.find(w => w.storeId === store.id);

                      return (
                        <div key={store.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 hover:border-slate-300 transition">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <span className="font-mono text-[10px] font-bold text-[#009EE0] uppercase bg-cyan-50 border border-cyan-100 px-2 py-0.5 rounded">
                                Código: {store.code}
                              </span>
                              <h3 className="font-display font-bold text-slate-900 text-base mt-1.5">{store.name}</h3>
                              <p className="text-xs text-slate-400 flex items-center gap-1"><MapPin className="h-3.5 w-3.5 shrink-0" /> {store.location}</p>
                            </div>
                            <div className="rounded-lg bg-slate-100 p-2 text-slate-700">
                              <Warehouse className="h-5 w-5" />
                            </div>
                          </div>

                          {/* Responsible manager */}
                          <div className="grid grid-cols-2 gap-2 text-xs border-t border-b border-slate-100 py-3 text-slate-500 font-sans">
                            <div>
                              <span>Gerente Filial:</span>
                              <strong className="block text-slate-800 font-medium mt-0.5 flex items-center gap-1">
                                <User className="h-3 w-3" /> {store.manager}
                              </strong>
                            </div>
                            <div>
                              <span>Contacto Direto:</span>
                              <strong className="block text-slate-800 mt-0.5">{store.contact}</strong>
                            </div>
                          </div>

                          {/* Warehouse breakdown details */}
                          {wh ? (
                            <div className="space-y-2 text-xs">
                              <span className="font-bold text-[10px] text-slate-400 uppercase tracking-wider block">Detalhes Físicos do Armazém</span>
                              <strong className="text-slate-800 text-xs font-semibold block">{wh.name}</strong>
                              <div className="flex flex-wrap gap-2 text-[10px] font-mono text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                <span>{wh.aisles.length} Corredores</span>•
                                <span>{wh.shelves.length} Prateleiras</span>•
                                <span>{wh.levels.length} Níveis</span>•
                                <span>{wh.positions.length} Posições</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-[10px] italic text-slate-400">Sem armazém físico estruturado associado.</span>
                          )}
                        </div>
                      );
                    })}

                    {/* Interactive quick-add card placeholder */}
                    <button 
                      onClick={() => {
                        setStoreCompanyId(selectedCompanyId);
                        setFormMode('store');
                      }}
                      className="rounded-xl border border-dashed border-slate-300 bg-slate-50/20 hover:bg-slate-50 hover:border-[#009EE0]/60 p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-2.5 cursor-pointer transition group min-h-[220px]"
                    >
                      <div className="rounded-full bg-cyan-50 text-[#009EE0] p-3.5 group-hover:scale-110 transition duration-150">
                        <Plus className="h-6 w-6" />
                      </div>
                      <div>
                        <strong className="text-sm font-bold text-slate-800 block group-hover:text-[#009EE0] transition">Registar Outra Filial</strong>
                        <span className="text-xs text-slate-400 block mt-1">Adicione uma nova loja ou ponto de distribuição manualmente</span>
                      </div>
                    </button>
                  </>
                )}
              </div>
            ) : (
              /* Company tax details */
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm max-w-2xl space-y-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-slate-100 p-3 text-slate-700 border">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-slate-900 text-lg">{selectedCompany.name}</h3>
                    <p className="text-xs text-slate-400">NIF Fiscal: <span className="font-mono font-semibold">{selectedCompany.nif}</span></p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-slate-400 block font-bold uppercase tracking-wider text-[9px]">Sede de Operações</span>
                    <p className="text-slate-700 font-medium leading-relaxed">{selectedCompany.address}</p>
                  </div>
                  <div className="space-y-2 font-sans text-slate-500">
                    <p className="flex items-center gap-1.5"><Phone className="h-4 w-4" /> {selectedCompany.contact}</p>
                    <p className="flex items-center gap-1.5"><Mail className="h-4 w-4" /> {selectedCompany.email}</p>
                  </div>
                </div>

                {/* Configuration Settings */}
                <div className="border-t border-slate-100 pt-5 space-y-3">
                  <h4 className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1">
                    <Settings className="h-4 w-4" /> Parâmetros de Configuração Própria
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 border rounded-lg bg-slate-50/50 flex justify-between items-center">
                      <span>Moeda Padrão:</span>
                      <strong className="font-mono text-slate-900">{selectedCompany.settings.currency}</strong>
                    </div>
                    <div className="p-3 border rounded-lg bg-slate-50/50 flex justify-between items-center">
                      <span>Taxa de IVA Padrão:</span>
                      <strong className="font-mono text-slate-900">{selectedCompany.settings.defaultVat}%</strong>
                    </div>
                    <div className="p-3 border rounded-lg bg-slate-50/50 flex justify-between items-center">
                      <span>Limiar Alerta Estoque Mínimo:</span>
                      <strong className="font-mono text-rose-600">{selectedCompany.settings.lowStockThreshold} un</strong>
                    </div>
                    <div className="p-3 border rounded-lg bg-slate-50/50 flex justify-between items-center">
                      <span>Auto-Aprovação de Transferências:</span>
                      <strong className="text-slate-900">{selectedCompany.settings.autoApproveTransfers ? '✓ Ativo' : '✗ Manual'}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
