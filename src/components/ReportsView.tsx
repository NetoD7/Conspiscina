/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  BarChart, 
  FileText, 
  Calendar, 
  Activity, 
  ShieldAlert, 
  Monitor, 
  MapPin, 
  CheckCircle, 
  Info, 
  Search 
} from 'lucide-react';
import { Product, AuditLog, StockMovement } from '../types';

interface ReportsViewProps {
  products: Product[];
  movements: StockMovement[];
  auditLogs: AuditLog[];
}

export default function ReportsView({
  products,
  movements,
  auditLogs
}: ReportsViewProps) {
  const [activeReportTab, setActiveReportTab] = useState<'audit' | 'abc' | 'movements'>('audit');
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // ABC Curve Sorting Logic (Cumulative physical quantity percentage)
  const sortedByQty = [...products].map(p => {
    const totalStock = Object.values(p.storeStocks).reduce((a, b) => a + b, 0);
    return { ...p, totalStock };
  }).sort((a, b) => b.totalStock - a.totalStock);

  const totalCatalogStock = sortedByQty.reduce((sum, item) => sum + item.totalStock, 0);

  let cumulativeSum = 0;
  const abcCurveItems = sortedByQty.map(item => {
    cumulativeSum += item.totalStock;
    const share = totalCatalogStock > 0 ? (item.totalStock / totalCatalogStock) * 100 : 0;
    const cumulativePct = totalCatalogStock > 0 ? (cumulativeSum / totalCatalogStock) * 100 : 0;
    
    // Standard ABC criteria: A: up to 80%, B: 80% to 95%, C: 95% to 100%
    let classification: 'A' | 'B' | 'C' = 'C';
    if (cumulativePct <= 80) classification = 'A';
    else if (cumulativePct <= 95) classification = 'B';

    return {
      ...item,
      share,
      cumulativePct,
      classification
    };
  });

  const handleActualExport = (format: 'PDF' | 'Excel' | 'CSV') => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let title = '';

    if (activeReportTab === 'audit') {
      title = 'Log_de_Auditoria';
      headers = ['Quem', 'Função', 'Ação', 'Data & Hora', 'Descrição', 'Dispositivo', 'IP'];
      rows = filteredAuditLogs.map(log => [
        log.userName,
        log.role,
        log.action,
        new Date(log.date).toLocaleString('pt-PT'),
        log.description + (log.before ? ` (Anterior: ${log.before})` : '') + (log.after ? ` (Novo: ${log.after})` : ''),
        log.device,
        log.ipAddress
      ]);
    } else if (activeReportTab === 'abc') {
      title = 'Curva_ABC_Pareto';
      headers = ['Classificação', 'SKU', 'Produto', 'Estoque Físico', '% Participação', '% Acumulado'];
      rows = abcCurveItems.map(item => [
        item.classification,
        item.sku,
        item.name,
        `${item.totalStock} ${item.unit}`,
        item.share.toFixed(2) + '%',
        item.cumulativePct.toFixed(2) + '%'
      ]);
    } else if (activeReportTab === 'movements') {
      title = 'Historico_de_Movimentos';
      headers = ['Data & Hora', 'Tipo', 'Motivo', 'SKU', 'Produto', 'Quantidade', 'Saldo Anterior', 'Saldo Atual'];
      rows = movements.map(mov => [
        new Date(mov.date).toLocaleString('pt-PT'),
        mov.type === 'Inflow' ? 'Entrada' : mov.type === 'Outflow' ? 'Saída' : 'Transferência',
        mov.reason,
        mov.sku,
        mov.productName,
        (mov.type === 'Outflow' ? '-' : '+') + mov.quantity.toString(),
        mov.previousStock.toString(),
        mov.currentStock.toString()
      ]);
    }

    const today = new Date().toISOString().split('T')[0];
    const filename = `${title}_${today}`;

    if (format === 'CSV' || format === 'Excel') {
      const BOM = '\uFEFF';
      const separator = format === 'Excel' ? ';' : ',';
      
      const headerLine = headers.map(h => `"${h.replace(/"/g, '""')}"`).join(separator);
      const csvContent = rows.map(row => 
        row.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(separator)
      ).join('\n');
      
      const fullContent = BOM + headerLine + '\n' + csvContent;
      const blob = new Blob([fullContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}.${format === 'Excel' ? 'csv' : 'csv'}`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setExportSuccess(`Relatório exportado para Excel/CSV com sucesso! O arquivo "${filename}.csv" foi descarregado.`);
    } else if (format === 'PDF') {
      const htmlReport = `
        <!DOCTYPE html>
        <html lang="pt">
        <head>
          <meta charset="UTF-8">
          <title>Relatório - ${title.replace(/_/g, ' ')}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; margin: 30px; line-height: 1.5; }
            h1 { font-size: 24px; font-weight: bold; margin-bottom: 5px; color: #1e293b; }
            p.meta { font-size: 12px; color: #64748b; margin-bottom: 25px; font-family: monospace; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
            th { background-color: #f8fafc; border-bottom: 2px solid #cbd5e1; color: #475569; font-weight: bold; text-align: left; padding: 10px 8px; text-transform: uppercase; font-size: 9px; }
            td { border-bottom: 1px solid #e2e8f0; padding: 10px 8px; color: #334155; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .badge { padding: 3px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; text-transform: uppercase; display: inline-block; }
            .badge-primary { background-color: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; }
            .badge-success { background-color: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
            .badge-danger { background-color: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
            .footer { margin-top: 50px; border-top: 1px dashed #cbd5e1; padding-top: 15px; font-size: 10px; color: #94a3b8; text-align: center; }
            @media print {
              body { margin: 15px; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div style="display: flex; justify-content: space-between; align-items: start; border-bottom: 2px solid #0f172a; padding-bottom: 15px; margin-bottom: 20px;">
            <div>
              <h1>Conspicina Stock - Relatório Geral</h1>
              <p style="margin: 2px 0 0 0; font-size: 13px; color: #475569; font-weight: bold;">${title.replace(/_/g, ' ')}</p>
              <p class="meta">Emitido em: ${new Date().toLocaleString('pt-PT')} | Formato: PDF/Print</p>
            </div>
            <div style="text-align: right;">
              <button onclick="window.print()" style="background-color: #0f172a; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-size: 12px; font-weight: bold; cursor: pointer;">Imprimir / Guardar PDF</button>
            </div>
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
                    if (headers[idx] === 'Classificação' && (cell === 'A' || cell === 'B' || cell === 'C')) {
                      const badgeClass = cell === 'A' ? 'badge-primary' : cell === 'B' ? 'badge-success' : '';
                      return `<td><span class="badge ${badgeClass}">${cell}</span></td>`;
                    }
                    if (headers[idx] === 'Tipo' && (cell === 'Entrada' || cell === 'Saída' || cell === 'Transferência')) {
                      const badgeClass = cell === 'Entrada' ? 'badge-success' : cell === 'Saída' ? 'badge-danger' : 'badge-primary';
                      return `<td><span class="badge ${badgeClass}">${cell}</span></td>`;
                    }
                    return `<td>${(cell || '').replace(/\n/g, '<br>')}</td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <p>Conspicina Distribuição S.A. &copy; 2026 - Sistema de Auditoria e Rastreamento de Estoque</p>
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

      setExportSuccess(`Relatório PDF/HTML exportado! O arquivo "${filename}.html" foi descarregado e abrirá a janela de impressão do seu navegador.`);
    }

    setTimeout(() => {
      setExportSuccess(null);
    }, 5000);
  };

  // Filtered Audit Logs
  const filteredAuditLogs = auditLogs.filter(log => {
    const term = searchTerm.toLowerCase();
    return (
      log.userName.toLowerCase().includes(term) ||
      log.action.toLowerCase().includes(term) ||
      log.description.toLowerCase().includes(term) ||
      (log.before && log.before.toLowerCase().includes(term)) ||
      (log.after && log.after.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Relatórios & Auditoria</h1>
          <p className="text-sm text-slate-500">Curvas de giro de estoque, logs operacionais de auditoria e rastreabilidade irrefutável.</p>
        </div>
        
        {/* Export buttons */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleActualExport('Excel')}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" /> Exportar Excel
          </button>
          <button 
            onClick={() => handleActualExport('PDF')}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm"
          >
            <FileText className="h-4 w-4 text-rose-600" /> Exportar PDF
          </button>
          <button 
            onClick={() => handleActualExport('CSV')}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm"
          >
            <Download className="h-4 w-4 text-blue-600" /> CSV
          </button>
        </div>
      </div>

      {/* Export feedback message toast */}
      {exportSuccess && (
        <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-pulse">
          <CheckCircle className="h-4 w-4 text-emerald-600" /> {exportSuccess}
        </div>
      )}

      {/* Sub tabs navigation */}
      <div className="flex gap-2 border-b border-slate-200">
        <button 
          onClick={() => setActiveReportTab('audit')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeReportTab === 'audit' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldAlert className="h-4 w-4 text-slate-700" /> Log de Auditoria (LGPD Compliance)
        </button>
        <button 
          onClick={() => setActiveReportTab('abc')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeReportTab === 'abc' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart className="h-4 w-4 text-indigo-500" /> Curva ABC (Pareto 80/20)
        </button>
        <button 
          onClick={() => setActiveReportTab('movements')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeReportTab === 'movements' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity className="h-4 w-4 text-blue-500" /> Histórico de Movimentos
        </button>
      </div>

      {/* Report tabs display */}
      <div className="space-y-4">
        
        {/* TAB 1: Audit Log (Compliant security grid) */}
        {activeReportTab === 'audit' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Log de Rastreabilidade Corporativa</h3>
                <p className="text-[11px] text-slate-400">Todos os lançamentos fiscais, exclusões, alterações de estoque e status operacionais registados irreversivelmente.</p>
              </div>

              {/* Search Audit Logs */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Pesquisar utilizador, alteração..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 pl-8 pr-4 py-1.5 text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-950 bg-white"
                />
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600 border-collapse">
                  <thead className="bg-slate-50 font-bold uppercase text-[9px] text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="p-4">Quem & Perfil</th>
                      <th className="p-4">Ação</th>
                      <th className="p-4">Data & Hora</th>
                      <th className="p-4">Descrição</th>
                      <th className="p-4">Metadados de Origem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px] leading-relaxed">
                    {filteredAuditLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/50">
                        <td className="p-4">
                          <span className="font-sans font-bold text-slate-900 block">{log.userName}</span>
                          <span className="text-[10px] text-slate-400 font-sans block">Função: {log.role}</span>
                        </td>
                        <td className="p-4">
                          <span className="rounded bg-slate-100 border border-slate-200 text-slate-700 px-2 py-0.5 text-[9px] font-bold block uppercase tracking-wide w-fit">
                            {log.action}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500">{new Date(log.date).toLocaleString('pt-PT')}</td>
                        <td className="p-4 font-sans text-slate-700">
                          <div>{log.description}</div>
                          {log.before && <div className="text-[10px] text-rose-500 mt-1">Anterior: <span className="font-mono">{log.before}</span></div>}
                          {log.after && <div className="text-[10px] text-emerald-600 mt-0.5">Novo: <span className="font-mono">{log.after}</span></div>}
                        </td>
                        <td className="p-4 font-sans text-slate-400 text-[10px] space-y-0.5">
                          <p className="flex items-center gap-1"><Monitor className="h-3 w-3" /> {log.device}</p>
                          <p className="flex items-center gap-1"><MapPin className="h-3 w-3" /> IP: {log.ipAddress}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ABC Curve */}
        {activeReportTab === 'abc' && (
          <div className="space-y-4">
            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 text-xs text-slate-600 flex items-start gap-2.5">
              <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
              <p>
                <strong>Classificação de Pareto (80/20):</strong> A classificação divide o estoque em 3 classes baseando-se na quantidade física de itens. 
                <strong> Classe A (Alto Giro/Volume):</strong> Representa até 80% do volume físico total de unidades estocadas. 
                <strong> Classe B (Médio Giro/Volume):</strong> Entre 80% e 95%. 
                <strong> Classe C (Baixo Giro/Volume):</strong> Itens de menor giro físico que representam os 5% finais do volume de estoque.
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-4">Classificação</th>
                    <th className="p-4">SKU / Produto</th>
                    <th className="p-4">Estoque Físico</th>
                    <th className="p-4 text-right">% Participação</th>
                    <th className="p-4 text-right">% Acumulado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {abcCurveItems.map(item => (
                    <tr key={item.sku} className="hover:bg-slate-50/50">
                      <td className="p-4 font-sans font-extrabold">
                        <span className={`h-6 w-6 rounded-full flex items-center justify-center text-xs text-white ${
                          item.classification === 'A' ? 'bg-indigo-600' : item.classification === 'B' ? 'bg-blue-500' : 'bg-slate-400'
                        }`}>
                          {item.classification}
                        </span>
                      </td>
                      <td className="p-4 font-sans">
                        <span className="font-mono font-bold text-slate-900 block">{item.sku}</span>
                        <span className="text-slate-500 text-[11px] block">{item.name}</span>
                      </td>
                      <td className="p-4 font-bold text-slate-700">{item.totalStock} {item.unit}</td>
                      <td className="p-4 text-right text-indigo-600 font-semibold">{item.share.toFixed(2)}%</td>
                      <td className="p-4 text-right font-bold text-slate-900">{item.cumulativePct.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Stock Movement ledger */}
        {activeReportTab === 'movements' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Histórico de Transações e Lançamentos Físicos</h3>

            <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-4">Data & Hora</th>
                    <th className="p-4">Tipo</th>
                    <th className="p-4">Motivo</th>
                    <th className="p-4">Produto</th>
                    <th className="p-4 text-center">Quantidade</th>
                    <th className="p-4 font-sans text-center">Saldo Anterior</th>
                    <th className="p-4 text-center">Saldo Atual</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-slate-500">
                  {movements.map(mov => (
                    <tr key={mov.id} className="hover:bg-slate-50/50">
                      <td className="p-4">{new Date(mov.date).toLocaleString('pt-PT')}</td>
                      <td className="p-4 font-bold uppercase">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] ${
                          mov.type === 'Inflow' ? 'bg-emerald-100 text-emerald-800' : mov.type === 'Outflow' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {mov.type === 'Inflow' ? 'Entrada' : mov.type === 'Outflow' ? 'Saída' : 'Transferência'}
                        </span>
                      </td>
                      <td className="p-4 font-sans text-slate-700 font-medium">{mov.reason}</td>
                      <td className="p-4 font-sans">
                        <strong className="text-slate-900 font-mono block">{mov.sku}</strong>
                        <span className="text-[11px] text-slate-400 block">{mov.productName}</span>
                      </td>
                      <td className="p-4 text-center font-bold text-slate-900">
                        {mov.type === 'Outflow' ? '-' : '+'}{mov.quantity}
                      </td>
                      <td className="p-4 text-center">{mov.previousStock}</td>
                      <td className="p-4 text-center font-bold text-slate-950">{mov.currentStock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: Cost audit and margins - REMOVED FINANCIALS */}
      </div>
    </div>
  );
}
