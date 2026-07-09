/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Printer, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowDownLeft, 
  ArrowUpRight, 
  User, 
  Building, 
  MapPin, 
  Calendar, 
  Info, 
  Trash2, 
  QrCode, 
  Barcode, 
  Briefcase,
  Download
} from 'lucide-react';
import { DocumentNote, DocumentNoteItem, Product, Store, Company, UserRole } from '../types';
import { formatCurrency } from '../utils';
import Logo from './Logo';

interface DocumentNotesViewProps {
  notes: DocumentNote[];
  products: Product[];
  stores: Store[];
  companies: Company[];
  currentUserRole: UserRole;
  currentUserName: string;
  onAddNote: (note: DocumentNote) => void;
  onUpdateNoteStatus: (noteId: string, newStatus: DocumentNote['status'], executionQtys?: { [productId: string]: number }) => void;
}

export default function DocumentNotesView({
  notes,
  products,
  stores,
  companies,
  currentUserRole,
  currentUserName,
  onAddNote,
  onUpdateNoteStatus
}: DocumentNotesViewProps) {
  const [activeTab, setActiveTab] = useState<'Entrada' | 'Saída'>('Entrada');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNote, setSelectedNote] = useState<DocumentNote | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isPrinting, setIsPrinting] = useState<DocumentNote | null>(null);
  const [printSize, setPrintSize] = useState<'A4' | 'A5'>('A4');

  // Form states for creating a new Note
  const [formType, setFormType] = useState<'Entrada' | 'Saída'>('Entrada');
  const [formCompanyId, setFormCompanyId] = useState(companies[0]?.id || '');
  const [formStoreId, setFormStoreId] = useState(stores[0]?.id || '');
  const [formEntityName, setFormEntityName] = useState('');
  const [formReason, setFormReason] = useState('Compra');
  const [formObservations, setFormObservations] = useState('');
  const [formInvoiceRef, setFormInvoiceRef] = useState('');
  const [formShippingDocRef, setFormShippingDocRef] = useState('');
  const [formItems, setFormItems] = useState<Partial<DocumentNoteItem>[]>([]);

  // Selected store and warehouse configs
  const activeStore = stores.find(s => s.id === formStoreId);
  const activeStoreName = activeStore ? activeStore.name : '';
  const activeWarehouseId = activeStore ? activeStore.warehouseId : '';

  // New item temp states
  const [tempProductId, setTempProductId] = useState('');
  const [tempQty, setTempQty] = useState(1);
  const [tempPrice, setTempPrice] = useState(0);
  const [tempDiscount, setTempDiscount] = useState(0);
  const [tempBatch, setTempBatch] = useState('');
  const [tempSerial, setTempSerial] = useState('');
  const [tempLocation, setTempLocation] = useState('');

  // Handle adding product to the form items list
  const handleAddProductToForm = () => {
    if (!tempProductId) return;
    const prod = products.find(p => p.id === tempProductId);
    if (!prod) return;

    // Check if product already added
    const exists = formItems.find(item => item.productId === tempProductId);
    if (exists) {
      alert('Este produto já foi adicionado ao documento.');
      return;
    }

    const calculatedTotal = tempQty * tempPrice * (1 - tempDiscount / 100);

    const newItem: Partial<DocumentNoteItem> = {
      id: `item-${Date.now()}`,
      productId: prod.id,
      name: prod.name,
      sku: prod.sku,
      unit: prod.unit,
      quantity: tempQty,
      quantityExecuted: 0,
      price: tempPrice || (formType === 'Entrada' ? prod.costPrice : prod.sellPrice),
      discount: tempDiscount,
      vat: prod.vat,
      total: calculatedTotal,
      batchNumber: tempBatch || prod.batchNumber || undefined,
      serialNumber: tempSerial || prod.serialNumber || undefined,
      location: tempLocation || prod.storeLocations[formStoreId] || 'Não atribuída'
    };

    setFormItems([...formItems, newItem]);
    
    // Reset temp states
    setTempProductId('');
    setTempQty(1);
    setTempPrice(0);
    setTempDiscount(0);
    setTempBatch('');
    setTempSerial('');
    setTempLocation('');
  };

  const handleRemoveProductFromForm = (itemId: string) => {
    setFormItems(formItems.filter(i => i.id !== itemId));
  };

  // Submit final created form
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (formItems.length === 0) {
      alert('Por favor, adicione pelo menos um produto ao documento.');
      return;
    }
    if (!formEntityName) {
      alert('Por favor, defina a entidade de origem/destino.');
      return;
    }

    const subTotalCost = formItems.reduce((sum, item) => sum + ((item.quantity || 0) * (item.price || 0)), 0);
    const subTotalDiscount = formItems.reduce((sum, item) => sum + ((item.quantity || 0) * (item.price || 0) * ((item.discount || 0) / 100)), 0);
    const subTotalVat = formItems.reduce((sum, item) => {
      const discountedItemTotal = ((item.quantity || 0) * (item.price || 0)) - (((item.quantity || 0) * (item.price || 0) * ((item.discount || 0) / 100)));
      return sum + (discountedItemTotal * ((item.vat || 23) / 100));
    }, 0);
    const subGrandTotal = (subTotalCost - subTotalDiscount) + subTotalVat;

    const uniqueNum = `${formType === 'Entrada' ? 'NE' : 'NS'}-2026-${Math.floor(100000 + Math.random() * 900000)}`;

    const newNote: DocumentNote = {
      id: `doc-${Date.now()}`,
      type: formType,
      code: uniqueNum,
      date: new Date().toISOString().split('T')[0],
      companyId: formCompanyId,
      storeId: formStoreId,
      warehouseId: activeWarehouseId,
      entityName: formEntityName,
      responsible: currentUserName,
      status: 'Draft',
      movementReason: formReason,
      observations: formObservations,
      invoiceRef: formInvoiceRef || undefined,
      shippingDocRef: formShippingDocRef || undefined,
      items: formItems as DocumentNoteItem[],
      totalCost: subTotalCost,
      totalVat: subTotalVat,
      totalDiscount: subTotalDiscount,
      grandTotal: subGrandTotal,
      history: [
        {
          id: `h-${Date.now()}`,
          date: new Date().toISOString(),
          user: currentUserName,
          action: 'Criado',
          description: `Documento rascunho ${uniqueNum} criado.`
        }
      ]
    };

    onAddNote(newNote);
    setIsCreating(false);
    setSelectedNote(newNote);

    // Reset Form
    setFormItems([]);
    setFormEntityName('');
    setFormObservations('');
    setFormInvoiceRef('');
    setFormShippingDocRef('');
  };

  // Execution quantities tracking state (for final warehouse checkout/reception)
  const [executionQtys, setExecutionQtys] = useState<{ [productId: string]: number }>({});

  const startExecutingNote = (note: DocumentNote) => {
    const initialQtys: { [productId: string]: number } = {};
    note.items.forEach(item => {
      initialQtys[item.productId] = item.quantity; // Default to full quantity requested
    });
    setExecutionQtys(initialQtys);
  };

  // Filtered Notes
  const filteredNotes = notes.filter(note => {
    if (note.type !== activeTab) return false;
    const term = searchTerm.toLowerCase();
    return (
      note.code.toLowerCase().includes(term) ||
      note.entityName.toLowerCase().includes(term) ||
      note.responsible.toLowerCase().includes(term) ||
      note.movementReason.toLowerCase().includes(term)
    );
  });

  const getStatusBadgeClass = (status: DocumentNote['status']) => {
    switch (status) {
      case 'Draft': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'PendingApproval': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Approved': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Executed': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Completed': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Cancelled': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Archived': return 'bg-slate-50 text-slate-500 border-slate-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusName = (status: DocumentNote['status']) => {
    switch (status) {
      case 'Draft': return 'Rascunho';
      case 'PendingApproval': return 'Pendente Aprovação';
      case 'Approved': return 'Aprovada';
      case 'Executed': return 'Executada';
      case 'Completed': return 'Concluída';
      case 'Cancelled': return 'Cancelada';
      case 'Archived': return 'Arquivada';
      default: return status;
    }
  };

  const handleExportNoteCSV = (note: DocumentNote) => {
    const BOM = '\uFEFF';
    const separator = ';';
    const headers = ['Código Item', 'Nome Produto', 'SKU', 'Unidade', 'Quantidade Pedida', 'Quantidade Executada', 'Lote', 'Nº Série', 'Localização'];
    const rows = note.items.map(item => [
      item.id,
      item.name,
      item.sku,
      item.unit,
      item.quantity.toString(),
      (note.status === 'Completed' || note.status === 'Executed' ? item.quantityExecuted : 0).toString(),
      item.batchNumber || '',
      item.serialNumber || '',
      item.location || ''
    ]);

    const headerLine = headers.map(h => `"${h.replace(/"/g, '""')}"`).join(separator);
    const csvContent = rows.map(row => 
      row.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(separator)
    ).join('\n');
    
    const metadata = [
      `"Código Documento";"${note.code}"`,
      `"Tipo";"Nota de ${note.type}"`,
      `"Data Emissão";"${note.date}"`,
      `"Entidade";"${note.entityName}"`,
      `"Motivo Movimentação";"${note.movementReason}"`,
      `""`,
      headerLine
    ].join('\n');

    const fullContent = BOM + metadata + '\n' + csvContent;
    const blob = new Blob([fullContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${note.code}_detalhes.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Printable Preview Overlay */}
      {isPrinting && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex justify-center items-start p-4 md:p-8 no-print">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Printer className="h-5 w-5 text-slate-700" />
                <h2 className="font-display font-bold text-slate-800 text-lg">Visualização de Impressão ({printSize})</h2>
              </div>
              <div className="flex items-center gap-3">
                <select 
                  value={printSize} 
                  onChange={(e) => setPrintSize(e.target.value as 'A4' | 'A5')} 
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none"
                >
                  <option value="A4">A4 Standard</option>
                  <option value="A5">A5 Compacto</option>
                </select>
                <button 
                  onClick={() => window.print()} 
                  className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition"
                >
                  Imprimir Documento
                </button>
                <button 
                  onClick={() => setIsPrinting(null)} 
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Fechar
                </button>
              </div>
            </div>

            {/* Simulated Print Document Layout */}
            <div id="printable-area" className={`border border-slate-300 p-8 bg-white text-slate-900 mx-auto print-card ${printSize === 'A5' ? 'max-w-[148mm] text-xs' : 'max-w-[210mm]'}`}>
              {/* Print Header */}
              <div className="flex items-start justify-between border-b-2 border-slate-900 pb-5">
                <div className="space-y-2">
                  <Logo size="md" theme="light" />
                  <div className="text-[10px] text-slate-500 font-mono leading-tight">
                    <p>Conspicina Distribuição S.A.</p>
                    <p>NIF: PT501234567</p>
                    <p>Avenida da Liberdade, nº 250, Lisboa</p>
                    <p>Email: logistica@conspicina.pt | Tel: +351 210 987 654</p>
                  </div>
                </div>

                <div className="text-right space-y-2">
                  <span className="inline-block rounded bg-slate-900 text-white px-2.5 py-1 text-xs font-bold uppercase tracking-wider">
                    Nota de {isPrinting.type}
                  </span>
                  <h3 className="font-mono text-lg font-bold text-slate-900">{isPrinting.code}</h3>
                  <div className="text-[10px] text-slate-500 font-mono">
                    <p>Data: {isPrinting.date}</p>
                    <p>Estado: {getStatusName(isPrinting.status)}</p>
                    <p>Responsável: {isPrinting.responsible}</p>
                  </div>
                </div>
              </div>

              {/* Entity Info Box */}
              <div className="grid grid-cols-2 gap-4 py-4 text-xs border-b border-slate-200 bg-slate-50 p-4 rounded-lg my-4">
                <div>
                  <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1">Localização de Estoque</h4>
                  <p className="font-semibold text-slate-900">
                    {stores.find(s => s.id === isPrinting.storeId)?.name || 'Central'}
                  </p>
                  <p className="text-slate-500 font-mono text-[10px]">ID Armazém: {isPrinting.warehouseId}</p>
                  <p className="text-slate-500 mt-1">Motivo: {isPrinting.movementReason}</p>
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1">
                    {isPrinting.type === 'Entrada' ? 'Fornecedor / Origem' : 'Destinatário / Cliente'}
                  </h4>
                  <p className="font-semibold text-slate-900">{isPrinting.entityName}</p>
                  {isPrinting.invoiceRef && <p className="text-slate-500">Fatura Ref: <span className="font-mono font-medium">{isPrinting.invoiceRef}</span></p>}
                  {isPrinting.shippingDocRef && <p className="text-slate-500">Guia de Transporte: <span className="font-mono font-medium">{isPrinting.shippingDocRef}</span></p>}
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-left text-xs my-4 border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-700 font-bold bg-slate-100">
                    <th className="py-2 px-1">Código / SKU</th>
                    <th className="py-2 px-1">Produto</th>
                    <th className="py-2 px-1 text-center">Un.</th>
                    <th className="py-2 px-1 text-center">Pedida</th>
                    <th className="py-2 px-1 text-center">Executada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {isPrinting.items.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-1 font-semibold text-slate-900">{item.sku}</td>
                      <td className="py-2.5 px-1 font-sans text-slate-800">
                        <div>{item.name}</div>
                        {(item.batchNumber || item.serialNumber) && (
                          <div className="text-[9px] text-slate-500 flex gap-2 mt-0.5">
                            {item.batchNumber && <span>Lote: {item.batchNumber}</span>}
                            {item.serialNumber && <span>S/N: {item.serialNumber}</span>}
                            {item.location && <span className="text-blue-600">Local: {item.location}</span>}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-1 text-center font-semibold">{item.unit}</td>
                      <td className="py-2.5 px-1 text-center">{item.quantity}</td>
                      <td className="py-2.5 px-1 text-center font-bold text-slate-950">
                        {isPrinting.status === 'Completed' || isPrinting.status === 'Executed' ? item.quantityExecuted : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals Summary */}
              <div className="flex justify-between items-start pt-4 border-t border-slate-300">
                <div className="max-w-[50%] space-y-1">
                  <h4 className="font-bold text-[10px] text-slate-800 uppercase tracking-wider">Observações do Documento</h4>
                  <p className="text-[10px] text-slate-500 leading-normal italic">
                    {isPrinting.observations || 'Nenhum detalhe adicional documentado para esta movimentação fiscal de estoque.'}
                  </p>
                </div>

                <div className="w-56 font-mono text-xs space-y-1.5 text-right">
                  <div className="flex justify-between text-slate-600">
                    <span>Itens Diferentes:</span>
                    <span>{isPrinting.items.length}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Qtd. Planeada Total:</span>
                    <span>{isPrinting.items.reduce((s, i) => s + i.quantity, 0)} un</span>
                  </div>
                  {(isPrinting.status === 'Completed' || isPrinting.status === 'Executed') && (
                    <div className="flex justify-between text-indigo-700 font-bold border-t border-slate-200 pt-1.5">
                      <span>Qtd. Executada Total:</span>
                      <span>{isPrinting.items.reduce((s, i) => s + i.quantityExecuted, 0)} un</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Barcode and Signatures Section */}
              <div className="mt-8 pt-8 border-t border-dashed border-slate-200 grid grid-cols-3 gap-4 items-center">
                {/* Barcodes representation */}
                <div className="space-y-1 flex flex-col items-start col-span-1">
                  <div className="flex items-center gap-1 text-slate-400">
                    <Barcode className="h-6 w-20 text-slate-900" strokeWidth={1} />
                    <QrCode className="h-8 w-8 text-slate-900" />
                  </div>
                  <span className="text-[8px] font-mono text-slate-400">Assinatura Eletrónica Digital Conspicina Stock</span>
                </div>

                {/* Sender Sign */}
                <div className="text-center space-y-4 col-span-1">
                  <div className="border-b border-slate-400 h-10"></div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">Assinatura do Responsável</span>
                </div>

                {/* Receiver Sign */}
                <div className="text-center space-y-4 col-span-1">
                  <div className="border-b border-slate-400 h-10"></div>
                  <span className="text-[9px] uppercase font-bold text-slate-500">Conferido e Recebido por</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main View Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Notas de Entrada e Saída</h1>
          <p className="text-sm text-slate-500">Gestão e controlo documental para transações fiscais e físicas de estoque.</p>
        </div>
        <button 
          onClick={() => {
            setIsCreating(true);
            setFormItems([]);
          }} 
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 transition flex items-center gap-2 shadow-sm"
        >
          <Plus className="h-4 w-4" /> Emitir Novo Documento
        </button>
      </div>

      {/* Tabs and Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 border-b border-slate-200 pb-2">
        <div className="flex gap-2">
          <button 
            onClick={() => { setActiveTab('Entrada'); setSelectedNote(null); }}
            className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-bold transition ${
              activeTab === 'Entrada' 
                ? 'border-slate-900 text-slate-900' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ArrowDownLeft className="h-4 w-4 text-emerald-600" /> Notas de Entrada (Inflows)
          </button>
          <button 
            onClick={() => { setActiveTab('Saída'); setSelectedNote(null); }}
            className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-bold transition ${
              activeTab === 'Saída' 
                ? 'border-slate-900 text-slate-900' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ArrowUpRight className="h-4 w-4 text-rose-600" /> Notas de Saída (Outflows)
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Pesquisar por Código, Fornecedor..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 pl-9 pr-4 py-2 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
          />
        </div>
      </div>

      {/* Create Document Note Interface */}
      {isCreating && (
        <form onSubmit={handleSubmitForm} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-display font-bold text-slate-900 flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-slate-700" /> Emitindo Documento de {formType}
            </h3>
            <div className="flex items-center gap-2">
              <button 
                type="button"
                onClick={() => setFormType('Entrada')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                  formType === 'Entrada' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Nota de Entrada
              </button>
              <button 
                type="button"
                onClick={() => setFormType('Saída')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                  formType === 'Saída' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Nota de Saída
              </button>
            </div>
          </div>

          {/* Header Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Empresa Emitente</label>
              <select 
                value={formCompanyId} 
                onChange={(e) => setFormCompanyId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 bg-slate-50/50"
              >
                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Filial / Loja Destino</label>
              <select 
                value={formStoreId} 
                onChange={(e) => setFormStoreId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 bg-slate-50/50"
              >
                {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                {formType === 'Entrada' ? 'Fornecedor Principal' : 'Destinatário / Cliente'}
              </label>
              <input 
                type="text" 
                placeholder={formType === 'Entrada' ? 'Ex: Global Tech Dist' : 'Ex: Renault Portugal S.A.'}
                value={formEntityName}
                onChange={(e) => setFormEntityName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Motivo / Operação</label>
              <select 
                value={formReason} 
                onChange={(e) => setFormReason(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 bg-slate-50/50"
              >
                {formType === 'Entrada' ? (
                  <>
                    <option value="Compra">Compra a Fornecedor</option>
                    <option value="Devolução">Devolução de Cliente</option>
                    <option value="Ajuste">Ajuste de Inventário</option>
                    <option value="Transferência">Transferência entre Lojas</option>
                    <option value="Bonus">Bonificação / Oferta</option>
                    <option value="Donation">Doação</option>
                  </>
                ) : (
                  <>
                    <option value="Venda">Venda Comercial</option>
                    <option value="Consumo interno">Consumo Interno</option>
                    <option value="Loss">Perda / Sinistro</option>
                    <option value="Damage">Quebra / Danificação</option>
                    <option value="Theft">Furto / Roubo</option>
                    <option value="Expiry">Expiração de Validade</option>
                    <option value="Transferência">Transferência para Loja B</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Fatura Referência</label>
              <input 
                type="text" 
                placeholder="FT-2026-9912"
                value={formInvoiceRef}
                onChange={(e) => setFormInvoiceRef(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Guia de Remessa / Remessa Doc</label>
              <input 
                type="text" 
                placeholder="GR-2026-0045"
                value={formShippingDocRef}
                onChange={(e) => setFormShippingDocRef(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950"
              />
            </div>
          </div>

          {/* Add Item Panel */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Adicionar Produtos ao Documento</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Escolher Produto</label>
                <select 
                  value={tempProductId} 
                  onChange={(e) => {
                    const pId = e.target.value;
                    setTempProductId(pId);
                    const prod = products.find(p => p.id === pId);
                    if (prod) {
                      setTempPrice(formType === 'Entrada' ? prod.costPrice : prod.sellPrice);
                      setTempBatch(prod.batchNumber || '');
                      setTempSerial(prod.serialNumber || '');
                      setTempLocation(prod.storeLocations[formStoreId] || '');
                    }
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                >
                  <option value="">-- Selecione o Produto --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.sku} | {p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Quantidade</label>
                <input 
                  type="number" 
                  min="1"
                  value={tempQty}
                  onChange={(e) => setTempQty(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Lote</label>
                <input 
                  type="text" 
                  placeholder="Se aplicável"
                  value={tempBatch}
                  onChange={(e) => setTempBatch(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nº Série</label>
                <input 
                  type="text" 
                  placeholder="Se aplicável"
                  value={tempSerial}
                  onChange={(e) => setTempSerial(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none bg-white"
                />
              </div>

              <button 
                type="button" 
                onClick={handleAddProductToForm}
                className="w-full rounded-lg bg-slate-900 text-white font-bold py-2 text-xs hover:bg-slate-800 transition"
              >
                Inserir na Tabela
              </button>
            </div>
          </div>

          {/* Form items list */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase text-slate-700">Tabela de Itens Selecionados</h4>
            {formItems.length === 0 ? (
              <div className="border border-dashed border-slate-200 rounded-lg py-8 text-center text-xs text-slate-400">
                Nenhum produto adicionado ao documento ainda. Use o painel acima.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="p-3">SKU</th>
                      <th className="p-3">Nome</th>
                      <th className="p-3 text-center">Quant.</th>
                      <th className="p-3 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {formItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-800">{item.sku}</td>
                        <td className="p-3 font-sans">
                          <div>{item.name}</div>
                          {(item.batchNumber || item.serialNumber) && (
                            <div className="text-[10px] text-slate-400">
                              {item.batchNumber && <span>Lote: {item.batchNumber} </span>}
                              {item.serialNumber && <span>S/N: {item.serialNumber} </span>}
                            </div>
                          )}
                        </td>
                        <td className="p-3 text-center font-bold">{item.quantity} {item.unit}</td>
                        <td className="p-3 text-center">
                          <button 
                            type="button" 
                            onClick={() => handleRemoveProductFromForm(item.id!)}
                            className="rounded p-1 text-slate-400 hover:text-rose-600 transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Form actions */}
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Observações Internas</label>
            <textarea 
              rows={3} 
              placeholder="Notas adicionais sobre aprovação, conferência física ou detalhes do transitário..."
              value={formObservations}
              onChange={(e) => setFormObservations(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button 
              type="button" 
              onClick={() => setIsCreating(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              Cancelar Emissão
            </button>
            <button 
              type="submit" 
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-bold text-white hover:bg-slate-800 transition shadow-sm"
            >
              Salvar Documento (Rascunho)
            </button>
          </div>
        </form>
      )}

      {/* Main Grid: List left, details right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Document List */}
        <div className={`space-y-3 lg:col-span-5 ${selectedNote ? 'hidden lg:block' : 'col-span-1'}`}>
          {filteredNotes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white py-12 text-center text-slate-400">
              <FileText className="mx-auto h-8 w-8 text-slate-300 mb-2" />
              <p className="text-sm">Nenhuma Nota de {activeTab} encontrada.</p>
              <p className="text-xs text-slate-400 mt-1">Experimente remover filtros ou emitir uma nova.</p>
            </div>
          ) : (
            filteredNotes.map(note => (
              <div 
                key={note.id}
                onClick={() => setSelectedNote(note)}
                className={`rounded-xl border p-4 shadow-sm cursor-pointer transition flex items-center justify-between ${
                  selectedNote?.id === note.id 
                    ? 'border-slate-900 bg-slate-50/50' 
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/30'
                }`}
              >
                <div className="space-y-1.5 flex-1 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-950">{note.code}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(note.status)}`}>
                      {getStatusName(note.status)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium truncate">{note.entityName}</p>
                  <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {note.date}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {stores.find(s => s.id === note.storeId)?.name.split(' ')[1] || 'Filial'}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" /> {note.movementReason}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-800 block font-bold uppercase">{note.items.length} itens</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Selected Document Details Card */}
        <div className={`lg:col-span-7 ${selectedNote ? 'col-span-1' : 'hidden lg:block'}`}>
          {selectedNote ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              {/* Card Header details */}
              <div className="flex flex-wrap justify-between items-start gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setSelectedNote(null)} 
                      className="lg:hidden text-xs font-bold text-slate-500 hover:text-slate-800 mr-1"
                    >
                      ← Voltar
                    </button>
                    <h3 className="font-mono text-lg font-bold text-slate-900">{selectedNote.code}</h3>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(selectedNote.status)}`}>
                      {getStatusName(selectedNote.status)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Tipo: <strong className="text-slate-700">Nota de {selectedNote.type}</strong> | Emissão: <strong className="text-slate-700">{selectedNote.date}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleExportNoteCSV(selectedNote)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm"
                    title="Exportar Detalhes para CSV/Excel"
                  >
                    <Download className="h-4 w-4 text-emerald-600" /> Exportar CSV
                  </button>
                  <button 
                    onClick={() => setIsPrinting(selectedNote)} 
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5"
                  >
                    <Printer className="h-4 w-4" /> Impressão A4/A5
                  </button>
                </div>
              </div>

              {/* Status workflow engine */}
              <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-700">Fluxo de Aprovação e Lançamento</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Controlado pelo perfil: <span className="font-semibold">{currentUserRole}</span></p>
                </div>

                {/* Workflow Buttons transitions */}
                <div className="flex flex-wrap gap-2">
                  {/* Draft -> Submit */}
                  {selectedNote.status === 'Draft' && (
                    <button 
                      onClick={() => onUpdateNoteStatus(selectedNote.id, 'PendingApproval')}
                      className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700 transition"
                    >
                      Submeter para Aprovação
                    </button>
                  )}

                  {/* Pending -> Approve / Cancel */}
                  {selectedNote.status === 'PendingApproval' && (
                    <>
                      {['Admin', 'Director', 'Manager', 'Supervisor'].includes(currentUserRole) ? (
                        <>
                          <button 
                            onClick={() => onUpdateNoteStatus(selectedNote.id, 'Approved')}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition flex items-center gap-1"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Aprovar Documento
                          </button>
                          <button 
                            onClick={() => onUpdateNoteStatus(selectedNote.id, 'Cancelled')}
                            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 transition flex items-center gap-1"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Recusar / Cancelar
                          </button>
                        </>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">Apenas utilizadores com perfil Supervisor ou superior podem aprovar este documento.</span>
                      )}
                    </>
                  )}

                  {/* Approved -> Executed (Conference & Physical Checkout) */}
                  {selectedNote.status === 'Approved' && (
                    <div className="space-y-2 w-full">
                      <div className="p-3 border border-slate-200 rounded-lg bg-white space-y-3">
                        <span className="block text-[10px] font-bold uppercase text-slate-500">Conferência Física e Quantidade Recebida/Expedida:</span>
                        {selectedNote.items.map(item => (
                          <div key={item.productId} className="flex justify-between items-center gap-4 text-xs font-mono">
                            <span className="truncate max-w-[200px] text-slate-700">{item.sku} - {item.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-slate-400">Qtd: {item.quantity} → Executada:</span>
                              <input 
                                type="number" 
                                min="0" 
                                max={item.quantity}
                                value={executionQtys[item.productId] ?? item.quantity}
                                onChange={(e) => setExecutionQtys({
                                  ...executionQtys,
                                  [item.productId]: Math.min(item.quantity, Number(e.target.value))
                                })}
                                className="w-16 rounded border border-slate-200 px-1.5 py-0.5 text-center font-bold"
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button 
                          onClick={() => {
                            // Update status to Completed and execute stock update
                            onUpdateNoteStatus(selectedNote.id, 'Completed', executionQtys);
                            setSelectedNote(null);
                          }}
                          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Executar Lançamento e Atualizar Estoque
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Completed / Cancelled Status displays */}
                  {selectedNote.status === 'Completed' && (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-100 text-emerald-800 px-2 py-1 text-xs font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Estoque Sincronizado em Tempo Real
                    </span>
                  )}
                  {selectedNote.status === 'Cancelled' && (
                    <span className="inline-flex items-center gap-1 rounded bg-rose-100 text-rose-800 px-2 py-1 text-xs font-semibold">
                      <XCircle className="h-3.5 w-3.5" /> Operação Cancelada e Sem Impacto no Estoque
                    </span>
                  )}
                </div>
              </div>

              {/* Entity / Warehouse metadata details */}
              <div className="grid grid-cols-2 gap-4 py-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div>
                  <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[9px] mb-1">Localização no Armazém</h4>
                  <p className="font-bold text-slate-800">
                    {stores.find(s => s.id === selectedNote.storeId)?.name || 'Central'}
                  </p>
                  <p className="text-slate-400 mt-0.5">ID Armazém: {selectedNote.warehouseId}</p>
                  <p className="text-slate-600 mt-1.5 flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 text-slate-400" /> Motivo: <strong className="text-slate-800">{selectedNote.movementReason}</strong>
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[9px] mb-1">
                    {selectedNote.type === 'Entrada' ? 'Fornecedor Principal' : 'Destinatário'}
                  </h4>
                  <p className="font-bold text-slate-800">{selectedNote.entityName}</p>
                  {selectedNote.invoiceRef && <p className="text-slate-500 mt-0.5">FT Ref: <span className="font-mono text-slate-700 font-medium">{selectedNote.invoiceRef}</span></p>}
                  {selectedNote.shippingDocRef && <p className="text-slate-500">Guia: <span className="font-mono text-slate-700 font-medium">{selectedNote.shippingDocRef}</span></p>}
                </div>
              </div>

              {/* Items display */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase text-slate-700">Produtos no Documento</h4>
                <div className="overflow-x-auto rounded-lg border border-slate-100">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="bg-slate-50 font-bold uppercase text-[10px] text-slate-400 border-b border-slate-100">
                      <tr>
                        <th className="p-3">Produto</th>
                        <th className="p-3 text-center">Quant.</th>
                        <th className="p-3 text-center">Executada</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {selectedNote.items.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/20">
                          <td className="p-3">
                            <span className="font-bold text-slate-900 block">{item.sku}</span>
                            <span className="font-sans text-slate-500 text-[11px] block truncate max-w-[200px]">{item.name}</span>
                            {item.location && <span className="text-[10px] text-blue-600 font-sans block mt-0.5">Localização: {item.location}</span>}
                          </td>
                          <td className="p-3 text-center font-bold text-slate-700">{item.quantity} {item.unit}</td>
                          <td className="p-3 text-center font-bold text-indigo-700">
                            {selectedNote.status === 'Completed' || selectedNote.status === 'Executed' ? `${item.quantityExecuted} ${item.unit}` : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals panel - Physical Unit Summary */}
                <div className="border-t border-slate-100 pt-4 flex flex-col items-end text-xs font-mono space-y-1.5">
                  <div className="w-56 flex justify-between text-slate-600">
                    <span>Itens Cadastrados:</span>
                    <span>{selectedNote.items.length}</span>
                  </div>
                  <div className="w-56 flex justify-between text-slate-600">
                    <span>Qtd. Total Planeada:</span>
                    <span>{selectedNote.items.reduce((s, i) => s + i.quantity, 0)} un</span>
                  </div>
                  {(selectedNote.status === 'Completed' || selectedNote.status === 'Executed') && (
                    <div className="w-56 flex justify-between text-indigo-700 font-bold border-t border-slate-100 pt-1.5">
                      <span>Qtd. Total Executada:</span>
                      <span>{selectedNote.items.reduce((s, i) => s + i.quantityExecuted, 0)} un</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Document History Timeline */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase text-slate-700">Histórico de Alterações (Auditoria)</h4>
                <div className="space-y-3 font-sans">
                  {selectedNote.history.map(hist => (
                    <div key={hist.id} className="flex gap-3 text-xs leading-normal">
                      <div className="rounded-full bg-slate-100 h-6 w-6 flex items-center justify-center border border-slate-200 mt-0.5 shrink-0">
                        <User className="h-3 w-3 text-slate-500" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="text-slate-800">{hist.user}</strong>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-mono text-slate-500 font-bold uppercase">
                            {hist.action}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(hist.date).toLocaleString('pt-PT')}
                          </span>
                        </div>
                        <p className="text-slate-500 mt-0.5">{hist.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-32 text-center text-slate-400">
              <FileText className="mx-auto h-12 w-12 text-slate-300 mb-2" />
              <p className="text-sm font-bold">Nenhum Documento Selecionado</p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">Selecione uma Nota de {activeTab} na lista para visualizar o seu detalhe, aprovar, imprimir ou conferir o estoque.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
