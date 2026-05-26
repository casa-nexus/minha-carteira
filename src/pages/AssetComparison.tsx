import { useState } from 'react'
import { useStore } from '@/store/store'
import { categoryConfig } from '@/data/funds'
import { Fund } from '@/types'
import { ArrowLeft, Search } from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

export function AssetComparison() {
  const { searchTerm, setSearchTerm, availableFunds } = useStore()
  const [selectedFunds, setSelectedFunds] = useState<Fund[]>([])
  const [period, setPeriod] = useState('1 Ano')

  // Filter funds for selection
  const filteredFunds = availableFunds.filter(f => {
    if (!searchTerm) return true
    return f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.cnpj.includes(searchTerm) ||
      f.broker.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const handleToggleFund = (fund: Fund) => {
    if (selectedFunds.some(f => f.id === fund.id)) {
      setSelectedFunds(selectedFunds.filter(f => f.id !== fund.id))
    } else {
      setSelectedFunds([...selectedFunds, fund])
    }
  }

  const chartData = generateComparisonData(selectedFunds)

  return (
    <div className="flex-1 overflow-y-auto bg-stone-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-stone-200 px-6 py-3">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <button className="text-stone-400 hover:text-stone-600">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-stone-800">Compare os ativos</h1>
              <p className="text-xs text-stone-400">Compare a rentabilidade, o retorno e outros indicadores de ativos.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* Search bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="Digite para buscar Fundos, Ações e Renda Fixa (nome, CNPJ ou ticker)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-stone-200 rounded-xl text-sm text-stone-700 outline-none focus:border-sky-400"
          />
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['Estabilidade', 'Diversificação', 'Valorização', 'Antifragilidade'].map(cat => (
            <button
              key={cat}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors"
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div className="flex items-center gap-6 mb-6 bg-white rounded-xl p-4 border border-stone-200">
          <div>
            <label className="text-xs text-stone-400 block mb-1">Aplicação Inicial</label>
            <input
              type="text"
              defaultValue="R$ 100,00"
              className="w-28 text-sm text-stone-700 bg-stone-50 border border-stone-200 rounded-lg px-3 py-1.5 outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-stone-400 block mb-1">Benchmarks</label>
            <div className="flex gap-2">
              {['CDI', 'IBOV', 'IPCA', 'Dólar'].map(bm => (
                <button
                  key={bm}
                  className={`px-3 py-1 text-xs rounded border transition-colors ${
                    bm === 'CDI'
                      ? 'bg-stone-800 text-white border-stone-800'
                      : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {bm}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-stone-400 block mb-1">Período</label>
            <div className="flex gap-1">
              {['Ótimo', 'Mês', '6 Meses', '1 Ano', '5 Anos'].map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 text-xs rounded border transition-colors ${
                    period === p
                      ? 'bg-stone-800 text-white border-stone-800'
                      : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-6 mb-6 border-b border-stone-200">
          {['Rentabilidade', 'Retorno', 'Underwater', 'Correlação'].map((tab, i) => (
            <button
              key={tab}
              className={`pb-2 text-sm font-medium transition-colors border-b-2 ${
                i === 0 ? 'border-stone-800 text-stone-800' : 'border-transparent text-stone-400 hover:text-stone-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="bg-white rounded-xl border border-stone-200 p-4 mb-6">
          <h3 className="text-sm font-semibold text-stone-700 mb-4">
            Gráfico de Rentabilidade - 09/05/2025 a 08/05/2026
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f4" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#a8a29e' }} />
              <YAxis
                tick={{ fontSize: 10, fill: '#a8a29e' }}
                tickFormatter={(v) => `R$ ${v.toLocaleString('pt-BR')}`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#1c1917', color: '#e7e5e4', fontSize: '12px', borderRadius: '8px' }}
              />
              <Legend />
              {selectedFunds.length === 0 && (
                <Line
                  name="CDI"
                  type="monotone"
                  dataKey="cdi"
                  stroke="#14b8a6"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              )}
              {selectedFunds.map((fund, i) => {
                const colors = ['#f59e0b', '#10b981', '#6366f1', '#ec4899', '#06b6d4']
                return (
                  <Line
                    key={fund.id}
                    name={fund.name.substring(0, 30)}
                    type="monotone"
                    dataKey={`fund_${fund.id}`}
                    stroke={colors[i % colors.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                )
              })}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Selected funds table */}
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-stone-50">
              <tr>
                <th className="text-left py-2 px-4 text-stone-500 font-medium">Ativo</th>
                <th className="text-center py-2 px-4 text-stone-500 font-medium">Rentabilidade</th>
                <th className="text-center py-2 px-4 text-stone-500 font-medium">Volatilidade</th>
                <th className="text-center py-2 px-4 text-stone-500 font-medium">Sharpe</th>
                <th className="text-center py-2 px-4 text-stone-500 font-medium">Taxa de Admin</th>
                <th className="text-center py-2 px-4 text-stone-500 font-medium">PL (milhões)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-stone-100 hover:bg-stone-50">
                <td className="py-2 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-teal-500 rounded-full" />
                    <span className="text-stone-700">CDI</span>
                  </div>
                </td>
                <td className="text-center py-2 px-4 text-stone-600">R$ 114,77</td>
                <td className="text-center py-2 px-4 text-stone-600">0,01%</td>
                <td className="text-center py-2 px-4 text-stone-600">0,00</td>
                <td className="text-center py-2 px-4 text-stone-400">-</td>
                <td className="text-center py-2 px-4 text-stone-400">-</td>
              </tr>
              {selectedFunds.map((fund, i) => {
                const colors = ['#f59e0b', '#10b981', '#6366f1', '#ec4899', '#06b6d4']
                return (
                  <tr key={fund.id} className="border-t border-stone-100 hover:bg-stone-50">
                    <td className="py-2 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2" style={{ backgroundColor: colors[i % colors.length] }} />
                        <span className="text-stone-700 font-medium">{fund.name.substring(0, 30)}...</span>
                      </div>
                    </td>
                    <td className="text-center py-2 px-4 text-stone-600">
                      {(Math.random() * 200).toFixed(2)}
                    </td>
                    <td className="text-center py-2 px-4 text-stone-600">
                      {(Math.random() * 10).toFixed(2)}%
                    </td>
                    <td className="text-center py-2 px-4 text-stone-600">
                      {(Math.random() * 2).toFixed(2)}
                    </td>
                    <td className="text-center py-2 px-4 text-stone-600">
                      {(Math.random() * 2).toFixed(2)}%
                    </td>
                    <td className="text-center py-2 px-4 text-stone-600">
                      {(Math.random() * 1000).toFixed(0)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Monthly returns */}
        {selectedFunds.length > 0 && (
          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden mt-4">
            <div className="p-4 border-b border-stone-100">
              <h4 className="text-sm font-semibold text-stone-700">Retorno Mensal</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-stone-50">
                  <tr>
                    <th className="text-left py-2 px-3 text-stone-500 font-medium">Ativo</th>
                    {['Abr 26', 'Mar 26', 'Fev 26', 'Jan 26', 'Dez 25', 'Nov 25', 'Out 25', 'Set 25', 'Ago 25', 'Jul 25', 'Jun 25', 'Mai 25'].map(m => (
                      <th key={m} className="py-2 px-2 text-stone-500 font-medium text-center">{m}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-stone-100">
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-teal-500 rounded-full" />
                        <span className="text-stone-700">CDI</span>
                      </div>
                    </td>
                    {[1.09, 1.21, 1.00, 1.16, 1.22, 1.05, 1.28, 1.22, 1.16, 1.28, 1.10, 1.14].map(v => (
                      <td key="cdi" className="text-center py-2 px-2 text-stone-600">{v}%</td>
                    ))}
                  </tr>
                  {selectedFunds.map((fund, index) => (
                    <tr key={fund.id} className="border-t border-stone-100 bg-stone-50/50">
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2" style={{ backgroundColor: ['#f59e0b', '#10b981', '#6366f1', '#ec4899', '#06b6d4'][index % 5] }} />
                          <span className="text-stone-700 font-medium">{fund.name.substring(0, 25)}...</span>
                        </div>
                      </td>
                      {[1.09, 1.21, 1.00, 1.16, 1.22, 1.05, 1.28, 1.22, 1.16, 1.28, 1.10, 1.14].map(v => (
                        <td key={v} className="text-center py-2 px-2 text-stone-600">{(v + (Math.random() - 0.5) * 2).toFixed(2)}%</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Fund selector */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-stone-700 mb-3">Adicionar ativos para comparar</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredFunds.map(fund => (
              <button
                key={fund.id}
                onClick={() => handleToggleFund(fund)}
                className={`border rounded-lg p-3 text-left transition-all ${
                  selectedFunds.some(f => f.id === fund.id)
                    ? 'border-green-400 bg-green-50'
                    : 'border-stone-200 bg-white hover:bg-stone-50'
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: categoryConfig[fund.category as keyof typeof categoryConfig]?.color }} />
                  {selectedFunds.some(f => f.id === fund.id) && (
                    <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 13l4 4L19 7" /></svg>
                    </div>
                  )}
                </div>
                <p className="text-xs font-medium text-stone-700 leading-tight">{fund.name}</p>
                <p className="text-[10px] text-stone-400 mt-1">{fund.broker}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function generateComparisonData(funds: Fund[]) {
  const data = []
  let cdiValue = 100

  for (let i = 0; i < 12; i++) {
    cdiValue *= (1 + 0.008 + (Math.random() - 0.5) * 0.004)
    const date = new Date(2025, 5 + i, 1)
    const entry: any = {
      date: `${date.toLocaleString('pt-BR', { month: '2-digit' })}/${date.getFullYear()}`,
      cdi: Math.round(cdiValue * 100) / 100,
    }

    funds.forEach((fund) => {
      let fundValue = 100
      for (let j = 0; j < i + 1; j++) {
        const noise = (Math.random() - 0.45) * 0.03
        fundValue *= (1 + noise)
      }
      entry[`fund_${fund.id}`] = Math.round(fundValue * 100) / 100
    })

    data.push(entry)
  }
  return data
}
