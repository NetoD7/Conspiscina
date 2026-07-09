/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Cpu, 
  TrendingUp, 
  AlertTriangle, 
  ShoppingBag, 
  Boxes, 
  HelpCircle, 
  Sparkles, 
  TrendingDown, 
  Eye, 
  CheckCircle, 
  Zap 
} from 'lucide-react';
import { Product, AIAlert, Supplier } from '../types';

interface AIPanelViewProps {
  products: Product[];
  alerts: AIAlert[];
  suppliers: Supplier[];
  onSolveAlert: (alertId: string) => void;
  onTriggerAutoPurchase: (productId: string, qty: number, supplierId: string) => void;
}

export default function AIPanelView({
  products,
  alerts,
  suppliers,
  onSolveAlert,
  onTriggerAutoPurchase
}: AIPanelViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'alerts' | 'forecast' | 'slow_rotation' | 'anomalies'>('alerts');

  // Simulated sales forecasting for next quarter
  const forecastData = products.map(p => {
    const totalStock = Object.values(p.storeStocks).reduce((a, b) => a + b, 0);
    const predictedGrowth = p.sku === 'CONSP-SEN-001' ? 24 : p.sku === 'CONSP-FIB-010' ? 12 : -8;
    const projectedDemand = Math.round(totalStock * (1 + predictedGrowth / 100));

    return {
      sku: p.sku,
      name: p.name,
      currentStock: totalStock,
      category: p.category,
      trend: predictedGrowth >= 0 ? 'Up' : 'Down',
      growth: predictedGrowth,
      projectedDemand,
      confidence: p.sku === 'CONSP-SEN-001' ? '92%' : p.sku === 'CONSP-ZEB-T1000' ? '88%' : '74%'
    };
  });

  // Simulated low rotation/obsolete items
  const slowRotationItems = products.filter(p => {
    // Siemens sensor in Braga or synthetic oil has low movement
    return p.sku === 'CONSP-SEN-001' || p.sku === 'CONSP-SHL-OIL-5L';
  }).map(p => {
    const totalStock = Object.values(p.storeStocks).reduce((a, b) => a + b, 0);
    const daysSinceLastOutflow = p.sku === 'CONSP-SEN-001' ? 45 : 32;

    return {
      sku: p.sku,
      name: p.name,
      category: p.category,
      stock: totalStock,
      daysSinceLastOutflow,
      actionSuggested: p.sku === 'CONSP-SEN-001' 
        ? 'Gerar Nota de Saída para transferência parcial para Lisboa (Alta procura)' 
        : 'Lançar campanha de consumo de manutenção preventiva nas filiais.'
    };
  });

  // Simulated anomalies
  const anomalies = [
    {
      id: 'an-1',
      date: '2026-07-02T06:30:00Z',
      type: 'Desvio de Inventário',
      severity: 'Medium',
      message: 'Detetada quebra atípica de 15% na contagem do produto Acoplador Hidráulico na filial de Braga. Média habitual: < 2%.',
      status: 'Aguardando Auditoria Física'
    },
    {
      id: 'an-2',
      date: '2026-07-01T14:20:00Z',
      type: 'Divergência de Quantidade',
      severity: 'Low',
      message: 'Divergência superior a 15 unidades na Nota de Saída NS-2026-000001 pelo operador Carlos Silva.',
      status: 'Justificado pelo Comercial'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Cpu className="h-8 w-8 text-indigo-600 animate-pulse" /> Inteligência Artificial Conspicina
          </h1>
          <p className="text-sm text-slate-500">Previsão de rupturas, escoamento de obsoletos, forecasting comercial e auditoria.</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 border border-indigo-100 shadow-sm">
          <Sparkles className="h-4 w-4 animate-bounce text-indigo-500" /> IA Generativa & Analítica Ativa
        </div>
      </div>

      {/* Internal Navigation tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button 
          onClick={() => setActiveSubTab('alerts')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeSubTab === 'alerts' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="h-4 w-4 text-amber-500" /> Alertas Inteligentes ({alerts.filter(a => a.status === 'Active').length})
        </button>
        <button 
          onClick={() => setActiveSubTab('forecast')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeSubTab === 'forecast' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="h-4 w-4 text-blue-500" /> Previsão de Vendas & Demanda
        </button>
        <button 
          onClick={() => setActiveSubTab('slow_rotation')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeSubTab === 'slow_rotation' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Boxes className="h-4 w-4 text-slate-500" /> Produtos de Baixa Rotação
        </button>
        <button 
          onClick={() => setActiveSubTab('anomalies')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition flex items-center gap-1.5 ${
            activeSubTab === 'anomalies' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Zap className="h-4 w-4 text-rose-500" /> Deteção de Anomalias ({anomalies.length})
        </button>
      </div>

      {/* View switching panel */}
      <div className="space-y-4">
        {/* TAB 1: Alerts & Auto-Purchases */}
        {activeSubTab === 'alerts' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Recomendações e Alertas Operacionais Ativos</h3>
            
            <div className="grid grid-cols-1 gap-4">
              {alerts.filter(a => a.status === 'Active').map(alert => {
                const prod = products.find(p => p.id === alert.productId);
                
                return (
                  <div key={alert.id} className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-300 transition">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`rounded-lg p-2.5 border ${
                        alert.severity === 'High' 
                          ? 'bg-rose-50 text-rose-700 border-rose-100' 
                          : alert.severity === 'Medium' 
                            ? 'bg-amber-50 text-amber-700 border-amber-100' 
                            : 'bg-blue-50 text-blue-700 border-blue-100'
                      }`}>
                        <AlertTriangle className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-slate-900 text-sm">{alert.title}</h4>
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold font-mono uppercase ${
                            alert.severity === 'High' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                          }`}>
                            Severidade {alert.severity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{alert.message}</p>
                        <span className="text-[10px] text-slate-400 font-mono block">Data de emissão: {new Date(alert.date).toLocaleString('pt-PT')}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-stretch md:self-auto justify-end border-t border-slate-100 md:border-transparent pt-3 md:pt-0">
                      {alert.type === 'AutoPurchase' && alert.suggestedQty && prod && (
                        <button 
                          onClick={() => {
                            onTriggerAutoPurchase(prod.id, alert.suggestedQty!, prod.supplierId);
                            onSolveAlert(alert.id);
                          }}
                          className="rounded-lg bg-slate-900 text-white px-3.5 py-1.5 text-xs font-bold hover:bg-slate-800 transition flex items-center gap-1.5"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" /> Emitir Compra ({alert.suggestedQty} un)
                        </button>
                      )}
                      
                      <button 
                        onClick={() => onSolveAlert(alert.id)}
                        className="rounded-lg border border-slate-200 bg-white text-slate-600 px-3 py-1.5 text-xs font-bold hover:bg-slate-50 transition"
                      >
                        Marcar Resolvido
                      </button>
                    </div>
                  </div>
                );
              })}

              {alerts.filter(a => a.status === 'Active').length === 0 && (
                <div className="text-center py-16 border border-dashed border-slate-200 bg-slate-50/50 rounded-xl text-slate-400">
                  <CheckCircle className="mx-auto h-12 w-12 text-slate-300 mb-2" />
                  <p className="text-sm font-semibold">Tudo em conformidade!</p>
                  <p className="text-xs text-slate-400 mt-1">A IA não detetou riscos operacionais adicionais neste ciclo.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Sales Forecasting & Demand planning */}
        {activeSubTab === 'forecast' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-slate-50 p-4 border border-slate-100 rounded-xl">
              <div className="space-y-1">
                <h3 className="font-display font-semibold text-slate-900 text-sm">Planeamento Inteligente de Demanda para o Próximo Trimestre</h3>
                <p className="text-xs text-slate-500">Calculado com base no histórico de saídas diárias, sazonalidade regional e lead times.</p>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Algoritmo: Conspicina Forecast v1.4</span>
            </div>

            <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 font-bold uppercase text-[10px] text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-4">SKU / Produto</th>
                    <th className="p-4">Estoque Atual</th>
                    <th className="p-4">Projeção Trimestre</th>
                    <th className="p-4">Sugestão de Demanda</th>
                    <th className="p-4 text-center">Índice Confiança</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {forecastData.map(item => (
                    <tr key={item.sku} className="hover:bg-slate-50/50 font-sans">
                      <td className="p-4">
                        <span className="font-mono font-bold text-slate-900 block">{item.sku}</span>
                        <span className="text-slate-500 text-[11px] block">{item.name}</span>
                      </td>
                      <td className="p-4 font-mono font-semibold text-slate-800">{item.currentStock} un</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 text-xs font-bold ${
                          item.growth >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {item.growth >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                          {item.growth >= 0 ? '+' : ''}{item.growth}% de demanda
                        </span>
                      </td>
                      <td className="p-4">
                        Previsão de consumo de <strong className="text-slate-800 font-mono">{item.projectedDemand} un</strong>. 
                        {item.projectedDemand > item.currentStock ? (
                          <span className="text-rose-600 text-[10px] font-semibold block mt-1">⚠️ Necessário Reforço de Compras</span>
                        ) : (
                          <span className="text-emerald-600 text-[10px] font-semibold block mt-1">✓ Estoque Seguro</span>
                        )}
                      </td>
                      <td className="p-4 text-center font-mono font-bold text-slate-600">{item.confidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Slow rotation / Obsoletes */}
        {activeSubTab === 'slow_rotation' && (
          <div className="space-y-4">
            <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 text-xs text-amber-800 leading-relaxed">
              <strong>Estoque Inativo Flag:</strong> Os seguintes itens de estoque registam ausência prolongada de Notas de Saída (consumo interno/transferência física). 
              A permanência estagnada destes materiais ocupa espaço útil nas instalações físicas.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {slowRotationItems.map(item => (
                <div key={item.sku} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-xs font-bold text-slate-500 uppercase bg-slate-100 px-1.5 py-0.5 rounded">{item.sku}</span>
                      <h4 className="font-semibold text-slate-900 text-sm mt-1">{item.name}</h4>
                    </div>
                    <span className="text-xs font-bold font-mono text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full">
                      {item.daysSinceLastOutflow} dias inativo
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs border-t border-b border-slate-100 py-3 text-slate-500 font-mono">
                    <div>
                      <span>Unidades Paradas:</span>
                      <strong className="block text-slate-800 text-sm mt-0.5">{item.stock} un</strong>
                    </div>
                    <div>
                      <span>Categoria:</span>
                      <strong className="block text-slate-900 text-sm mt-0.5 font-sans">{item.category}</strong>
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-indigo-700 bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                    Sugerido: {item.actionSuggested}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Anomalies */}
        {activeSubTab === 'anomalies' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Controle Antifraude e Alertas de Ruído</h3>

            <div className="space-y-3">
              {anomalies.map(anom => (
                <div key={anom.id} className="rounded-xl border border-rose-100 bg-rose-50/10 p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-rose-100 text-rose-800 font-bold px-2 py-0.5 text-[10px] font-mono uppercase">{anom.type}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{new Date(anom.date).toLocaleString('pt-PT')}</span>
                    </div>
                    <p className="text-xs text-slate-800 font-semibold leading-relaxed mt-1">{anom.message}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                    <span className="text-[11px] font-bold text-slate-500 uppercase font-mono bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">{anom.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
