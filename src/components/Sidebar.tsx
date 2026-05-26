import { useStore } from '@/store/store'
import { categoryConfig } from '@/data/funds'
import { DonutChart } from './DonutChart'
import { SaveIndicator } from './SaveIndicator'
import { Pencil, Plus } from 'lucide-react'

export function Sidebar() {
  const {
    portfolio, totalInvested, remaining, currentView, setCurrentView,
    portfolioName, setPortfolioName, setAllocations,
  } = useStore()

  const categoryTotals = Object.entries(categoryConfig).map(([key, config]) => {
    const total = portfolio.allocations
      .filter(a => a.category === key)
      .reduce((sum, a) => sum + a.amount, 0)
    const percentage = totalInvested > 0 ? (total / totalInvested) * 100 : 0
    return { key, ...config, total, percentage }
  })

  if (currentView === 'builder') {
    return (
      <div className="w-[280px] bg-white border-r border-stone-200 flex flex-col h-full overflow-y-auto">
        {/* Logo */}
        <div className="p-4 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-amber-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">MC</span>
            </div>
            <span className="text-lg font-bold text-stone-800">Minha Carteira</span>
          </div>
        </div>

        {/* Portfolio selector */}
        <div className="p-4 border-b border-stone-100">
          <div className="flex justify-center mb-4">
            <div className="flex items-center gap-2 bg-stone-100 rounded-lg px-3 py-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <select className="bg-transparent text-sm font-medium text-stone-700 outline-none cursor-pointer">
                <option>{portfolioName}</option>
                <option>Minha Carteira 2</option>
              </select>
              <Pencil className="w-3 h-3 text-stone-400 cursor-pointer hover:text-stone-600" />
            </div>
          </div>

          {/* Donut chart */}
          <div className="flex justify-center mb-4">
            <DonutChart size={160} />
          </div>

          {/* Category legend */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Carteira</span>
            {categoryTotals.map(cat => (
              <div key={cat.key} className="flex items-center gap-2 text-xs">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="text-stone-600">{cat.percentage.toFixed(1)}%</span>
                <span className="text-stone-400">{cat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Portfolio name */}
        <div className="p-4 border-b border-stone-100">
          <label className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
            Nome do Portfólio
          </label>
          <div className="mt-1 flex items-center gap-1 bg-stone-100 rounded-lg px-3 py-2">
            <Pencil className="w-3.5 h-3.5 text-stone-400" />
            <input
              type="text"
              value={portfolioName}
              onChange={(e) => setPortfolioName(e.target.value)}
              className="bg-transparent text-sm text-stone-700 outline-none w-full"
            />
          </div>
        </div>

        {/* Investment value */}
        <div className="p-4 border-b border-stone-100">
          <label className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
            Valor de Investimento
          </label>
          <input
            type="text"
            value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 }).format(portfolio.initialAmount)}
            onChange={(e) => {
              const val = parseFloat(e.target.value.replace(/[^\d]/g, ''))
              if (!isNaN(val)) {
                setAllocations(portfolio.allocations.map(a => ({
                  ...a,
                  percentage: (a.amount / val) * 100,
                })))
              }
            }}
            className="mt-1 w-full bg-stone-100 rounded-lg px-3 py-2 text-sm text-stone-700 outline-none border-2 border-transparent focus:border-amber-400"
          />
          <span className="text-xs text-stone-400 mt-1 block">
            Restante: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.max(0, remaining))}
          </span>
        </div>

        {/* Add button */}
        <div className="p-4">
          <button
            onClick={() => setCurrentView('selection')}
            className="w-full bg-gradient-to-r from-sky-400 to-sky-500 text-white py-2.5 rounded-lg text-sm font-medium hover:from-sky-500 hover:to-sky-600 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Adicionar ativo
          </button>
        </div>

        {/* Save indicator */}
        <div className="p-4 border-t border-stone-100">
          <SaveIndicator />
        </div>
      </div>
    )
  }

  return null
}
