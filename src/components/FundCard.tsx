import { useStore } from '@/store/store'
import { categoryConfig } from '@/data/funds'
import { Plus } from 'lucide-react'

export function FundCard({ fund }: { fund: { id: string; name: string; category: string; cnpj: string; broker: string } }) {
  const { searchTerm } = useStore()
  const config = categoryConfig[fund.category as keyof typeof categoryConfig]
  if (!config) return null

  const highlight = (text: string) => {
    if (!searchTerm) return text
    const regex = new RegExp(`(${searchTerm})`, 'gi')
    return text.replace(regex, '<mark class="bg-yellow-200 rounded px-0.5">$1</mark>')
  }

  return (
    <div className="border rounded-lg p-3 bg-white hover:shadow-md transition-all cursor-pointer border-stone-200">
      <div className="flex items-start justify-between mb-2">
        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: config.color }} />
        <button className="text-stone-300 hover:text-stone-500">
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <p
        className="text-xs font-medium text-stone-700 leading-relaxed mb-1"
        dangerouslySetInnerHTML={{ __html: highlight(fund.name) }}
      />
      <p className="text-xs text-stone-400 mb-2">{fund.broker}</p>
      {fund.cnpj && (
        <p className="text-[10px] text-stone-300">CNPJ: {fund.cnpj}</p>
      )}
    </div>
  )
}
