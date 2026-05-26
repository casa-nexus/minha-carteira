import { useStore } from '@/store/store'
import { categoryConfig } from '@/data/funds'

export function DonutChart({ size = 160 }: { size?: number }) {
  const { portfolio } = useStore()
  const { allocations } = portfolio

  if (allocations.length === 0) return <EmptyDonut size={size} />

  const radius = size / 2 - 12
  const strokeWidth = 18
  const normalizedRadius = radius - strokeWidth / 2
  const circumference = normalizedRadius * 2 * Math.PI
  const total = allocations.reduce((sum, a) => sum + a.amount, 0)

  let cumulativePercent = 0

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={normalizedRadius}
          fill="transparent"
          stroke="#e7e5e4"
          strokeWidth={strokeWidth}
        />
        {allocations
          .sort((a, b) => b.amount - a.amount)
          .map((alloc) => {
            const percent = total > 0 ? (alloc.amount / total) * 100 : 0
            const strokeDasharray = `${(percent / 100) * circumference} ${circumference}`
            const strokeDashoffset = -(cumulativePercent / 100) * circumference
            cumulativePercent += percent
            const config = categoryConfig[alloc.category as keyof typeof categoryConfig]
            return (
              <circle
                key={alloc.fundId}
                cx={size / 2}
                cy={size / 2}
                r={normalizedRadius}
                fill="transparent"
                stroke={config.color}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="butt"
                className="transition-all duration-300"
              />
            )
          })}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center flex-col">
        <span className="text-xs text-stone-500">Investidos</span>
        <span className="text-sm font-bold text-stone-800">
          {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(total)}
        </span>
      </div>
    </div>
  )
}

function EmptyDonut({ size = 160 }: { size?: number }) {
  const center = size / 2
  const radius = size / 2 - 12
  const strokeWidth = 18
  const normalizedRadius = radius - strokeWidth / 2
  const circumference = normalizedRadius * 2 * Math.PI

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={center}
          cy={center}
          r={normalizedRadius}
          fill="transparent"
          stroke="#e7e5e4"
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm text-stone-400">Nenhum ativo</span>
      </div>
    </div>
  )
}
