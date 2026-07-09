/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Tag, 
  BarChart, 
  MapPin, 
  Info, 
  Printer, 
  Layers, 
  Cpu, 
  TrendingUp, 
  Check, 
  AlertTriangle, 
  Barcode, 
  QrCode 
} from 'lucide-react';
import { Product, Store, Company, Supplier } from '../types';

interface ProductsViewProps {
  products: Product[];
  stores: Store[];
  suppliers: Supplier[];
  onAddProduct: (product: Product) => void;
  onUpdateProductStock: (productId: string, storeId: string, qty: number, location?: string) => void;
}

export default function ProductsView({
  products,
  stores,
  suppliers,
  onAddProduct,
  onUpdateProductStock
}: ProductsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(products[0] || null);
  const [isCreating, setIsCreating] = useState(false);
  const [isPrintingLabel, setIsPrintingLabel] = useState<Product | null>(null);

  // Editing stock & location states
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);
  const [editingStockQty, setEditingStockQty] = useState<number>(0);
  const [editingAisle, setEditingAisle] = useState('Corredor A');
  const [editingShelf, setEditingShelf] = useState('Prateleira 01');
  const [editingLevel, setEditingLevel] = useState('Nível 01');
  const [editingPosition, setEditingPosition] = useState('Posição 01');

  // Form states for adding new product
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formBarcode, setFormBarcode] = useState('');
  const [formCategory, setFormCategory] = useState('Automação');
  const [formSubcategory, setFormSubcategory] = useState('Sensores');
  const [formBrand, setFormBrand] = useState('Siemens');
  const [formModel, setFormModel] = useState('');
  const [formUnit, setFormUnit] = useState('UN');
  const [formWeight, setFormWeight] = useState(0.5);
  const [formDimensions, setFormDimensions] = useState('10x10x10 cm');
  const [formCostPrice, setFormCostPrice] = useState(0);
  const [formSellPrice, setFormSellPrice] = useState(0);
  const [formVat, setFormVat] = useState(23);
  const [formMinStock, setFormMinStock] = useState(10);
  const [formMaxStock, setFormMaxStock] = useState(100);
  const [formSupplierId, setFormSupplierId] = useState(suppliers[0]?.id || '');
  const [formBatch, setFormBatch] = useState('');
  const [formSerial, setFormSerial] = useState('');
  const [formExpiry, setFormExpiry] = useState('');
  
  // Locations in stores
  const [storeAisle, setStoreAisle] = useState('Corredor A');
  const [storeShelf, setStoreShelf] = useState('Prateleira 01');
  const [storeLevel, setStoreLevel] = useState('Nível 01');
  const [storePosition, setStorePosition] = useState('Posição 01');

  // Submit Product Form
  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSku || !formName) {
      alert('Por favor, defina o SKU e Nome do produto.');
      return;
    }

    const calculatedMargin = formSellPrice > 0 
      ? Number((((formSellPrice - formCostPrice) / formSellPrice) * 100).toFixed(2)) 
      : 0;

    const bcode = formBarcode || `${Math.floor(100000000000 + Math.random() * 900000000000)}`;

    const initialStocks: { [storeId: string]: number } = {};
    const initialLocations: { [storeId: string]: string } = {};
    stores.forEach(st => {
      initialStocks[st.id] = 0;
      initialLocations[st.id] = 'Corredor A - Prateleira 01 - Nível 01 - Posição 01';
    });
    if (stores.length > 0) {
      initialLocations[stores[0].id] = `${storeAisle} - ${storeShelf} - ${storeLevel} - ${storePosition}`;
    }

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      code: `PRD-${formCategory.substring(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      barcode: bcode,
      qrCode: `CONSP-PRD-${formSku}`,
      sku: formSku,
      name: formName,
      description: `Produto cadastrado: ${formName} (${formModel}) sob marca ${formBrand}.`,
      category: formCategory,
      subcategory: formSubcategory,
      brand: formBrand,
      model: formModel,
      unit: formUnit,
      weight: formWeight,
      dimensions: formDimensions,
      images: ['https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'],
      supplierId: formSupplierId,
      costPrice: formCostPrice,
      avgPrice: formCostPrice,
      sellPrice: formSellPrice,
      margin: calculatedMargin,
      vat: formVat,
      minStock: formMinStock,
      maxStock: formMaxStock,
      batchNumber: formBatch || undefined,
      serialNumber: formSerial || undefined,
      expiryDate: formExpiry || undefined,
      status: 'Active',
      storeStocks: initialStocks,
      storeLocations: initialLocations
    };

    onAddProduct(newProduct);
    setIsCreating(false);
    setSelectedProduct(newProduct);

    // Reset Form fields
    setFormName('');
    setFormSku('');
    setFormBarcode('');
    setFormModel('');
    setFormCostPrice(0);
    setFormSellPrice(0);
    setFormBatch('');
    setFormSerial('');
    setFormExpiry('');
  };

  // Unique Categories list
  const categoriesList = ['All', ...new Set(products.map(p => p.category))];

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.serialNumber && p.serialNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.batchNumber && p.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Label Thermal Printer Mockup */}
      {isPrintingLabel && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-sm w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <span className="font-display font-bold text-slate-800 text-sm">Etiqueta de Código de Barras</span>
              <button 
                onClick={() => setIsPrintingLabel(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Fechar
              </button>
            </div>

            {/* Thermal Label representation */}
            <div className="border-2 border-slate-900 p-4 bg-white text-slate-900 text-center font-mono space-y-3 rounded-md shadow-inner">
              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">CONSPICINA STOCK SYSTEM</div>
              <div className="font-sans font-bold text-sm text-slate-900 leading-tight">{isPrintingLabel.name}</div>
              <div className="text-[10px] text-slate-600">SKU: <strong className="text-slate-950">{isPrintingLabel.sku}</strong></div>
              
              {/* Barcode visual lines */}
              <div className="flex flex-col items-center py-2 bg-slate-50 rounded border border-slate-100">
                <Barcode className="h-10 w-44 text-slate-900" strokeWidth={1.5} />
                <span className="text-[10px] font-bold text-slate-900 tracking-[0.2em] mt-1">{isPrintingLabel.barcode}</span>
              </div>

              {/* QR Code visual */}
              <div className="flex justify-center items-center py-1">
                <QrCode className="h-16 w-16 text-slate-900" />
              </div>

              <div className="text-[9px] text-slate-500 flex justify-between px-2 pt-2 border-t border-slate-100 font-sans">
                <span>Cat: {isPrintingLabel.category}</span>
                <span>Un: {isPrintingLabel.unit}</span>
              </div>
            </div>

            <button 
              onClick={() => {
                alert('Ligação à impressora de etiquetas térmica (Zebra/TSC) via protocolo TSPL simulada com sucesso!');
                setIsPrintingLabel(null);
              }}
              className="w-full bg-slate-900 text-white font-bold py-2 rounded-lg text-xs hover:bg-slate-800 transition"
            >
              Enviar para Impressora Térmica
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Catálogo de Produtos</h1>
          <p className="text-sm text-slate-500">Cadastro mestre, rastreabilidade, parametrizações e localizações físicas.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)} 
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 transition flex items-center gap-2 shadow-sm"
        >
          <Plus className="h-4 w-4" /> Cadastrar Novo Produto
        </button>
      </div>

      {/* Search and Category Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Pesquisar por SKU, Nome, Lote, S/N ou Código de barras..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-200 pl-9 pr-4 py-2 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {categoriesList.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setSelectedProduct(null);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                selectedCategory === cat 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat === 'All' ? 'Todas Categorias' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Create Product Form Overlay / Drawer */}
      {isCreating && (
        <form onSubmit={handleSubmitProduct} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-display font-bold text-slate-900 text-lg flex items-center gap-2">
              <Plus className="h-5 w-5 text-slate-700" /> Cadastrando Novo Produto no Sistema
            </h3>
            <button 
              type="button" 
              onClick={() => setIsCreating(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* General Info */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Nome do Produto</label>
              <input 
                type="text" 
                placeholder="Ex: Cabo de Alimentação Conspicina Heavy Duty"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">SKU do Produto</label>
              <input 
                type="text" 
                placeholder="Ex: CONSP-CAB-HD-01"
                value={formSku}
                onChange={(e) => setFormSku(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 font-mono font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Código de Barras (EAN-13)</label>
              <input 
                type="text" 
                placeholder="Opcional - Gerado automático se vazio"
                value={formBarcode}
                onChange={(e) => setFormBarcode(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 font-mono"
              />
            </div>

            {/* Categorization */}
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Categoria</label>
              <select 
                value={formCategory} 
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 bg-slate-50/50 font-semibold"
              >
                <option value="Automação">Automação</option>
                <option value="Redes">Redes</option>
                <option value="Mecânica">Mecânica</option>
                <option value="Hardware">Hardware</option>
                <option value="Manutenção">Manutenção</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Subcategoria</label>
              <input 
                type="text" 
                placeholder="Ex: Cabos Especiais"
                value={formSubcategory}
                onChange={(e) => setFormSubcategory(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Marca</label>
              <input 
                type="text" 
                placeholder="Ex: Siemens / Parker"
                value={formBrand}
                onChange={(e) => setFormBrand(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Modelo / Referência</label>
              <input 
                type="text" 
                placeholder="Ex: Siemens AC-882"
                value={formModel}
                onChange={(e) => setFormModel(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-slate-950"
              />
            </div>

            {/* Weights, Dimensions */}
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Unidade de Medida</label>
              <select 
                value={formUnit} 
                onChange={(e) => setFormUnit(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none bg-slate-50/50 font-bold"
              >
                <option value="UN">UN (Unidade)</option>
                <option value="KG">KG (Quilograma)</option>
                <option value="L">L (Litro)</option>
                <option value="M">M (Metro)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Peso (KG)</label>
              <input 
                type="number" 
                step="0.01"
                value={formWeight}
                onChange={(e) => setFormWeight(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Dimensões (LxAxP cm)</label>
              <input 
                type="text" 
                placeholder="Ex: 20x15x5 cm"
                value={formDimensions}
                onChange={(e) => setFormDimensions(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Fornecedor Principal</label>
              <select 
                value={formSupplierId} 
                onChange={(e) => setFormSupplierId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none bg-slate-50/50"
              >
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.companyName}</option>)}
              </select>
            </div>

            {/* Stock Parameters */}
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Estoque Mínimo</label>
              <input 
                type="number" 
                value={formMinStock}
                onChange={(e) => setFormMinStock(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none text-rose-700 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Estoque Máximo</label>
              <input 
                type="number" 
                value={formMaxStock}
                onChange={(e) => setFormMaxStock(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none text-emerald-700 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Nº Lote (Início)</label>
              <input 
                type="text" 
                placeholder="Opcional"
                value={formBatch}
                onChange={(e) => setFormBatch(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Nº Série Único</label>
              <input 
                type="text" 
                placeholder="Para equipamentos"
                value={formSerial}
                onChange={(e) => setFormSerial(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none font-mono"
              />
            </div>
          </div>

          {/* Warehousing Physical Location mapping */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Parametrizar Localização Física (Fiel de Armazém - Lisboa Hub)</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Corredor</label>
                <select value={storeAisle} onChange={(e) => setStoreAisle(e.target.value)} className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs bg-white focus:outline-none">
                  <option value="Corredor A">Corredor A</option>
                  <option value="Corredor B">Corredor B</option>
                  <option value="Corredor C">Corredor C</option>
                  <option value="Corredor D">Corredor D</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Prateleira</label>
                <select value={storeShelf} onChange={(e) => setStoreShelf(e.target.value)} className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs bg-white focus:outline-none">
                  <option value="Prateleira 01">Prateleira 01</option>
                  <option value="Prateleira 02">Prateleira 02</option>
                  <option value="Prateleira 03">Prateleira 03</option>
                  <option value="Prateleira 04">Prateleira 04</option>
                  <option value="Prateleira 05">Prateleira 05</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Nível</label>
                <select value={storeLevel} onChange={(e) => setStoreLevel(e.target.value)} className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs bg-white focus:outline-none">
                  <option value="Nível 01">Nível 01</option>
                  <option value="Nível 02">Nível 02</option>
                  <option value="Nível 03">Nível 03</option>
                  <option value="Nível 04">Nível 04</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Posição</label>
                <select value={storePosition} onChange={(e) => setStorePosition(e.target.value)} className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs bg-white focus:outline-none">
                  <option value="Posição 01">Posição 01</option>
                  <option value="Posição 02">Posição 02</option>
                  <option value="Posição 03">Posição 03</option>
                  <option value="Posição 04">Posição 04</option>
                  <option value="Posição 05">Posição 05</option>
                  <option value="Posição 06">Posição 06</option>
                  <option value="Posição 07">Posição 07</option>
                  <option value="Posição 08">Posição 08</option>
                </select>
              </div>
            </div>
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
              Salvar Produto no Catálogo
            </button>
          </div>
        </form>
      )}

      {/* Grid: List left, details right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Product List side */}
        <div className={`space-y-3 lg:col-span-5 ${selectedProduct ? 'hidden lg:block' : 'col-span-1'}`}>
          {filteredProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white py-12 text-center text-slate-400">
              <Tag className="mx-auto h-8 w-8 text-slate-300 mb-2" />
              <p className="text-sm">Nenhum produto atende aos filtros atuais.</p>
            </div>
          ) : (
            filteredProducts.map(p => {
              const totalStock = Object.values(p.storeStocks).reduce((a, b) => a + b, 0);
              const isBelowMin = totalStock < p.minStock;

              return (
                <div 
                  key={p.id}
                  onClick={() => setSelectedProduct(p)}
                  className={`rounded-xl border p-4 shadow-sm cursor-pointer transition flex items-center justify-between ${
                    selectedProduct?.id === p.id 
                      ? 'border-slate-900 bg-slate-50/50' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1.5 flex-1 pr-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-slate-400 uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                        {p.brand}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-950">{p.sku}</span>
                    </div>
                    <h3 className="text-xs font-semibold text-slate-800 line-clamp-1">{p.name}</h3>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase">{p.category} • {p.subcategory}</p>
                  </div>

                  <div className="text-right">
                    <span className={`inline-flex items-center gap-1 text-xs font-bold font-mono px-2 py-0.5 rounded-full ${
                      isBelowMin 
                        ? 'bg-amber-50 text-amber-700 border border-amber-100' 
                        : 'bg-slate-100 text-slate-800 border border-slate-200'
                    }`}>
                      {totalStock} {p.unit}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Product Master Details Container */}
        <div className={`lg:col-span-7 ${selectedProduct ? 'col-span-1' : 'hidden lg:block'}`}>
          {selectedProduct ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              {/* Card Header details */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setSelectedProduct(null)} 
                      className="lg:hidden text-xs font-bold text-slate-500 hover:text-slate-800 mr-1"
                    >
                      ← Voltar
                    </button>
                    <span className="font-mono text-sm font-bold text-slate-950">{selectedProduct.sku}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono font-bold text-slate-600">
                      {selectedProduct.brand} {selectedProduct.model}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-slate-900 text-lg mt-1">{selectedProduct.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">Categoria: <strong className="text-slate-700">{selectedProduct.category} ({selectedProduct.subcategory})</strong></p>
                </div>

                <button 
                  onClick={() => setIsPrintingLabel(selectedProduct)} 
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm"
                >
                  <Printer className="h-4 w-4" /> Imprimir Etiqueta
                </button>
              </div>

              {/* Physical Stocks across multiple locations */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-slate-500" /> Sincronização e Localização por Filial
                </h4>
                <p className="text-[10px] text-slate-400">Clique em qualquer filial abaixo para adicionar stock, inicializar ou alterar a sua localização física no armazém correspondente.</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {stores.map(st => {
                    const stock = selectedProduct.storeStocks[st.id] ?? 0;
                    const location = selectedProduct.storeLocations[st.id] ?? 'Sem prateleira atribuída';

                    return (
                      <button 
                        key={st.id} 
                        type="button"
                        onClick={() => {
                          setEditingStoreId(st.id);
                          setEditingStockQty(stock);
                          if (location && location.includes(' - ')) {
                            const parts = location.split(' - ');
                            if (parts[0]) setEditingAisle(parts[0].trim());
                            if (parts[1]) setEditingShelf(parts[1].trim());
                            if (parts[2]) setEditingLevel(parts[2].trim());
                            if (parts[3]) setEditingPosition(parts[3].trim());
                          } else {
                            setEditingAisle('Corredor A');
                            setEditingShelf('Prateleira 01');
                            setEditingLevel('Nível 01');
                            setEditingPosition('Posição 01');
                          }
                        }}
                        className={`text-left rounded-lg border p-4 space-y-2 transition shadow-sm w-full cursor-pointer focus:outline-none ${
                          editingStoreId === st.id 
                            ? 'border-indigo-600 bg-indigo-50/10 ring-1 ring-indigo-500' 
                            : 'border-slate-100 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">{st.name.replace('Conspicina ', '')}</span>
                        <div className="flex justify-between items-baseline">
                          <span className="font-mono text-xl font-bold text-slate-900">{stock}</span>
                          <span className="text-[10px] text-slate-400 uppercase font-bold">{selectedProduct.unit}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono leading-tight border-t border-slate-100 pt-1.5 flex items-start gap-1">
                          <MapPin className="h-3 w-3 text-indigo-500 shrink-0 mt-0.5" />
                          <span className="break-all">{location}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Interactive Stock & Location update Form */}
                {editingStoreId && (
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/10 p-4 space-y-3 mt-2">
                    <div className="flex justify-between items-center border-b border-indigo-50 pb-2">
                      <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-indigo-600" />
                        Definir Estoque e Localização: {stores.find(st => st.id === editingStoreId)?.name}
                      </span>
                      <button 
                        type="button"
                        onClick={() => setEditingStoreId(null)}
                        className="text-[10px] font-bold text-slate-400 hover:text-slate-600"
                      >
                        Fechar
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Qtd Estoque</label>
                        <input 
                          type="number" 
                          min="0"
                          value={editingStockQty}
                          onChange={(e) => setEditingStockQty(Number(e.target.value))}
                          className="w-full rounded border border-slate-200 px-2.5 py-1.5 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Corredor</label>
                        <select value={editingAisle} onChange={(e) => setEditingAisle(e.target.value)} className="w-full rounded border border-slate-200 px-2 py-1.5 bg-white text-slate-900 focus:outline-none">
                          <option value="Corredor A">Corredor A</option>
                          <option value="Corredor B">Corredor B</option>
                          <option value="Corredor C">Corredor C</option>
                          <option value="Corredor D">Corredor D</option>
                          <option value="Corredor E">Corredor E</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Prateleira</label>
                        <select value={editingShelf} onChange={(e) => setEditingShelf(e.target.value)} className="w-full rounded border border-slate-200 px-2 py-1.5 bg-white text-slate-900 focus:outline-none">
                          <option value="Prateleira 01">Prateleira 01</option>
                          <option value="Prateleira 02">Prateleira 02</option>
                          <option value="Prateleira 03">Prateleira 03</option>
                          <option value="Prateleira 04">Prateleira 04</option>
                          <option value="Prateleira 05">Prateleira 05</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nível</label>
                        <select value={editingLevel} onChange={(e) => setEditingLevel(e.target.value)} className="w-full rounded border border-slate-200 px-2 py-1.5 bg-white text-slate-900 focus:outline-none">
                          <option value="Nível 01">Nível 01</option>
                          <option value="Nível 02">Nível 02</option>
                          <option value="Nível 03">Nível 03</option>
                          <option value="Nível 04">Nível 04</option>
                          <option value="Nível 05">Nível 05</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Posição</label>
                        <select value={editingPosition} onChange={(e) => setEditingPosition(e.target.value)} className="w-full rounded border border-slate-200 px-2 py-1.5 bg-white text-slate-900 focus:outline-none">
                          <option value="Posição 01">Posição 01</option>
                          <option value="Posição 02">Posição 02</option>
                          <option value="Posição 03">Posição 03</option>
                          <option value="Posição 04">Posição 04</option>
                          <option value="Posição 05">Posição 05</option>
                          <option value="Posição 06">Posição 06</option>
                          <option value="Posição 07">Posição 07</option>
                          <option value="Posição 08">Posição 08</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                      <button 
                        type="button"
                        onClick={() => setEditingStoreId(null)}
                        className="rounded border border-slate-200 px-3 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="button"
                        onClick={() => {
                          const locString = `${editingAisle} - ${editingShelf} - ${editingLevel} - ${editingPosition}`;
                          onUpdateProductStock(selectedProduct.id, editingStoreId, editingStockQty, locString);
                          
                          // Update locally instantly
                          setSelectedProduct(prev => {
                            if (!prev) return null;
                            return {
                              ...prev,
                              storeStocks: {
                                ...prev.storeStocks,
                                [editingStoreId]: editingStockQty
                              },
                              storeLocations: {
                                ...prev.storeLocations,
                                [editingStoreId]: locString
                              }
                            };
                          });
                          setEditingStoreId(null);
                        }}
                        className="rounded bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1 text-[11px] font-bold transition shadow-sm"
                      >
                        Confirmar e Sincronizar Estoque
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Master item detailed specs */}
              <div className="grid grid-cols-2 gap-4 text-xs font-sans text-slate-600">
                <div className="space-y-1.5">
                  <h5 className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Detalhes de Logística</h5>
                  <p>Código Interno: <strong className="text-slate-800 font-mono">{selectedProduct.code}</strong></p>
                  <p>Código Barras: <strong className="text-slate-800 font-mono">{selectedProduct.barcode}</strong></p>
                  <p>QR Code: <strong className="text-slate-800 font-mono">{selectedProduct.qrCode}</strong></p>
                  <p>Fornecedor: <strong className="text-slate-800">{suppliers.find(s => s.id === selectedProduct.supplierId)?.companyName || 'Nenhum'}</strong></p>
                </div>
                <div className="space-y-1.5">
                  <h5 className="font-bold uppercase tracking-wider text-[9px] text-slate-400">Especificações Físicas</h5>
                  <p>Peso Unitário: <strong className="text-slate-800">{selectedProduct.weight} KG</strong></p>
                  <p>Dimensões: <strong className="text-slate-800">{selectedProduct.dimensions}</strong></p>
                  {selectedProduct.batchNumber && <p>Nº de Lote: <strong className="text-slate-800 font-mono">{selectedProduct.batchNumber}</strong></p>}
                  {selectedProduct.serialNumber && <p>Nº de Série: <strong className="text-indigo-700 font-mono">{selectedProduct.serialNumber}</strong></p>}
                  {selectedProduct.expiryDate && <p>Data Validade: <strong className="text-rose-600">{selectedProduct.expiryDate}</strong></p>}
                </div>
              </div>

              {/* AI smart predictions box */}
              <div className="border-t border-slate-100 pt-5 space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1.5">
                  <Cpu className="h-4 w-4 text-blue-600" /> Indicadores Preditive AI Conspicina
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 border border-blue-50 bg-blue-50/20 rounded-lg space-y-1">
                    <span className="font-semibold text-blue-900 block">Previsão de Ruptura (Stockout)</span>
                    <p className="text-slate-500 text-[11px]">
                      {selectedProduct.sku === 'CONSP-ZEB-T1000' 
                        ? 'Crítico! Risco elevado no Porto em 48h devido ao baixo estoque (1 unidade).' 
                        : 'Baixo risco. Ritmo de rotação equilibrado para os próximos 30 dias.'}
                    </p>
                  </div>
                  <div className="p-3 border border-slate-100 bg-slate-50/50 rounded-lg space-y-1">
                    <span className="font-semibold text-slate-800 block">Velocidade de Rotação (ABC)</span>
                    <p className="text-slate-500 text-[11px]">
                      {selectedProduct.sku === 'CONSP-SEN-001' 
                        ? 'Classe A (Alto Giro/Volume). Representa alto volume de movimentação física.' 
                        : 'Classe B (Rotação média). Consumo cíclico estável.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-32 text-center text-slate-400">
              <Tag className="mx-auto h-12 w-12 text-slate-300 mb-2" />
              <p className="text-sm font-bold">Nenhum Produto Selecionado</p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">Selecione um produto na listagem lateral para ver todos os detalhes físicos, parâmetros e localizações de armazém.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
