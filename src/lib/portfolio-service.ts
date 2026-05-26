import { supabase } from './supabase'
import { Portfolio, PortfolioAllocation, Fund } from '@/types'
import { funds as localFunds } from '@/data/funds'

// ID fixo da carteira (sem auth ainda)
const PORTFOLIO_ID = 'portfolio-1'

// ===== FUNDS (catálogo) =====
export async function fetchFunds(): Promise<Fund[]> {
  try {
    const { data, error } = await supabase
      .from('funds')
      .select('*')
      .order('category')
      .order('name')

    if (error) {
      console.warn('Supabase funds fetch failed, using local seed:', error.message)
      return localFunds
    }
    return (data || []).map(f => ({
      id: f.id,
      name: f.name,
      category: f.category,
      cnpj: f.cnpj || '',
      broker: f.broker || '',
      type: f.type,
    }))
  } catch (err) {
    console.warn('Supabase unavailable for funds, using local seed:', err)
    return localFunds
  }
}

// ===== PORTFOLIO =====
export async function fetchPortfolio(): Promise<Portfolio | null> {
  try {
    const { data, error } = await supabase
      .from('portfolios')
      .select('*')
      .eq('id', PORTFOLIO_ID)
      .maybeSingle()

    if (error) {
      console.warn('Supabase portfolio fetch failed:', error.message)
      return null
    }
    if (!data) return null

    return {
      id: data.id,
      name: data.name,
      initialAmount: Number(data.initial_amount),
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      allocations: [], // allocations são carregadas separadamente
    }
  } catch (err) {
    console.warn('Supabase unavailable for portfolio, using default:', err)
    return null
  }
}

export async function savePortfolio(portfolio: Omit<Portfolio, 'allocations'>): Promise<boolean> {
  try {
    const payload = {
      name: portfolio.name,
      initial_amount: portfolio.initialAmount,
      currency: 'BRL',
    }

    // Verifica se já existe usando maybeSingle (retorna null ou objeto, não array)
    const { data: existing } = await supabase
      .from('portfolios')
      .select('id')
      .eq('id', PORTFOLIO_ID)
      .maybeSingle()

    if (existing) {
      await supabase
        .from('portfolios')
        .update(payload)
        .eq('id', PORTFOLIO_ID)
    } else {
      await supabase
        .from('portfolios')
        .insert({ id: PORTFOLIO_ID, ...payload })
    }
    return true
  } catch (err) {
    console.error('Supabase save portfolio error:', err)
    return false
  }
}

// ===== ALLOCATIONS =====
export async function fetchAllocations(): Promise<PortfolioAllocation[]> {
  try {
    const { data, error } = await supabase
      .from('allocations')
      .select('*')
      .eq('portfolio_id', PORTFOLIO_ID)

    if (error) {
      console.warn('Supabase allocations fetch failed:', error.message)
      return []
    }
    return (data || []).map(a => ({
      fundId: a.fund_id,
      fundName: a.fund_name,
      category: a.category,
      percentage: Number(a.percentage),
      amount: Number(a.amount),
      isSelected: a.is_selected ?? true,
    }))
  } catch (err) {
    console.warn('Supabase unavailable for allocations, using default:', err)
    return []
  }
}

export async function syncAllocations(allocations: PortfolioAllocation[]): Promise<boolean> {
  try {
    if (allocations.length === 0) {
      // Se não há alocações, limpa tudo
      await supabase
        .from('allocations')
        .delete()
        .eq('portfolio_id', PORTFOLIO_ID)
      return true
    }

    // 1. Primeiro, deleta TODAS as alocações existentes desta carteira
    await supabase
      .from('allocations')
      .delete()
      .eq('portfolio_id', PORTFOLIO_ID)

    // 2. Insere as novas alocações
    const rows = allocations.map(a => ({
      portfolio_id: PORTFOLIO_ID,
      fund_id: a.fundId,
      fund_name: a.fundName,
      category: a.category,
      percentage: Number(a.percentage),
      amount: Number(a.amount),
      is_selected: a.isSelected ?? true,
    }))

    const { error } = await supabase
      .from('allocations')
      .insert(rows)

    if (error) {
      console.error('Supabase insert allocations error:', error)
      return false
    }

    return true
  } catch (err) {
    console.error('Supabase sync allocations error:', err)
    return false
  }
}

// ===== CARREGAR TUDO (portfolio + alocações) =====
export async function loadAll(): Promise<{ portfolio: Portfolio | null; allocations: PortfolioAllocation[] } | null> {
  try {
    const [portfolioData, allocations] = await Promise.all([
      fetchPortfolio(),
      fetchAllocations(),
    ])

    if (!portfolioData) return null

    return {
      portfolio: {
        ...portfolioData,
        allocations,
      },
      allocations,
    }
  } catch (err) {
    console.error('Erro ao carregar tudo:', err)
    return null
  }
}

// Debounced sync helper
let syncTimeout: ReturnType<typeof setTimeout> | null = null
export function debouncedSync(allocations: PortfolioAllocation[]) {
  if (syncTimeout) clearTimeout(syncTimeout)
  syncTimeout = setTimeout(() => syncAllocations(allocations), 500)
}
