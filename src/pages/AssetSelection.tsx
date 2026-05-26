import { useStore } from '@/store/store'
import { categoryConfig } from '@/data/funds'
import { Fund } from '@/types'
import { ArrowLeft, Search, Check } from 'lucide-react'

export function AssetSelection() {
  const {
    searchTerm, setSearchTerm, selectedCategories, setSelectedCategories,
    filteredFunds, addFund, portfolio, setCurrentView,
  } = useStore()

  const categories = ['estabilidade', 'diversificacao', 'valorizacao', 'antifragilidade']

  const handleAddFund = (fund: Fund) => {
    const amount = (portfolio.initialAmount / 10) * 0.5 // 5% of initial as default
    addFund(fund, amount)
  }

  return (
    <div className="flex-1 overflow-y-auto bg-stone-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-stone-200 px-6 py-3">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView('builder')}
              className="text-stone-400 hover:text-stone-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-stone-800">Selecione um ativo</h1>
              <p className="text-xs text-stone-400">
                Para ver seu portfólio, primeiro você deve comprar, começando por adicionar um ativo.
                Utilize a busca ou selecione um tipo e continue no próximo passo.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="Digite para buscar ativos (nome, CNPJ ou ticker)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-stone-200 rounded-xl text-sm text-stone-700 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100 transition-all"
          />
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map(cat => {
            const config = categoryConfig[cat as keyof typeof categoryConfig]
            const isActive = selectedCategories.includes(cat)
            return (
              <button
                key={cat}
                onClick={() => {
                  if (isActive) {
                    setSelectedCategories(selectedCategories.filter(c => c !== cat))
                  } else {
                    setSelectedCategories([...selectedCategories, cat])
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  isActive
                    ? 'border-transparent text-white shadow-sm'
                    : 'border-stone-200 text-stone-500 hover:border-stone-300'
                }`}
                style={isActive ? { backgroundColor: config.color } : {}}
              >
                {config.label}
              </button>
            )
          })}
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredFunds.map(fund => (
            <div
              key={fund.id}
              className="border rounded-lg p-3 bg-white hover:shadow-md transition-all border-stone-200 relative overflow-hidden"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: categoryConfig[fund.category as keyof typeof categoryConfig]?.color }} />
                <button
                  onClick={() => handleAddFund(fund)}
                  className="w-5 h-5 rounded border-2 border-stone-300 hover:border-green-500 hover:bg-green-50 flex items-center justify-center transition-all"
                >
                  <Check className="w-3 h-3 text-green-500 opacity-0 hover:opacity-100" />
                </button>
              </div>
              <p className="text-xs font-medium text-stone-700 leading-relaxed mb-1">
                {fund.name}
              </p>
              <p className="text-xs text-stone-400 mb-2">{fund.broker}</p>
              {fund.cnpj && (
                <p className="text-[10px] text-stone-300">CNPJ: {fund.cnpj}</p>
              )}
            </div>
          ))}
        </div>

        {filteredFunds.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-stone-100 mx-auto mb-4 flex items-center justify-center">
              <Search className="w-6 h-6 text-stone-300" />
            </div>
            <p className="text-sm text-stone-400">Nenhum ativo encontrado</p>
          </div>
        )}
      </div>
    </div>
  )
}
