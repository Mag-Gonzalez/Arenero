import { useContext } from 'react'
import { RegistryContext } from './registryStore'

export function useRegistry() {
  const context = useContext(RegistryContext)
  if (!context) throw new Error('useRegistry debe usarse dentro de RegistryProvider')
  return context
}
