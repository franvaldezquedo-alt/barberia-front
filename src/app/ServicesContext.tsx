import { createContext, useContext, type ReactNode } from 'react'
import type { Services } from './container'

const ServicesContext = createContext<Services | null>(null)

export function ServicesProvider({ services, children }: { services: Services; children: ReactNode }) {
  return <ServicesContext value={services}>{children}</ServicesContext>
}

export function useServices(): Services {
  const services = useContext(ServicesContext)
  if (!services) throw new Error('Falta <ServicesProvider>')
  return services
}
