import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PanelShell } from './components/ops/PanelShell'
import { CashAuditPage } from './pages/CashAuditPage'
import { HistoryPage } from './pages/HistoryPage'
import { LandingPage } from './pages/LandingPage'
import { PanelPage } from './pages/PanelPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/panel" element={<PanelShell />}>
          <Route index element={<PanelPage />} />
          <Route path="arqueo" element={<CashAuditPage />} />
          <Route path="historial" element={<HistoryPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
