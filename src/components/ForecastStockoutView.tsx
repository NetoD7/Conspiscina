/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  TrendingUp, 
  AlertTriangle, 
  ShoppingBag, 
  Clock, 
  CheckCircle, 
  TrendingDown, 
  Sparkles, 
  HelpCircle, 
  Calendar, 
  Info, 
  ArrowRight, 
  DollarSign, 
  FileText, 
  Package, 
  Layers, 
  Users,
  Search,
  Filter,
  ArrowUpRight,
  RefreshCw,
  Download,
  X
} from 'lucide-react';
import { Product, Store, Company, Supplier, UserRole } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { formatCurrency } from '../utils';

interface ForecastStockoutViewProps {
  products: Product[];
  stores: Store[];
  companies: Company[];
  suppliers: Supplier[];
  currentUserRole: UserRole;
  currentUserName: string;
  onAddNotification?: (type: string, title: string, message: string) => void;
  onAddAuditLog?: (action: string, description: string) => void;
  onTriggerAutoPurchase?: (productId: string, qty: number, supplierId: string) => void;
}

export default function ForecastStockoutView({
  products,
  stores,
  companies,
  suppliers,
  currentUserRole,
  currentUserName,
  onAddNotification,
  onAddAuditLog,
  onTriggerAutoPurchase
}: ForecastStockoutViewProps) {
  // Store selection state
  const [selectedStoreId, setSelectedStoreId] = useState<string>(stores[0]?.id || 'st-lisbon');
  const activeStore = useMemo(() => stores.find(s => s.id === selectedStoreId) || stores[0], [stores, selectedStoreId]);

  // Tab state within Predictions & Stockout
  const [activeTab, setActiveTab] = useState<'monitor' | 'forecast' | 'suggestions'>('monitor');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Proposal state for the Modal
  const [activeProposal, setActiveProposal] = useState<{
    product: Product;
    recommendedQty: number;
    financialImpact: number;
    idealOrderDate: string;
    leadTimeDays: number;
    associatedSupplier: Supplier;
    daysOfCover: number;
    stock: number;
    avgDailyConsumption: number;
  } | null>(null);

  // Editable quantity state
  const [modalQty, setModalQty] = useState<number>(0);

  // Sync modal quantity when activeProposal changes
  useEffect(() => {
    if (activeProposal) {
      setModalQty(activeProposal.recommendedQty);
    }
  }, [activeProposal]);

  // 1. Calculate consumption statistics and stock status for products in the current store
  const productAnalysis = useMemo(() => {
    return products.map(p => {
      const stock = p.storeStocks[selectedStoreId] ?? 0;
      
      // Let's generate a simulated average daily consumption based on SKU hash or product properties
      // to make the system consistent and realistic.
      const charCodeSum = p.sku.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const avgDailyConsumption = Math.round(((charCodeSum % 15) + 1) * 10) / 10; // e.g. 0.5 to 1.5 units/day
      const leadTimeDays = p.sku === 'CONSP-SEN-001' ? 14 : p.sku === 'CONSP-FIB-010' ? 8 : 5;
      
      // Days of Cover (stock/daily consumption)
      const daysOfCover = avgDailyConsumption > 0 ? Math.round(stock / avgDailyConsumption) : 999;
      
      // Status determination
      let status: 'Stockout' | 'PredictedStockout' | 'LowStock' | 'Normal' = 'Normal';
      if (stock === 0) {
        status = 'Stockout';
      } else if (daysOfCover <= leadTimeDays) {
        status = 'PredictedStockout'; // predicted to deplete before next shipment can arrive
      } else if (stock <= p.minStock) {
        status = 'LowStock';
      }

      // Calculate trend and quarterly demand
      const trend = charCodeSum % 3 === 0 ? 'Crescente' : charCodeSum % 3 === 1 ? 'Estável' : 'Decrescente';
      const growthFactor = trend === 'Crescente' ? 1.25 : trend === 'Decrescente' ? 0.8 : 1.0;
      const forecast30Days = Math.round(avgDailyConsumption * 30 * growthFactor);
      const forecast90Days = Math.round(avgDailyConsumption * 90 * growthFactor);
      
      // Obsolete or non-moving indicator (no movement for >45 days)
      const isObsolete = charCodeSum % 7 === 0 && stock > 0 && p.costPrice > 10;

      return {
        product: p,
        stock,
        avgDailyConsumption,
        daysOfCover,
        leadTimeDays,
        status,
        trend,
        forecast30Days,
        forecast90Days,
        isObsolete,
        obsoleteDays: isObsolete ? 45 + (charCodeSum % 30) : 0,
        associatedSupplier: suppliers.find(s => s.id === p.supplierId) || suppliers[0]
      };
    });
  }, [products, selectedStoreId, suppliers]);

  // Filters search query
  const filteredAnalysis = useMemo(() => {
    return productAnalysis.filter(item => {
      const q = searchQuery.toLowerCase();
      return (
        item.product.name.toLowerCase().includes(q) ||
        item.product.sku.toLowerCase().includes(q) ||
        item.product.category.toLowerCase().includes(q)
      );
    });
  }, [productAnalysis, searchQuery]);

  // Grouped status metrics
  const stats = useMemo(() => {
    let stockoutCount = 0;
    let predictedStockoutCount = 0;
    let lowStockCount = 0;
    let normalCount = 0;
    let totalObsoleteCapital = 0;
    let obsoleteCount = 0;

    productAnalysis.forEach(item => {
      if (item.status === 'Stockout') stockoutCount++;
      else if (item.status === 'PredictedStockout') predictedStockoutCount++;
      else if (item.status === 'LowStock') lowStockCount++;
      else normalCount++;

      if (item.isObsolete) {
        obsoleteCount++;
        totalObsoleteCapital += item.stock * item.product.costPrice;
      }
    });

    return {
      stockoutCount,
      predictedStockoutCount,
      lowStockCount,
      normalCount,
      obsoleteCount,
      totalObsoleteCapital
    };
  }, [productAnalysis]);

  // Automatic Purchase Suggestions List
  const purchaseSuggestions = useMemo(() => {
    return productAnalysis
      .filter(item => item.status === 'Stockout' || item.status === 'PredictedStockout' || item.status === 'LowStock')
      .map(item => {
        // Recommend qty to reach maximum stock
        const recommendedQty = Math.max(1, item.product.maxStock - item.stock);
        const financialImpact = recommendedQty * item.product.costPrice;
        
        // Date calculation for ideal order: today + (days of cover - lead time)
        const daysToOrder = item.daysOfCover - item.leadTimeDays;
        const idealOrderDate = new Date();
        idealOrderDate.setDate(idealOrderDate.getDate() + Math.max(0, daysToOrder));

        return {
          ...item,
          recommendedQty,
          financialImpact,
          idealOrderDate: idealOrderDate.toLocaleDateString('pt-PT'),
          daysToOrder
        };
      })
      .sort((a, b) => a.daysToOrder - b.daysToOrder); // Urgent suggestions first
  }, [productAnalysis]);

  // Action: trigger quick auto-purchase request (opens beautiful proposal modal)
  const handleQuickOrder = (productId: string, qty: number, supplierId: string, name: string) => {
    const item = purchaseSuggestions.find(s => s.product.id === productId);
    if (item) {
      setActiveProposal({
        product: item.product,
        recommendedQty: item.recommendedQty,
        financialImpact: item.financialImpact,
        idealOrderDate: item.idealOrderDate,
        leadTimeDays: item.leadTimeDays,
        associatedSupplier: item.associatedSupplier,
        daysOfCover: item.daysOfCover,
        stock: item.stock,
        avgDailyConsumption: item.avgDailyConsumption
      });
    }
  };

  // Dynamic calculations for the modal proposal
  const modalCalculations = useMemo(() => {
    if (!activeProposal) return null;
    const qty = modalQty || 1;
    const subTotal = qty * activeProposal.product.costPrice;
    const vat = subTotal * 0.23;
    const shipping = 35;
    const total = subTotal + vat + shipping;
    return {
      subTotal,
      vat,
      shipping,
      total
    };
  }, [activeProposal, modalQty]);

  // Handle confirming and emitting the purchase order
  const handleApproveProposal = () => {
    if (!activeProposal || !modalCalculations) return;
    
    const qty = modalQty || 1;
    const prod = activeProposal.product;

    if (onTriggerAutoPurchase) {
      onTriggerAutoPurchase(prod.id, qty, prod.supplierId);
      
      if (onAddAuditLog) {
        onAddAuditLog(
          'COMPRA_PREDITIVA',
          `Aprovou e emitiu proposta de compra automática de ${qty} unidades do produto ${prod.name} baseado na monitorização de ruptura.`
        );
      }

      if (onAddNotification) {
        onAddNotification(
          'Purchase',
          'Proposta de Compra Emitida',
          `Proposta de compra aprovada de ${qty} un enviada para fornecedor do produto ${prod.name}.`
        );
      }

      alert(`Proposta de compra para ${qty} unidades de "${prod.name}" emitida com sucesso!`);
    } else {
      alert(`Módulo de compras integrado. Ordem de compra criada para: ${qty} unidades.`);
    }

    setActiveProposal(null);
  };

  // Download printable HTML document of the active proposal containing the logo
  const handleDownloadProposal = () => {
    if (!activeProposal || !modalCalculations) return;
    
    const p = activeProposal;
    const qty = modalQty || 1;
    const subTotal = modalCalculations.subTotal;
    const vat = modalCalculations.vat;
    const shipping = modalCalculations.shipping;
    const total = modalCalculations.total;
    
    const code = `PROP-${p.product.sku}-${Date.now().toString().slice(-4)}`;
    const filename = `Proposta_Compra_${p.product.sku}_${new Date().toISOString().split('T')[0]}`;

    const logoSvg = `
      <svg viewBox="0 0 120 100" style="width: 80px; height: 65px;" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="35" y="15" width="50" height="50" rx="6" fill="#009EE0" transform="skewX(-10)" />
        <path d="M 52 28 C 45 28, 41 33, 41 40 C 41 47, 46 52, 53 52 C 58 52, 60 49, 61 47" stroke="white" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 64 24 L 59 58 M 62 28 C 68 24, 76 27, 76 34 C 76 41, 68 45, 62 44" stroke="white" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 5 72 C 25 60, 35 84, 55 72 C 75 60, 85 84, 105 72 C 115 66, 118 64, 115 76 C 112 88, 105 84, 85 90 C 65 96, 55 84, 35 90 C 15 96, 8 84, 5 82 Z" fill="#1B3674" />
        <path d="M 5 80 C 20 70, 30 90, 45 80 C 60 70, 70 90, 85 80 C 95 73, 105 77, 108 82 C 100 87, 85 84, 75 88 C 65 92, 55 83, 40 88 C 25 93, 15 84, 5 90 Z" fill="#009EE0" />
      </svg>
    `;

    const htmlReport = `
      <!DOCTYPE html>
      <html lang="pt">
      <head>
        <meta charset="UTF-8">
        <title>Proposta de Compra - ${p.product.name}</title>
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; margin: 40px; line-height: 1.6; }
          .proposal-card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 25px; margin-top: 20px; background-color: #fff; }
          h1 { font-size: 20px; font-weight: bold; margin: 0; color: #1b3674; }
          .details-table { width: 100%; border-collapse: collapse; margin-top: 20px; margin-bottom: 20px; }
          .details-table th { background-color: #f8fafc; border-bottom: 2px solid #cbd5e1; color: #475569; font-weight: bold; text-align: left; padding: 10px; font-size: 11px; text-transform: uppercase; }
          .details-table td { border-bottom: 1px solid #e2e8f0; padding: 10px; font-size: 12px; color: #334155; }
          .text-right { text-align: right; }
          .bold { font-weight: bold; }
          .footer { margin-top: 60px; border-top: 1px dashed #cbd5e1; padding-top: 15px; font-size: 10px; color: #94a3b8; text-align: center; }
          @media print {
            body { margin: 20px; background-color: #fff; }
            button { display: none; }
            .proposal-card { border: none; padding: 0; }
          }
        </style>
      </head>
      <body>
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1b3674; padding-bottom: 15px; margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 15px;">
            ${logoSvg}
            <div style="display: flex; flex-direction: column;">
              <div style="font-family: Arial, sans-serif; font-size: 24px; font-weight: 900; font-style: italic; letter-spacing: -1px; line-height: 1;">
                <span style="color: #009EE0;">CONS</span><span style="color: #1B3674;">PISCINA</span>
              </div>
              <div style="font-family: Arial, sans-serif; font-size: 10px; font-weight: bold; letter-spacing: 0.5px; text-transform: uppercase; color: #64748b; margin-top: 4px;">
                Loja de Consumíveis e Acessórios para Piscina
              </div>
            </div>
          </div>
          <div style="text-align: right;">
            <button onclick="window.print()" style="background-color: #1b3674; color: white; border: none; padding: 10px 18px; border-radius: 6px; font-size: 12px; font-weight: bold; cursor: pointer;">Imprimir / Guardar PDF</button>
          </div>
        </div>

        <div class="proposal-card">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #e2e8f0; padding-bottom: 15px;">
            <div>
              <h2 style="margin: 0; color: #1e293b; font-size: 18px;">PROPOSTA DE COMPRA PREVENTIVA</h2>
              <p style="margin: 5px 0 0 0; font-family: monospace; font-size: 12px; color: #64748b;">Referência: ${code}</p>
            </div>
            <div style="text-align: right; font-size: 12px; color: #475569;">
              <p style="margin: 0;"><strong>Data de Emissão:</strong> ${new Date().toLocaleDateString('pt-PT')}</p>
              <p style="margin: 3px 0 0 0;"><strong>Responsável:</strong> ${currentUserName}</p>
            </div>
          </div>

          <div style="margin-top: 25px; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; font-size: 12px;">
            <div style="border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; background-color: #f8fafc;">
              <strong style="color: #1b3674; display: block; margin-bottom: 5px;">DESTINATÁRIO / FILIAL</strong>
              <strong>Conspicina Distribuição S.A.</strong><br>
              Morada: Armazém Central - Zona Industrial da Maianga<br>
              Contacto: geral@conspicina.com | +244 923 000 000<br>
              Local de Entrega: Luanda Hub (Porto de Luanda)
            </div>
            <div style="border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; background-color: #f8fafc;">
              <strong style="color: #1b3674; display: block; margin-bottom: 5px;">FORNECEDOR PROPONENTE</strong>
              <strong>${p.associatedSupplier.companyName}</strong><br>
              NIF: ${p.associatedSupplier.nif || '540122930'}<br>
              Contacto: ${p.associatedSupplier.contactName || 'Departamento de Vendas'}<br>
              Email/Telefone: ${p.associatedSupplier.email || 'vendas@fornecedor.com'} | ${p.associatedSupplier.phone || '+244 931 222 333'}
            </div>
          </div>

          <table class="details-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Artigo / Descrição</th>
                <th class="text-right">Quantidade</th>
                <th class="text-right">Preço Unitário</th>
                <th class="text-right">Total Líquido</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="font-family: monospace;">${p.product.sku}</td>
                <td style="font-weight: bold;">${p.product.name}</td>
                <td class="text-right">${qty} ${p.product.unit}</td>
                <td class="text-right">${p.product.costPrice.toFixed(2)} €</td>
                <td class="text-right">${subTotal.toFixed(2)} €</td>
              </tr>
              <tr>
                <td colspan="3" style="border: none;"></td>
                <td class="text-right bold">Subtotal:</td>
                <td class="text-right">${subTotal.toFixed(2)} €</td>
              </tr>
              <tr>
                <td colspan="3" style="border: none;"></td>
                <td class="text-right bold">IVA (23%):</td>
                <td class="text-right">${vat.toFixed(2)} €</td>
              </tr>
              <tr>
                <td colspan="3" style="border: none;"></td>
                <td class="text-right bold">Portes de Envio:</td>
                <td class="text-right">${shipping.toFixed(2)} €</td>
              </tr>
              <tr style="font-size: 14px;">
                <td colspan="3" style="border: none;"></td>
                <td class="text-right bold" style="color: #1b3674; border-top: 2px solid #1b3674; padding-top: 15px;">TOTAL ESTIMADO:</td>
                <td class="text-right bold" style="color: #1b3674; border-top: 2px solid #1b3674; padding-top: 15px;">${total.toFixed(2)} €</td>
              </tr>
            </tbody>
          </table>

          <div style="margin-top: 30px; font-size: 11px; padding: 15px; border-left: 4px solid #1b3674; background-color: #f0f9ff; border-radius: 4px;">
            <strong style="color: #0369a1; display: block; margin-bottom: 3px;">JUSTIFICAÇÃO DE ENCOMENDA PREDITIVA (CONSPICINA STOCK AI)</strong>
            Análise automática indica que o estoque físico de <strong>${p.stock} unidades</strong> deste produto está abaixo do nível de segurança. 
            Com um consumo médio de <strong>${p.avgDailyConsumption} unidades/dia</strong>, a cobertura atual é de apenas <strong>${p.daysOfCover} dias</strong>. 
            Considerando o tempo de trânsito regulamentar do fornecedor de <strong>${p.leadTimeDays} dias</strong>, é necessário emitir esta ordem de compra imediatamente para mitigar a rutura e assegurar o nível de serviço ao cliente até <strong>${p.idealOrderDate}</strong>.
          </div>
        </div>

        <div class="footer">
          <p>Conspicina Distribuição S.A. &copy; 2026 - Documento emitido eletronicamente via Conspicina Stock AI</p>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    const blob = new Blob([htmlReport], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.html`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (onAddAuditLog) {
      onAddAuditLog(
        'DOWNLOAD_PROPOSTA',
        `Efetuou download da proposta de compra em formato oficial com logótipo para o produto ${p.product.name} (${p.product.sku}) no valor total de ${total.toFixed(2)} €.`
      );
    }
  };

  // Export the active tab's full table report, complete with the Conspicina logo
  const handleExportTable = () => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let title = '';

    if (activeTab === 'monitor') {
      title = 'Relatório_de_Risco_de_Rutura_de_Estoque';
      headers = ['SKU', 'Produto', 'Categoria', 'Estoque Físico', 'Nível Mínimo', 'Dias de Cobertura', 'Estado'];
      rows = filteredAnalysis.map(item => [
        item.product.sku,
        item.product.name,
        item.product.category,
        `${item.stock} ${item.product.unit}`,
        `${item.product.minStock} ${item.product.unit}`,
        item.daysOfCover === 999 ? 'Estável' : `${item.daysOfCover} dias`,
        item.status === 'Stockout' ? 'Estoque Esgotado' : item.status === 'PredictedStockout' ? 'Rutura Prevista' : item.status === 'LowStock' ? 'Estoque Baixo' : 'Estoque Normal'
      ]);
    } else if (activeTab === 'forecast') {
      title = 'Relatório_de_Previsão_de_Consumo';
      headers = ['SKU', 'Produto', 'Consumo Diário Médio', 'Consumo Mensal Médio', 'Tendência', 'Previsão (30d)', 'Previsão (90d)'];
      rows = filteredAnalysis.map(item => [
        item.product.sku,
        item.product.name,
        `${item.avgDailyConsumption} ${item.product.unit}`,
        `${Math.round(item.avgDailyConsumption * 30)} ${item.product.unit}`,
        item.trend,
        `${item.forecast30Days} ${item.product.unit}`,
        `${item.forecast90Days} ${item.product.unit}`
      ]);
    } else if (activeTab === 'suggestions') {
      title = 'Relatório_de_Sugestões_de_Compra_Preventiva';
      headers = ['SKU', 'Produto Sugerido', 'Fornecedor Preferencial', 'Prazo de Entrega', 'Quantidade Recomendada', 'Impacto Financeiro', 'Data Limite Encomenda'];
      rows = purchaseSuggestions.map(item => [
        item.product.sku,
        item.product.name,
        item.associatedSupplier.companyName,
        `${item.leadTimeDays} dias`,
        `${item.recommendedQty} ${item.product.unit}`,
        formatCurrency(item.financialImpact),
        item.idealOrderDate
      ]);
    }

    const today = new Date().toISOString().split('T')[0];
    const filename = `${title}_${today}`;

    const logoSvg = `
      <svg viewBox="0 0 120 100" style="width: 80px; height: 65px;" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="35" y="15" width="50" height="50" rx="6" fill="#009EE0" transform="skewX(-10)" />
        <path d="M 52 28 C 45 28, 41 33, 41 40 C 41 47, 46 52, 53 52 C 58 52, 60 49, 61 47" stroke="white" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 64 24 L 59 58 M 62 28 C 68 24, 76 27, 76 34 C 76 41, 68 45, 62 44" stroke="white" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 5 72 C 25 60, 35 84, 55 72 C 75 60, 85 84, 105 72 C 115 66, 118 64, 115 76 C 112 88, 105 84, 85 90 C 65 96, 55 84, 35 90 C 15 96, 8 84, 5 82 Z" fill="#1B3674" />
        <path d="M 5 80 C 20 70, 30 90, 45 80 C 60 70, 70 90, 85 80 C 95 73, 105 77, 108 82 C 100 87, 85 84, 75 88 C 65 92, 55 83, 40 88 C 25 93, 15 84, 5 90 Z" fill="#009EE0" />
      </svg>
    `;

    const htmlReport = `
      <!DOCTYPE html>
      <html lang="pt">
      <head>
        <meta charset="UTF-8">
        <title>Relatório - ${title.replace(/_/g, ' ')}</title>
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; margin: 30px; line-height: 1.5; }
          h1 { font-size: 22px; font-weight: bold; margin: 0 0 5px 0; color: #1b3674; }
          p.meta { font-size: 11px; color: #64748b; margin: 2px 0 0 0; font-family: monospace; }
          table { width: 100%; border-collapse: collapse; margin-top: 25px; font-size: 11px; }
          th { background-color: #f8fafc; border-bottom: 2px solid #cbd5e1; color: #475569; font-weight: bold; text-align: left; padding: 10px 8px; text-transform: uppercase; font-size: 9px; }
          td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; color: #334155; }
          tr:nth-child(even) { background-color: #f8fafc; }
          .badge { padding: 3px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; text-transform: uppercase; display: inline-block; }
          .badge-danger { background-color: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
          .badge-warning { background-color: #fef3c7; color: #d97706; border: 1px solid #fde68a; }
          .badge-info { background-color: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
          .badge-success { background-color: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
          .footer { margin-top: 50px; border-top: 1px dashed #cbd5e1; padding-top: 15px; font-size: 10px; color: #94a3b8; text-align: center; }
          @media print {
            body { margin: 15px; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1b3674; padding-bottom: 15px; margin-bottom: 20px;">
          <div style="display: flex; align-items: center; gap: 15px;">
            ${logoSvg}
            <div style="display: flex; flex-direction: column;">
              <div style="font-family: Arial, sans-serif; font-size: 24px; font-weight: 900; font-style: italic; letter-spacing: -1px; line-height: 1;">
                <span style="color: #009EE0;">CONS</span><span style="color: #1B3674;">PISCINA</span>
              </div>
              <div style="font-family: Arial, sans-serif; font-size: 10px; font-weight: bold; letter-spacing: 0.5px; text-transform: uppercase; color: #64748b; margin-top: 4px;">
                Loja de Consumíveis e Acessórios para Piscina
              </div>
            </div>
          </div>
          <div style="text-align: right;">
            <button onclick="window.print()" style="background-color: #1b3674; color: white; border: none; padding: 10px 18px; border-radius: 6px; font-size: 12px; font-weight: bold; cursor: pointer;">Imprimir / Guardar PDF</button>
          </div>
        </div>

        <div style="margin-top: 15px; margin-bottom: 15px;">
          <h2 style="font-size: 18px; color: #334155; margin: 0 0 5px 0;">${title.replace(/_/g, ' ')}</h2>
          <p class="meta">Emitido em: ${new Date().toLocaleString('pt-PT')} | Responsável: ${currentUserName}</p>
        </div>

        <table>
          <thead>
            <tr>
              ${headers.map(h => `<th>${h}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(row => `
              <tr>
                ${row.map((cell, idx) => {
                  if (headers[idx] === 'Estado') {
                    let badgeClass = 'badge-info';
                    if (cell === 'Estoque Esgotado') badgeClass = 'badge-danger';
                    else if (cell === 'Rutura Prevista') badgeClass = 'badge-warning';
                    else if (cell === 'Estoque Baixo') badgeClass = 'badge-warning';
                    else if (cell === 'Estoque Normal') badgeClass = 'badge-success';
                    return `<td><span class="badge ${badgeClass}">${cell}</span></td>`;
                  }
                  return `<td>${(cell || '').replace(/\n/g, '<br>')}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          <p>Conspicina Distribuição S.A. &copy; 2026 - Inteligência de Estoque e Previsões</p>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    const blob = new Blob([htmlReport], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.html`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (onAddAuditLog) {
      onAddAuditLog(
        'EXPORTAR_PREVISAO',
        `Exportou o relatório "${title.replace(/_/g, ' ')}" com logótipo para download.`
      );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Previsões & Ruptura</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Inteligência analítica preditiva para antecipar a rutura de stock, sugerir reposições ideais e otimizar ativos de capital parado.
          </p>
        </div>

        {/* Global Toolbar Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Filial de Análise:</span>
            <select
              value={selectedStoreId}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-950 dark:focus:ring-white shadow-sm cursor-pointer"
            >
              {stores.map(st => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.code})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Blue Banner: Conspicina Stock AI Insights matching mockup */}
      <div className="rounded-xl bg-gradient-to-r from-slate-900 via-slate-850 to-indigo-950 p-6 text-white border border-slate-800 flex items-start gap-4 shadow-md">
        <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-3 text-indigo-400 shrink-0">
          <Sparkles className="h-6 w-6 animate-pulse" />
        </div>
        <div className="space-y-1">
          <h3 className="font-display font-bold text-lg text-white">Conspicina Stock AI Insights</h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-4xl">
            Motor de análise preditiva baseado no consumo histórico e lead time de fornecedores. Deteta riscos de rutura de estoque, sugere compras automáticas de reposição e lista produtos parados (morte de estoque).
          </p>
        </div>
      </div>

      {/* Main 3 columns mockup cards from screenshot */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Risk of Stockout Column */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0 animate-pulse"></span>
            <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-slate-200">Risco de Rutura em Estoque</h3>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {stats.stockoutCount === 0 && stats.predictedStockoutCount === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">Tudo saudável. Sem risco imediato de rotura.</p>
            ) : (
              productAnalysis
                .filter(item => item.status === 'Stockout' || item.status === 'PredictedStockout')
                .slice(0, 5)
                .map(item => (
                  <div 
                    key={item.product.id} 
                    className={`p-3 rounded-lg border text-xs flex justify-between items-start gap-2 ${
                      item.status === 'Stockout' 
                        ? 'border-rose-100 bg-rose-50/40 text-rose-800 dark:bg-rose-950/10 dark:border-rose-900/40 dark:text-rose-300' 
                        : 'border-amber-100 bg-amber-50/40 text-amber-800 dark:bg-amber-950/10 dark:border-amber-900/40 dark:text-amber-300'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <strong className="font-semibold block truncate max-w-[140px]">{item.product.name}</strong>
                      <span className="text-[10px] opacity-75 font-mono">{item.product.sku}</span>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold font-mono ${
                        item.status === 'Stockout' ? 'bg-rose-500 text-white' : 'bg-amber-500 text-white'
                      }`}>
                        {item.status === 'Stockout' ? 'ESGOTADO' : `RUTURA EM ${item.daysOfCover}D`}
                      </span>
                      <span className="block text-[10px] opacity-75 mt-0.5">Stock: {item.stock} un</span>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Automatic purchase suggestions Column */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <span className="h-2 w-2 rounded-full bg-indigo-500 shrink-0"></span>
            <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-slate-200">Sugestão Automática de Compra</h3>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {purchaseSuggestions.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">Estoque coberto. Sem sugestões no momento.</p>
            ) : (
              purchaseSuggestions.slice(0, 5).map(item => (
                <div key={item.product.id} className="p-3 rounded-lg border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 text-xs space-y-2">
                  <div className="flex justify-between items-start gap-1">
                    <div>
                      <strong className="font-semibold text-slate-800 dark:text-slate-200 block truncate max-w-[150px]">{item.product.name}</strong>
                      <span className="text-[10px] text-slate-400 font-mono">Qtd sugerida: <strong className="text-indigo-600 dark:text-indigo-400">{item.recommendedQty} un</strong></span>
                    </div>
                    <button
                      onClick={() => handleQuickOrder(item.product.id, item.recommendedQty, item.product.supplierId, item.product.name)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] px-2 py-1 rounded transition shrink-0 cursor-pointer"
                    >
                      Propor
                    </button>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-100 dark:border-slate-800/60 pt-1.5">
                    <span>Custo: {formatCurrency(item.financialImpact)}</span>
                    <span className="font-mono text-amber-500">Comprar até {item.idealOrderDate}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Obsolete/Non-moving products column (styled exactly like the screenshot with 20% discount suggest) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0"></span>
            <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-slate-200">Produtos Sem Movimento / Obsoletos</h3>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {stats.obsoleteCount === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">Nenhum produto obsoleto registado.</p>
            ) : (
              productAnalysis
                .filter(item => item.isObsolete)
                .map(item => {
                  const capitalBlocked = item.stock * item.product.costPrice;
                  return (
                    <div 
                      key={item.product.id} 
                      className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/10 dark:bg-amber-950/5 text-xs space-y-2.5 border-l-4 border-l-amber-500"
                    >
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <strong className="font-semibold text-slate-900 dark:text-white block truncate max-w-[140px]">
                            {item.product.name}
                          </strong>
                          <span className="text-[10px] text-slate-400 font-mono">{item.product.sku}</span>
                        </div>
                        <span className="inline-block px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 text-[8px] font-bold font-mono shrink-0 uppercase">
                          PARADO HÁ +{item.obsoleteDays}D
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal">
                        Este item está imobilizando capital de <strong className="font-semibold text-slate-850 dark:text-slate-200">{formatCurrency(capitalBlocked)}</strong>. Sugestão: Transferir para outra filial onde há rotação ativa, ou propor promoção promocional de <strong>20%</strong>.
                      </p>
                    </div>
                  );
                })
            )}
          </div>
        </div>

      </div>

      {/* Tab Navigation for Detailed Data */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        <button 
          onClick={() => setActiveTab('monitor')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'monitor' 
              ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white font-bold' 
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          <AlertTriangle className="h-4 w-4 text-rose-500" /> Monitor de Ruturas ({stats.stockoutCount + stats.predictedStockoutCount})
        </button>
        <button 
          onClick={() => setActiveTab('forecast')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'forecast' 
              ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white font-bold' 
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          <TrendingUp className="h-4 w-4 text-blue-500" /> Previsão de Consumo & Tendências
        </button>
        <button 
          onClick={() => setActiveTab('suggestions')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'suggestions' 
              ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white font-bold' 
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          <ShoppingBag className="h-4 w-4 text-indigo-500" /> Sugestões de Compra ({purchaseSuggestions.length})
        </button>
      </div>

      {/* Main Workspace content */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        
        {/* Table/List Filter Header with Export options */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Pesquisar por SKU, nome ou categoria..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs text-slate-800 dark:text-white border-0 focus:ring-0 w-64 p-0 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportTable}
              className="flex items-center gap-1.5 bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold text-xs px-3 py-1.5 rounded-lg transition shadow-sm cursor-pointer"
              title="Descarregar relatório em formato PDF/Imprimir com o logótipo oficial"
            >
              <Download className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Exportar Relatório (PDF)</span>
            </button>
            
            <div className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
              <Info className="h-3.5 w-3.5 text-slate-400 font-sans" />
              <span>Dados em tempo real com logótipo oficial Conspicina.</span>
            </div>
          </div>
        </div>

        {/* Tab Content 1: Stockout Monitor */}
        {activeTab === 'monitor' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider bg-slate-50/50 dark:bg-slate-900/30">
                  <th className="py-3 px-4">Produto</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4 text-center">Estoque Físico</th>
                  <th className="py-3 px-4 text-center">Nível Mínimo</th>
                  <th className="py-3 px-4 text-center">Dias de Cobertura</th>
                  <th className="py-3 px-4 text-center">Estado de Alerta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filteredAnalysis.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 italic text-slate-400">Nenhum produto correspondente encontrado.</td>
                  </tr>
                ) : (
                  filteredAnalysis.map(item => (
                    <tr key={item.product.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/20 transition">
                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <strong className="font-semibold text-slate-800 dark:text-white block">{item.product.name}</strong>
                          <span className="text-[10px] text-slate-400 font-mono">{item.product.sku}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-500">{item.product.category}</td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                        {item.stock} {item.product.unit}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-500">
                        {item.product.minStock} {item.product.unit}
                      </td>
                      <td className="py-3 px-4 text-center font-mono">
                        {item.daysOfCover === 999 ? 'Estável' : `${item.daysOfCover} dias`}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {item.status === 'Stockout' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40">
                            🔴 Stock Esgotado
                          </span>
                        ) : item.status === 'PredictedStockout' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40">
                            🟠 Rutura Prevista
                          </span>
                        ) : item.status === 'LowStock' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-yellow-50 text-yellow-700 dark:bg-yellow-950/20 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-900/40">
                            🟡 Stock Baixo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40">
                            🟢 Stock Normal
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab Content 2: Consumption Forecast */}
        {activeTab === 'forecast' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider bg-slate-50/50 dark:bg-slate-900/30">
                  <th className="py-3 px-4">Produto</th>
                  <th className="py-3 px-4 text-center">Consumo Diário Médio</th>
                  <th className="py-3 px-4 text-center">Consumo Mensal Médio</th>
                  <th className="py-3 px-4 text-center">Tendência (Próx. Período)</th>
                  <th className="py-3 px-4 text-center">Previsão (30 dias)</th>
                  <th className="py-3 px-4 text-center">Previsão (90 dias)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filteredAnalysis.map(item => (
                  <tr key={item.product.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/20 transition">
                    <td className="py-3 px-4">
                      <div className="space-y-0.5">
                        <strong className="font-semibold text-slate-800 dark:text-white block">{item.product.name}</strong>
                        <span className="text-[10px] text-slate-400 font-mono">{item.product.sku}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-slate-700 dark:text-slate-300">
                      {item.avgDailyConsumption} {item.product.unit}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-slate-500">
                      {Math.round(item.avgDailyConsumption * 30)} {item.product.unit}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {item.trend === 'Crescente' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold font-mono">
                          📈 Crescente (+25%)
                        </span>
                      ) : item.trend === 'Decrescente' ? (
                        <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold font-mono">
                          📉 Decrescente (-20%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-500 font-semibold font-mono">
                          ⚖️ Estável
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-slate-850 dark:text-slate-200">
                      {item.forecast30Days} {item.product.unit}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-slate-500">
                      {item.forecast90Days} {item.product.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab Content 3: Automatic Purchase Suggestions */}
        {activeTab === 'suggestions' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider bg-slate-50/50 dark:bg-slate-900/30">
                  <th className="py-3 px-4">Produto Sugerido</th>
                  <th className="py-3 px-4">Fornecedor Preferencial</th>
                  <th className="py-3 px-4 text-center">Prazo de Entrega</th>
                  <th className="py-3 px-4 text-center">Qtd Recomendada</th>
                  <th className="py-3 px-4 text-center">Impacto Financeiro</th>
                  <th className="py-3 px-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {purchaseSuggestions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 italic text-slate-400">Excelente! Nenhum produto necessita de compra imediata.</td>
                  </tr>
                ) : (
                  purchaseSuggestions.map(item => (
                    <tr key={item.product.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-850/20 transition">
                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <strong className="font-semibold text-slate-800 dark:text-white block">{item.product.name}</strong>
                          <span className="text-[10px] text-slate-400 font-mono">{item.product.sku}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-350">{item.associatedSupplier.companyName}</td>
                      <td className="py-3 px-4 text-center font-mono text-slate-500">{item.leadTimeDays} dias</td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                        {item.recommendedQty} {item.product.unit}
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {formatCurrency(item.financialImpact)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleQuickOrder(item.product.id, item.recommendedQty, item.product.supplierId, item.product.name)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition shrink-0 cursor-pointer shadow-sm flex items-center gap-1 mx-auto"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" /> Criar Proposta
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Proposal Overlay Modal */}
      <AnimatePresence>
        {activeProposal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/40">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Proposta de Compra Preventiva</h3>
                </div>
                <button 
                  onClick={() => setActiveProposal(null)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg p-1 transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-6 text-sm">
                
                {/* Embedded Document Preview representation with logo */}
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-slate-50 dark:bg-slate-950/30 space-y-4">
                  
                  {/* Top Brand Block */}
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <svg viewBox="0 0 120 100" className="h-10 w-12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="35" y="15" width="50" height="50" rx="6" fill="#009EE0" transform="skewX(-10)" />
                        <path d="M 52 28 C 45 28, 41 33, 41 40 C 41 47, 46 52, 53 52 C 58 52, 60 49, 61 47" stroke="white" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M 64 24 L 59 58 M 62 28 C 68 24, 76 27, 76 34 C 76 41, 68 45, 62 44" stroke="white" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M 5 72 C 25 60, 35 84, 55 72 C 75 60, 85 84, 105 72 C 115 66, 118 64, 115 76 C 112 88, 105 84, 85 90 C 65 96, 55 84, 35 90 C 15 96, 8 84, 5 82 Z" fill="#1B3674" />
                        <path d="M 5 80 C 20 70, 30 90, 45 80 C 60 70, 70 90, 85 80 C 95 73, 105 77, 108 82 C 100 87, 85 84, 75 88 C 65 92, 55 83, 40 88 C 25 93, 15 84, 5 90 Z" fill="#009EE0" />
                      </svg>
                      <div className="leading-tight">
                        <div className="font-display font-black italic text-sm tracking-tight"><span className="text-[#009EE0]">CONS</span><span className="text-slate-800 dark:text-white">PISCINA</span></div>
                        <div className="text-[7px] text-slate-500 font-bold uppercase tracking-wider">Consumíveis para Piscina</div>
                      </div>
                    </div>
                    <div className="text-right text-[10px] font-mono text-slate-400">
                      <span>Proposta Eletrónica</span>
                    </div>
                  </div>

                  {/* Product details */}
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400 block font-mono text-[10px] uppercase">Artigo / SKU</span>
                      <strong className="text-slate-800 dark:text-slate-200 font-semibold">{activeProposal.product.name}</strong>
                      <span className="text-slate-500 block font-mono text-[10px] mt-0.5">{activeProposal.product.sku}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-mono text-[10px] uppercase">Fornecedor</span>
                      <strong className="text-slate-800 dark:text-slate-200 font-semibold">{activeProposal.associatedSupplier.companyName}</strong>
                      <span className="text-slate-500 block text-[10px] mt-0.5">{activeProposal.associatedSupplier.email || 'vendas@fornecedor.com'}</span>
                    </div>
                  </div>

                  {/* Predictive insights justifications */}
                  <div className="bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/40 dark:border-indigo-900/30 p-3 rounded-lg text-xs leading-relaxed text-indigo-900 dark:text-indigo-300">
                    <strong>Alerta Conspicina AI:</strong> O estoque físico atual é de <strong>{activeProposal.stock} un</strong> (abaixo do nível mínimo de {activeProposal.product.minStock} un). Com consumo diário de {activeProposal.avgDailyConsumption} un, o estoque durará apenas <strong>{activeProposal.daysOfCover} dias</strong>. Prazo de entrega do fornecedor é de {activeProposal.leadTimeDays} dias. Recomenda-se encomendar até <strong>{activeProposal.idealOrderDate}</strong>.
                  </div>
                </div>

                {/* Form to configure quantity dynamically */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Quantidade a Encomendar</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        value={modalQty}
                        onChange={(e) => setModalQty(Math.max(1, parseInt(e.target.value) || 0))}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 text-slate-900 dark:text-white"
                      />
                      <span className="text-xs font-bold text-slate-400 uppercase font-mono">{activeProposal.product.unit}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Preço de Custo Unitário</label>
                    <div className="px-3 py-2 bg-slate-50 dark:bg-slate-950/60 rounded-lg border border-slate-200/60 dark:border-slate-800/60 font-semibold font-mono text-slate-700 dark:text-slate-300">
                      {formatCurrency(activeProposal.product.costPrice)}
                    </div>
                  </div>
                </div>

                {/* Pricing Summary */}
                {modalCalculations && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2 text-xs">
                    <div className="flex justify-between items-center text-slate-500">
                      <span>Subtotal Líquido ({modalQty} x {formatCurrency(activeProposal.product.costPrice)})</span>
                      <span className="font-mono">{formatCurrency(modalCalculations.subTotal)}</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-500">
                      <span>IVA Estimado (23%)</span>
                      <span className="font-mono">{formatCurrency(modalCalculations.vat)}</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-500">
                      <span>Portes / Custos de Envio</span>
                      <span className="font-mono">{formatCurrency(modalCalculations.shipping)}</span>
                    </div>
                    <div className="flex justify-between items-center font-bold text-slate-800 dark:text-white text-sm border-t border-slate-100 dark:border-slate-800/80 pt-2">
                      <span className="text-indigo-600 dark:text-indigo-400">VALOR TOTAL ESTIMADO</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">{formatCurrency(modalCalculations.total)}</span>
                    </div>
                  </div>
                )}

              </div>

              {/* Modal Footer Actions */}
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-right">
                <button
                  onClick={() => setActiveProposal(null)}
                  className="w-full sm:w-auto bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>

                <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={handleDownloadProposal}
                    className="w-full sm:w-auto bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Download className="h-4 w-4 text-slate-500" />
                    <span>Descarregar Proposta (PDF)</span>
                  </button>

                  <button
                    onClick={handleApproveProposal}
                    className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer shadow-md shadow-indigo-500/10 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Aprovar & Enviar Pedido</span>
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
