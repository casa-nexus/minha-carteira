import { useStore } from '@/store/store'
import { PortfolioBuilder } from './PortfolioBuilder'
import { PortfolioView } from './PortfolioView'
import { AssetSelection } from './AssetSelection'
import { AssetComparison } from './AssetComparison'

export function MainDashboard() {
  const { currentView } = useStore()

  const views = {
    builder: PortfolioBuilder,
    view: PortfolioView,
    selection: AssetSelection,
    comparison: AssetComparison,
  }

  const View = views[currentView as keyof typeof views] || PortfolioBuilder

  return <View />
}
