export type FundCategory = 'estabilidade' | 'diversificacao' | 'valorizacao' | 'antifragilidade' | 'outros'

export interface Fund {
  id: string
  name: string
  category: FundCategory
  cnpj: string
  broker: string
  type: 'fundo' | 'etf' | 'cripto' | 'ouro' | 'dolar' | 'previdencia'
}

export interface PortfolioAllocation {
  fundId: string
  fundName: string
  category: FundCategory
  percentage: number
  amount: number
  isSelected: boolean
}

export interface Portfolio {
  id: string
  name: string
  initialAmount: number
  createdAt: string
  updatedAt: string
  allocations: PortfolioAllocation[]
}

export interface PerformanceData {
  date: string
  value: number
  cdi?: number
  ibov?: number
}

export interface RiskMetrics {
  volatility12m: number
  volatility: number
  sharpeIndex: number
  positiveDays: number
  negativeDays: number
  avgReturn: number
  maxReturn: number
  maxReturnDate: string
  minReturn: number
  minReturnDate: string
}

export interface LiquidityData {
  days: number
  amount: number
  fundName: string
}
