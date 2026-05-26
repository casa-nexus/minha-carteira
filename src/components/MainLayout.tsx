import { Sidebar } from './Sidebar'
import { Outlet } from 'react-router-dom'

export function MainLayout() {
  return (
    <div className="flex h-screen bg-stone-100 overflow-hidden">
      <Sidebar />
      <div className="flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  )
}
