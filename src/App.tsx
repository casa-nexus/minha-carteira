import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { StoreProvider } from '@/store/store'
import { MainLayout } from '@/components/MainLayout'
import { MainDashboard } from '@/pages/MainDashboard'
import './index.css'

function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="*" element={<MainDashboard />} />
          </Route>
        </Routes>
      </StoreProvider>
    </BrowserRouter>
  )
}

export default App
