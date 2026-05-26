import { useStore } from '@/store/store'
import { categoryConfig } from '@/data/funds'
import { DonutChart } from '@/components/DonutChart'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell as RechartsCell,
} from 'recharts'

export function PortfolioView() {
  const { portfolio } = useStore()
  const { allocations } = portfolio

  return (
    <div className="flex-1 overflow-y-auto bg-stone-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-stone-200 px-6 py-3">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-xl font-bold text-stone-800">Veja sua SuperCarteira</h1>
          <p className="text-xs text-stone-400">Veja a performance, rentabilidade e outros indicadores do seu portfólio.</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6">
        {/* Portfolio selector and benchmarks */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-stone-100 rounded-lg px-3 py-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span className="text-sm font-medium text-stone-700">{portfolio.name}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-400">Período</span>
            {['Ótimo', 'Mês', '6 Meses', '1 Ano', '5 Anos'].map((p, i) => (
              <button
                key={p}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  i === 0
                    ? 'bg-stone-800 text-white'
                    : 'bg-white text-stone-500 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <CategoryTabs />

        {/* Rentabilidade section */}
        <div className="mb-6">
          <div className="bg-stone-800 rounded-t-xl px-4 py-2.5 flex items-center justify-between">
            <span className="text-sm font-semibold text-amber-400">Rentabilidade</span>
          </div>
          <div className="bg-white rounded-b-xl p-4 border-x border-b border-stone-200">
            <p className="text-xs text-stone-500 mb-4">
              Gráfico de Rentabilidade - 10/10/2025 a 08/05/2026
            </p>

            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={generatePerformanceData()}>
                <defs>
                  <linearGradient id="colorRent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#a8a29e' }} />
                <YAxis
                  tick={{ fontSize: 10, fill: '#a8a29e' }}
                  tickFormatter={(v) => `R$ ${v.toLocaleString('pt-BR')}`}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', color: '#e7e5e4', fontSize: '12px', borderRadius: '8px' }}
                  formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'SuperCarteira']}
                />
                <Area type="monotone" dataKey="value" stroke="#10b981" fill="url(#colorRent)" strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>

            {/* Return metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              <MetricCard label="Retorno" value="+12.4%" positive />
              <MetricCard label="% CDI" value="95.2%" positive />
              <MetricCard label="Volatilidade" value="8.7%" positive={false} />
              <MetricCard label="Sharpe" value="1.42" positive />
            </div>
          </div>
        </div>

        {/* Risco section */}
        <div className="mb-6">
          <div className="bg-stone-800 rounded-t-xl px-4 py-2.5">
            <span className="text-sm font-semibold text-amber-400">Risco</span>
          </div>
          <div className="bg-white rounded-b-xl p-4 border-x border-b border-stone-200">
            <p className="text-xs text-stone-500 mb-4">
              Gráfico de Risco - 06/11/2025 a 08/05/2026
            </p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={generateRiskData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#a8a29e' }} />
                <YAxis
                  tick={{ fontSize: 10, fill: '#a8a29e' }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip contentStyle={{ backgroundColor: '#1c1917', color: '#e7e5e4', fontSize: '12px', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="risk" stroke="#f59e0b" fill="none" strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
              <MetricCard label="Volatilidade 12m" value="12.24%" />
              <MetricCard label="Volatilidade" value="8.7%" />
              <MetricCard label="Índice de Sharpe" value="1.42" positive />
              <MetricCard label="Dias Positivos" value="73" />
              <MetricCard label="Dias Negativos" value="70" />
            </div>
          </div>
        </div>

        {/* Liquidez section */}
        <div className="mb-6">
          <div className="bg-stone-800 rounded-t-xl px-4 py-2.5">
            <span className="text-sm font-semibold text-amber-400">Liquidez</span>
          </div>
          <div className="bg-white rounded-b-xl p-4 border-x border-b border-stone-200">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={generateLiquidityData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="days" tick={{ fontSize: 10, fill: '#a8a29e' }} label={{ value: 'Dias para liquidez', position: 'insideBottom', offset: -5, fontSize: 10, fill: '#a8a29e' }} />
                <YAxis tick={{ fontSize: 10, fill: '#a8a29e' }} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1c1917', color: '#e7e5e4', fontSize: '12px', borderRadius: '8px' }}
                  formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`]}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {generateLiquidityData().map((_, i) => (
                    <RechartsCell key={i} fill="#10b981" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Carteira allocation */}
        <div>
          <div className="bg-stone-800 rounded-t-xl px-4 py-2.5">
            <span className="text-sm font-semibold text-amber-400">Carteira</span>
          </div>
          <div className="bg-white rounded-b-xl p-6 border-x border-b border-stone-200">
            <div className="flex items-center justify-center gap-12">
              <DonutChart size={200} />
              <div className="space-y-3">
                {allocations.reduce<Record<string, number>>((acc, a) => {
                  acc[a.category] = (acc[a.category] || 0) + a.amount
                  return acc
                }, {}) && Object.entries(
                  allocations.reduce<Record<string, number>>((acc, a) => {
                    acc[a.category] = (acc[a.category] || 0) + a.amount
                    return acc
                  }, {})
                ).map(([cat, amount]) => {
                  const total = allocations.reduce((s, a) => s + a.amount, 0)
                  const pct = total > 0 ? (amount / total) * 100 : 0
                  const config = categoryConfig[cat as keyof typeof categoryConfig]
                  return (
                    <div key={cat} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config?.color }} />
                      <span className="text-stone-600">{config?.label}</span>
                      <span className="font-semibold text-stone-800">{pct.toFixed(1)}%</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="bg-stone-50 rounded-lg p-3 text-center">
      <span className="text-xs text-stone-500">{label}</span>
      <p className={`text-lg font-bold ${positive === undefined ? 'text-stone-800' : positive ? 'text-emerald-600' : 'text-red-500'}`}>
        {value}
      </p>
    </div>
  )
}

function CategoryTabs() {
  const tabs = ['Rentabilidade', 'Risco', 'Liquidez', 'Carteira']
  return (
    <div className="flex gap-6 mb-6 border-b border-stone-200">
      {tabs.map((tab, i) => (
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
  )
}

function generatePerformanceData() {
  const data = []
  let value = 30000
  for (let i = 0; i < 200; i++) {
    value += (Math.random() - 0.52) * 200
    const date = new Date(2025, 9, 10 + Math.floor(i / 6.5))
    data.push({
      date: `${date.getMonth() + 1}/${String(date.getDate()).padStart(2, '0')}`,
      value: Math.round(value * 100) / 100,
    })
  }
  return data
}

function generateRiskData() {
  const data = []
  let value = 0
  for (let i = 0; i < 180; i++) {
    value += (Math.random() - 0.48) * 2
    const date = new Date(2025, 10, 6 + Math.floor(i / 6))
    data.push({
      date: `${date.getMonth() + 1}/${String(date.getDate()).padStart(2, '0')}`,
      risk: parseFloat(value.toFixed(2)),
    })
  }
  return data
}

function generateLiquidityData() {
  return [
    { days: 1, amount: 1500 },
    { days: 6, amount: 19500 },
    { days: 12, amount: 5000 },
    { days: 21, amount: 2250 },
    { days: 22, amount: 3000 },
    { days: 23, amount: 2250 },
    { days: 32, amount: 1500 },
    { days: 33, amount: 1000 },
    { days: 63, amount: 2250 },
  ]
}
