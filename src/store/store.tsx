import { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect } from 'react'
import { Fund, Portfolio, PortfolioAllocation } from '@/types'
import { funds as localFunds, categoryOrder } from '@/data/funds'
import { fetchFunds, savePortfolio, debouncedSync, syncAllocations, loadAll } from '@/lib/portfolio-service'

interface StoreContextType {
  portfolio: Portfolio
  setPortfolio: (p: Portfolio) => void
  allocations: PortfolioAllocation[]
  setAllocations: (a: PortfolioAllocation[]) => void
  addFund: (fund: Fund, amount: number) => void
  removeFund: (fundId: string) => void
  updateAllocation: (fundId: string, amount: number) => void
  updatePercentage: (fundId: string, percentage: number) => void
  totalInvested: number
  remaining: number
  selectedFunds: Fund[]
  setSelectedFunds: (f: Fund[]) => void
  availableFunds: Fund[]
  setAvailableFunds: (f: Fund[]) => void
  loading: boolean
  saveStatus: 'idle' | 'saving' | 'saved' | 'error'
  saveMessage: string
  dbStatus: 'unknown' | 'connected' | 'disconnected'
  saveData: () => Promise<void>
  filteredFunds: Fund[]
  searchTerm: string
  setSearchTerm: (s: string) => void
  selectedCategories: string[]
  setSelectedCategories: (c: string[]) => void
  currentView: string
  setCurrentView: (v: string) => void
  portfolioName: string
  setPortfolioName: (n: string) => void
}

const StoreContext = createContext<StoreContextType | null>(null)

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

const initialPortfolio: Portfolio = {
  id: 'portfolio-1',
  name: 'Minha Carteira 1',
  initialAmount: 30000,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  allocations: [],
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [portfolio, setPortfolio] = useState<Portfolio>(initialPortfolio)
  const [selectedFunds, setSelectedFunds] = useState<Fund[]>([])
  const [availableFunds, setAvailableFunds] = useState<Fund[]>(localFunds)
  const [loading, setLoading] = useState(true)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [saveMessage, setSaveMessage] = useState('')
  const [dbStatus, setDbStatus] = useState<'unknown' | 'connected' | 'disconnected'>('unknown')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [currentView, setCurrentView] = useState('builder')
  const [portfolioName, setPortfolioName] = useState('Minha Carteira 1')

  const totalInvested = portfolio.allocations.reduce((sum, a) => sum + a.amount, 0)
  const remaining = portfolio.initialAmount - totalInvested

  // Carregar dados do Supabase ao montar
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const [funds, loaded] = await Promise.all([fetchFunds(), loadAll()])
        if (cancelled) return
        setAvailableFunds(funds)
        setDbStatus('connected')
        if (loaded?.portfolio) {
          setPortfolio(loaded.portfolio)
          setPortfolioName(loaded.portfolio.name)
        }
      } catch (err) {
        console.error('Erro ao carregar dados:', err)
        setDbStatus('disconnected')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [])

  // Salvar portfolio + alocações quando mudarem
  useEffect(() => {
    const save = async () => {
      await savePortfolio({ id: portfolio.id, name: portfolio.name, initialAmount: portfolio.initialAmount, createdAt: portfolio.createdAt, updatedAt: portfolio.updatedAt })
      debouncedSync(portfolio.allocations)
    }
    const timeout = setTimeout(save, 1000)
    return () => clearTimeout(timeout)
  }, [portfolio])

  // Função manual de salvamento
  const saveData = useCallback(async () => {
    setSaveStatus('saving')
    try {
      await savePortfolio({ id: portfolio.id, name: portfolio.name, initialAmount: portfolio.initialAmount, createdAt: portfolio.createdAt, updatedAt: portfolio.updatedAt })
      const success = await syncAllocations(portfolio.allocations)
      if (success) {
        setSaveStatus('saved')
        setSaveMessage(`Salvo: ${portfolio.allocations.length} alocação(ões)`)
      } else {
        setSaveStatus('error')
        setSaveMessage('Erro ao salvar alocações')
      }
    } catch (err) {
      console.error('Erro ao salvar:', err)
      setSaveStatus('error')
      setSaveMessage('Erro ao salvar. Verifique o console.')
    }
    setTimeout(() => setSaveStatus('idle'), 3000)
  }, [portfolio])

  const addFund = useCallback((fund: Fund, amount: number) => {
    setPortfolio(prev => {
      const existing = prev.allocations.find(a => a.fundId === fund.id)
      if (existing) {
        return {
          ...prev,
          allocations: prev.allocations.map(a =>
            a.fundId === fund.id ? { ...a, amount: a.amount + amount, percentage: ((a.amount + amount) / prev.initialAmount) * 100 } : a
          ),
          updatedAt: new Date().toISOString(),
        }
      }
      return {
        ...prev,
        allocations: [...prev.allocations, {
          fundId: fund.id,
          fundName: fund.name,
          category: fund.category,
          percentage: 0,
          amount,
          isSelected: true,
        }],
        updatedAt: new Date().toISOString(),
      }
    })
  }, [])

  const removeFund = useCallback((fundId: string) => {
    setPortfolio(prev => ({
      ...prev,
      allocations: prev.allocations.filter(a => a.fundId !== fundId),
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const updateAllocation = useCallback((fundId: string, amount: number) => {
    setPortfolio(prev => ({
      ...prev,
      allocations: prev.allocations.map(a =>
        a.fundId === fundId ? { ...a, amount, percentage: (amount / prev.initialAmount) * 100 } : a
      ),
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const updatePercentage = useCallback((fundId: string, percentage: number) => {
    setPortfolio(prev => ({
      ...prev,
      allocations: prev.allocations.map(a =>
        a.fundId === fundId ? { ...a, percentage, amount: (percentage / 100) * prev.initialAmount } : a
      ),
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const filteredFunds = useMemo(() => {
    return availableFunds.filter(fund => {
      const matchesSearch = searchTerm === '' ||
        fund.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        fund.cnpj.includes(searchTerm) ||
        fund.broker.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = selectedCategories.length === 0 ||
        selectedCategories.includes(fund.category)
      const alreadyAdded = portfolio.allocations.some(a => a.fundId === fund.id)
      return matchesSearch && matchesCategory && !alreadyAdded
    })
  }, [searchTerm, selectedCategories, portfolio.allocations, availableFunds])

  const store: StoreContextType = {
    portfolio,
    setPortfolio,
    allocations: portfolio.allocations,
    setAllocations: (a) => setPortfolio(prev => ({ ...prev, allocations: a, updatedAt: new Date().toISOString() })),
    addFund,
    removeFund,
    updateAllocation,
    updatePercentage,
    totalInvested,
    remaining,
    selectedFunds,
    setSelectedFunds,
    availableFunds,
    setAvailableFunds,
    loading,
    saveStatus,
    saveMessage,
    dbStatus,
    saveData,
    filteredFunds,
    searchTerm,
    setSearchTerm,
    selectedCategories,
    setSelectedCategories,
    currentView,
    setCurrentView,
    portfolioName,
    setPortfolioName,
  }

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export { categoryOrder }
