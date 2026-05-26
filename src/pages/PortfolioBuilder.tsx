import { useStore } from '@/store/store'
import { categoryConfig, categoryOrder } from '@/data/funds'
import { ArrowLeft, Plus, X } from 'lucide-react'

export function PortfolioBuilder() {
  const {
    portfolio, setCurrentView, removeFund,
  } = useStore()
  const { allocations } = portfolio

  return (
    <div className="flex-1 overflow-y-auto bg-stone-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-stone-200 px-6 py-3">
        <div className="flex items-center justify-between max-w-5xl mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView('builder')}
              className="text-stone-400 hover:text-stone-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span className="text-sm text-stone-500">
                {allocations.length} ativos selecionados
              </span>
            </div>
          </div>
          <div className="text-sm font-medium text-stone-600">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
              allocations.reduce((s, a) => s + a.amount, 0)
            )} / {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(portfolio.initialAmount)}
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="max-w-5xl mx-auto px-6 py-6">
        {categoryOrder.map((category) => {
          const config = categoryConfig[category as keyof typeof categoryConfig]
          const categoryAllocs = allocations.filter(a => a.category === category)
          if (categoryAllocs.length === 0) return null

          return (
            <div key={category} className="mb-8">
              {/* Category header */}
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="h-px flex-1"
                  style={{ backgroundColor: config.color }}
                />
                <span
                  className="text-sm font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white border"
                  style={{
                    borderColor: config.color + '40',
                    color: config.color,
                  }}
                >
                  {config.label}
                </span>
                <div
                  className="h-px flex-1"
                  style={{ backgroundColor: config.color }}
                />
              </div>

              {/* Fund cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {categoryAllocs.map(alloc => (
                  <FundCard key={alloc.fundId} allocation={alloc} onRemove={() => removeFund(alloc.fundId)} />
                ))}
              </div>
            </div>
          )
        })}

        {/* Add fund section */}
        <button
          onClick={() => setCurrentView('selection')}
          className="w-full border-2 border-dashed border-stone-200 rounded-xl py-12 flex flex-col items-center justify-center gap-3 hover:border-sky-400 hover:bg-sky-50/50 transition-all group"
        >
          <div className="w-12 h-12 rounded-full bg-sky-100 group-hover:bg-sky-200 flex items-center justify-center transition-colors">
            <Plus className="w-6 h-6 text-sky-500" />
          </div>
          <span className="text-sm font-medium text-stone-400 group-hover:text-sky-600 transition-colors">
            Adicionar ativo
          </span>
        </button>
      </div>
    </div>
  )
}

function FundCard({ allocation, onRemove }: {
  allocation: { fundId: string; fundName: string; category: string; percentage: number; amount: number }
  onRemove: () => void
}) {
  const { updatePercentage } = useStore()
  const config = categoryConfig[allocation.category as keyof typeof categoryConfig]
  if (!config) return null

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const percent = parseFloat(e.target.value)
    updatePercentage(allocation.fundId, percent)
  }

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-stone-300 text-stone-600 focus:ring-amber-400 shrink-0" />
          <h3 className="text-xs font-semibold text-stone-700 leading-tight truncate">
            {allocation.fundName}
          </h3>
        </div>
        <button
          onClick={onRemove}
          className="p-1 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
          title="Remover ativo"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="bg-stone-50 rounded-lg p-3 mb-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-xs text-stone-500">% da Carteira</span>
            <input
              type="number"
              value={allocation.percentage.toFixed(2)}
              onChange={(e) => {
                const val = parseFloat(e.target.value)
                if (!isNaN(val) && val >= 0) {
                  updatePercentage(allocation.fundId, val)
                }
              }}
              className="w-16 bg-white border border-stone-200 rounded px-2 py-1 text-xs text-center font-semibold text-stone-700 outline-none focus:border-amber-400"
              min="0"
              max="100"
              step="0.01"
            />
            <span className="text-xs text-stone-400">%</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-stone-500">Investimento</span>
          </div>
        </div>
        <div className="text-lg font-bold text-stone-800">
          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(allocation.amount)}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="range"
          min="0"
          max="100"
          step="0.5"
          value={allocation.percentage}
          onChange={handleSliderChange}
          className="flex-1 h-1.5 bg-stone-200 rounded-full appearance-none cursor-pointer"
          style={{
            accentColor: config.color,
          }}
        />
        <span className="text-xs font-medium text-stone-500 w-12 text-right">
          {allocation.percentage.toFixed(1)}%
        </span>
      </div>
    </div>
  )
}
