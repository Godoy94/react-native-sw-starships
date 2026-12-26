import AsyncStorage from '@react-native-async-storage/async-storage'
import type { FleetShip } from '../types'
import { STORAGE_KEY, inFleet, useFleetStore } from './fleetStore'

const falcon: FleetShip = { id: '10', name: 'Millennium Falcon', starshipClass: 'Light freighter', hyperdriveRating: '0.5' }
const xwing: FleetShip = { id: '12', name: 'X-wing', starshipClass: 'Starfighter', hyperdriveRating: '1.0' }

beforeEach(async () => {
  useFleetStore.setState({ fleet: [], compare: [null, null] })
  await AsyncStorage.clear()
})

describe('frota', () => {
  it('adiciona e remove da frota', () => {
    expect(useFleetStore.getState().toggleFleet(falcon)).toBe(true)
    expect(inFleet(useFleetStore.getState().fleet, '10')).toBe(true)
    expect(useFleetStore.getState().toggleFleet(falcon)).toBe(false)
    expect(useFleetStore.getState().fleet).toEqual([])
  })

  it('coloca a mais recente primeiro, remove por id e limpa', () => {
    useFleetStore.getState().toggleFleet(falcon)
    useFleetStore.getState().toggleFleet(xwing)
    expect(useFleetStore.getState().fleet[0]).toEqual(xwing)
    useFleetStore.getState().removeFromFleet('12')
    expect(useFleetStore.getState().fleet).toEqual([falcon])
    useFleetStore.getState().clearFleet()
    expect(useFleetStore.getState().fleet).toEqual([])
  })

  it('persiste no AsyncStorage', async () => {
    useFleetStore.getState().toggleFleet(falcon)
    await new Promise((r) => setTimeout(r, 0))
    expect(await AsyncStorage.getItem(STORAGE_KEY)).toContain('Millennium Falcon')
  })
})

describe('comparador', () => {
  it('define os lados e troca quando a nave já está do outro lado', () => {
    useFleetStore.getState().setCompareSlot(0, '10')
    useFleetStore.getState().setCompareSlot(1, '12')
    expect(useFleetStore.getState().compare).toEqual(['10', '12'])
    useFleetStore.getState().setCompareSlot(0, '12')
    expect(useFleetStore.getState().compare).toEqual(['12', '10'])
  })

  it('inverte e limpa os lados', () => {
    useFleetStore.getState().setCompareSlot(0, '10')
    useFleetStore.getState().swapCompare()
    expect(useFleetStore.getState().compare).toEqual([null, '10'])
    useFleetStore.getState().setCompareSlot(1, null)
    expect(useFleetStore.getState().compare).toEqual([null, null])
  })
})
