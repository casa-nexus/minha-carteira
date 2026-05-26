export function CategoryTabs() {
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
