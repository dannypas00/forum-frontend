import type { ApiConnector } from './ApiConnector'
import { LogConnector } from './connectors/LogConnector'
import { SpringConnector } from './connectors/spring/SpringConnector'

export type * from './types'
export * from './errors'
export type * from './ApiConnector'
export { LogConnector } from './connectors/LogConnector'
export { SpringConnector } from './connectors/spring/SpringConnector'

const strategies = {
  Spring: () => new SpringConnector(),
} satisfies Record<string, () => ApiConnector>

export type BackendType = keyof typeof strategies
export const backendTypes = Object.keys(strategies) as BackendType[]

function isBackendType(type: string): type is BackendType {
  return Object.hasOwn(strategies, type)
}

/**
 * Picks the connector for a backend type. An empty/unset type yields the
 * {@link LogConnector}, which only logs requests.
 */
export function createConnector(type: string | undefined): ApiConnector {
  const trimmed = type?.trim() ?? ''
  if (trimmed === '') return new LogConnector()
  if (isBackendType(trimmed)) return strategies[trimmed]()
  throw new Error(
    `Unknown VITE_BACKEND_TYPE "${trimmed}". Supported: ${backendTypes.join(', ')} (or leave unset to log requests).`,
  )
}

export const api: ApiConnector = createConnector(import.meta.env.VITE_BACKEND_TYPE)
