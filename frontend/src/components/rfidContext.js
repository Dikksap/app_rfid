import { createContext, useContext } from 'react'

export const RfidContext = createContext(null)

export function useRfid() {
  const context = useContext(RfidContext)

  if (!context) {
    throw new Error('useRfid harus dipakai di dalam RfidProvider')
  }

  return context
}
