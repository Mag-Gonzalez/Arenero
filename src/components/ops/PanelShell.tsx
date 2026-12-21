import { Outlet } from 'react-router-dom'
import { RegistryProvider } from '../../features/registry/RegistryProvider'

export function PanelShell() {
  return (
    <RegistryProvider>
      <Outlet />
    </RegistryProvider>
  )
}
