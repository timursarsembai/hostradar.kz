'use client';

import { useState, useMemo } from 'react';

type PlanFeature = {
  vcpu_count?: number;
  ram_mb?: number;
  storage_mb?: number;
  storage_type?: string;
  traffic_limit_gb?: number;
};

type PlanPrice = {
  amount: number;
  currency: string;
  period: string;
};

type Plan = {
  id: string;
  name: string;
  provider: string;
  url: string | null;
  features: PlanFeature;
  price: PlanPrice | null;
};

export default function VpsTable({ initialPlans }: { initialPlans: Plan[] }) {
  const [sortField, setSortField] = useState<'price' | 'ram' | 'vcpu' | null>('price');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  const [providerFilter, setProviderFilter] = useState<string>('all');
  const [minRam, setMinRam] = useState<number>(0);
  const [minVcpu, setMinVcpu] = useState<number>(0);

  const providers = useMemo(() => {
    const unique = new Set(initialPlans.map(p => p.provider));
    return Array.from(unique);
  }, [initialPlans]);

  const filteredAndSortedPlans = useMemo(() => {
    let result = [...initialPlans];

    // Filter
    if (providerFilter !== 'all') {
      result = result.filter(p => p.provider === providerFilter);
    }
    if (minRam > 0) {
      result = result.filter(p => (p.features.ram_mb || 0) >= minRam * 1024);
    }
    if (minVcpu > 0) {
      result = result.filter(p => (p.features.vcpu_count || 0) >= minVcpu);
    }

    // Sort
    if (sortField) {
      result.sort((a, b) => {
        let valA = 0;
        let valB = 0;
        
        if (sortField === 'price') {
          valA = a.price ? a.price.amount : Infinity;
          valB = b.price ? b.price.amount : Infinity;
        } else if (sortField === 'ram') {
          valA = a.features.ram_mb || 0;
          valB = b.features.ram_mb || 0;
        } else if (sortField === 'vcpu') {
          valA = a.features.vcpu_count || 0;
          valB = b.features.vcpu_count || 0;
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [initialPlans, sortField, sortOrder, providerFilter, minRam, minVcpu]);

  const toggleSort = (field: 'price' | 'ram' | 'vcpu') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Filters */}
      <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 p-6 rounded-2xl flex flex-wrap gap-6 items-end">
        <div className="flex flex-col gap-2">
          <label className="text-sm text-slate-400 font-medium">Провайдер</label>
          <select 
            value={providerFilter} 
            onChange={(e) => setProviderFilter(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500 transition-colors"
          >
            <option value="all">Все провайдеры</option>
            {providers.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm text-slate-400 font-medium">RAM от (ГБ)</label>
          <input 
            type="number" 
            min="0"
            value={minRam || ''} 
            onChange={(e) => setMinRam(parseInt(e.target.value) || 0)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500 transition-colors w-24"
            placeholder="0"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm text-slate-400 font-medium">vCPU от</label>
          <input 
            type="number" 
            min="0"
            value={minVcpu || ''} 
            onChange={(e) => setMinVcpu(parseInt(e.target.value) || 0)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-blue-500 transition-colors w-24"
            placeholder="0"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/50 border-b border-slate-800 text-slate-400 text-sm">
                <th className="p-4 font-medium">Тариф</th>
                <th className="p-4 font-medium">Провайдер</th>
                <th className="p-4 font-medium cursor-pointer hover:text-white transition-colors" onClick={() => toggleSort('vcpu')}>
                  vCPU {sortField === 'vcpu' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="p-4 font-medium cursor-pointer hover:text-white transition-colors" onClick={() => toggleSort('ram')}>
                  RAM {sortField === 'ram' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="p-4 font-medium">Накопитель</th>
                <th className="p-4 font-medium cursor-pointer hover:text-white transition-colors" onClick={() => toggleSort('price')}>
                  Цена/мес {sortField === 'price' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th className="p-4 font-medium text-right">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredAndSortedPlans.length > 0 ? (
                filteredAndSortedPlans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 font-medium text-white">{plan.name}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-slate-800 rounded-md text-xs font-semibold text-blue-400 border border-slate-700">
                        {plan.provider}
                      </span>
                    </td>
                    <td className="p-4 text-slate-300">{plan.features.vcpu_count || '?'} яд.</td>
                    <td className="p-4 text-slate-300">{plan.features.ram_mb ? `${plan.features.ram_mb / 1024} ГБ` : '?'}</td>
                    <td className="p-4 text-slate-300">
                      {plan.features.storage_mb ? `${plan.features.storage_mb / 1024} ГБ` : '?'} 
                      <span className="text-slate-500 ml-1">{plan.features.storage_type || ''}</span>
                    </td>
                    <td className="p-4 font-bold text-white">
                      {plan.price ? (
                        <span>{plan.price.amount} {plan.price.currency}</span>
                      ) : (
                        <span className="text-slate-500 font-normal">Нет данных</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {plan.url && (
                        <a 
                          href={plan.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-block px-4 py-2 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white border border-blue-600/30 rounded-lg transition-all text-sm font-medium"
                        >
                          Подробнее
                        </a>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    Тарифы не найдены. Попробуйте изменить фильтры.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
