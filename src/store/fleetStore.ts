import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { FleetShip } from '../types'

export const STORAGE_KEY = 'sw-starships:fleet:v1'

interface State {
  fleet: FleetShip[]
  /** Ids das duas naves escolhidas para o comparador. */
  compare: [string | null, string | null]
}

interface Actions {
  /** Adiciona ou remove da frota. Retorna true se passou a fazer parte da frota. */
  toggleFleet: (ship: FleetShip) => boolean
  removeFromFleet: (id: string) => void
  clearFleet: () => void
  setCompareSlot: (slot: 0 | 1, id: string | null) => void
  swapCompare: () => void
}

export type FleetStore = State & Actions

export const useFleetStore = create<FleetStore>()(
  persist(
    (set, get) => ({
      fleet: [],
      compare: [null, null],

      toggleFleet: (ship) => {
        const { fleet } = get()
        if (fleet.some((f) => f.id === ship.id)) {
          set({ fleet: fleet.filter((f) => f.id !== ship.id) })
          return false
        }
        set({ fleet: [ship, ...fleet] })
        return true
      },

      removeFromFleet: (id) => set((s) => ({ fleet: s.fleet.filter((f) => f.id !== id) })),

      clearFleet: () => set({ fleet: [] }),

      setCompareSlot: (slot, id) =>
        set((s) => {
          const next: [string | null, string | null] = [s.compare[0], s.compare[1]]
          const other = slot === 0 ? 1 : 0
          // Se a nave já está no outro lado, troca os lados.
          if (id !== null && next[other] === id) next[other] = next[slot]
          next[slot] = id
          return { compare: next }
        }),

      swapCompare: () => set((s) => ({ compare: [s.compare[1], s.compare[0]] })),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
)

export const inFleet = (fleet: FleetShip[], id: string) => fleet.some((f) => f.id === id)
