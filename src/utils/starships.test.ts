import type { Starship } from '../types'
import {
  classLabel,
  compareShips,
  compareValue,
  consumablesLabel,
  filterShips,
  formatCredits,
  formatValue,
  hasActiveFilters,
  hyperClass,
  isUnknown,
  listClasses,
  matchesQuery,
  parseNumber,
  pluralize,
  shipEmoji,
  sortShips,
  tallyWins,
  toFleetShip,
} from './starships'

const make = (over: Partial<Starship>): Starship => ({
  id: '1',
  name: 'Nave',
  model: '',
  manufacturer: '',
  costInCredits: 'unknown',
  length: 'unknown',
  maxAtmospheringSpeed: 'unknown',
  crew: 'unknown',
  passengers: 'unknown',
  cargoCapacity: 'unknown',
  consumables: 'unknown',
  hyperdriveRating: 'unknown',
  mglt: 'unknown',
  starshipClass: '',
  films: [],
  ...over,
})

const ships = [
  make({ id: '10', name: 'Millennium Falcon', model: 'YT-1300 light freighter', manufacturer: 'Corellian Engineering Corporation', costInCredits: '100000', length: '34.37', crew: '4', passengers: '6', cargoCapacity: '100000', hyperdriveRating: '0.5', mglt: '75', starshipClass: 'Light freighter' }),
  make({ id: '12', name: 'X-wing', model: 'T-65 X-wing', manufacturer: 'Incom Corporation', costInCredits: '149999', length: '12.5', crew: '1', passengers: '0', hyperdriveRating: '1.0', starshipClass: 'Starfighter' }),
  make({ id: '3', name: 'Star Destroyer', manufacturer: 'Kuat Drive Yards', costInCredits: '150000000', length: '1,600', crew: '47,060', hyperdriveRating: '2.0', starshipClass: 'Star Destroyer' }),
  make({ id: '9', name: 'Death Star', costInCredits: '1000000000000', length: '120000', crew: '342,953', hyperdriveRating: '4.0', starshipClass: 'Deep Space Mobile Battlestation' }),
  make({ id: '17', name: 'Rebel transport', costInCredits: 'unknown', length: '90', crew: '6', hyperdriveRating: 'unknown', starshipClass: 'Medium transport' }),
  make({ id: '2', name: 'CR90 corvette', costInCredits: '3500000', length: '150', crew: '30-165', hyperdriveRating: '2.0', starshipClass: 'corvette' }),
]

const base = { query: '', starshipClass: null, hyper: null, sort: 'name' as const }
const plain = (s: string) => s.replace(/\u00a0/g, ' ')

describe('números e formatação', () => {
  it('identifica valores desconhecidos', () => {
    expect(isUnknown('unknown')).toBe(true)
    expect(isUnknown('n/a')).toBe(true)
    expect(isUnknown('')).toBe(true)
    expect(isUnknown('2.0')).toBe(false)
  })

  it('converte números, faixas e milhares', () => {
    expect(parseNumber('1,600')).toBe(1600)
    expect(parseNumber('30-165')).toBe(30)
    expect(parseNumber('0.5')).toBe(0.5)
    expect(parseNumber('unknown')).toBeNull()
    expect(parseNumber('abc')).toBeNull()
  })

  it('formata valores em pt-BR', () => {
    expect(plain(formatValue('1,600', ' m'))).toBe('1.600 m')
    expect(formatValue('30-165')).toBe('30 a 165')
    expect(formatValue('n/a')).toBe('Desconhecido')
    expect(formatValue('0.5')).toBe('0,5')
  })

  it('formata créditos', () => {
    expect(formatCredits('100000')).toBe('100 mil créditos')
    expect(formatCredits('3500000')).toBe('3,5 mi créditos')
    expect(formatCredits('1143350000')).toBe('1,14 bi créditos')
    expect(formatCredits('1000000000000')).toBe('1 tri créditos')
    expect(formatCredits('unknown')).toBe('Desconhecido')
  })

  it('traduz classes, consumíveis e escolhe emoji', () => {
    expect(classLabel('Starfighter')).toBe('Caça estelar')
    expect(classLabel('corvette')).toBe('Corveta')
    expect(classLabel('')).toBe('Classe desconhecida')
    expect(classLabel('battle cruiser')).toBe('Battle cruiser')
    expect(consumablesLabel('2 years')).toBe('2 ano(s)')
    expect(consumablesLabel('1 month')).toBe('1 mês(es)')
    expect(consumablesLabel('n/a')).toBe('Desconhecido')
    expect(shipEmoji('Starfighter')).toBe('🛸')
    expect(shipEmoji('yacht')).toBe('🛥️')
    expect(shipEmoji('corvette')).toBe('🚀')
    expect(pluralize(1, 'nave', 'naves')).toBe('1 nave')
  })
})

describe('filtros e ordenação', () => {
  it('classifica o hiperdrive', () => {
    expect(hyperClass('0.5')).toBe('fast')
    expect(hyperClass('1.0')).toBe('standard')
    expect(hyperClass('2.0')).toBe('standard')
    expect(hyperClass('4.0')).toBe('slow')
    expect(hyperClass('unknown')).toBeNull()
  })

  it('busca por nome, modelo, fabricante ou classe traduzida', () => {
    expect(matchesQuery(ships[0], 'falcon')).toBe(true)
    expect(matchesQuery(ships[1], 't-65')).toBe(true)
    expect(matchesQuery(ships[2], 'kuat')).toBe(true)
    expect(matchesQuery(ships[1], 'caca')).toBe(true)
    expect(matchesQuery(ships[0], 'x-wing')).toBe(false)
  })

  it('filtra por classe e hiperdrive', () => {
    expect(filterShips(ships, base)).toHaveLength(6)
    expect(filterShips(ships, { ...base, starshipClass: 'starfighter' }).map((s) => s.name)).toEqual(['X-wing'])
    expect(filterShips(ships, { ...base, hyper: 'fast' }).map((s) => s.name)).toEqual(['Millennium Falcon'])
    expect(filterShips(ships, { ...base, hyper: 'slow' }).map((s) => s.name)).toEqual(['Death Star'])
  })

  it('ordena por nome, hiperdrive, custo e comprimento, com desconhecidos no fim', () => {
    expect(sortShips(ships, 'name').map((s) => s.name)[0]).toBe('CR90 corvette')
    expect(sortShips(ships, 'hyperdrive').map((s) => s.name)).toEqual(['Millennium Falcon', 'X-wing', 'Star Destroyer', 'CR90 corvette', 'Death Star', 'Rebel transport'])
    expect(sortShips(ships, 'cost')[0].name).toBe('Death Star')
    expect(sortShips(ships, 'cost').at(-1)?.name).toBe('Rebel transport')
    expect(sortShips(ships, 'length').map((s) => s.name).slice(0, 2)).toEqual(['Death Star', 'Star Destroyer'])
  })

  it('detecta filtros ativos e lista classes', () => {
    expect(hasActiveFilters(base)).toBe(false)
    expect(hasActiveFilters({ ...base, hyper: 'fast' })).toBe(true)
    expect(listClasses(ships)).toEqual(['Starfighter', 'Light freighter', 'corvette', 'Star Destroyer', 'Deep Space Mobile Battlestation', 'Medium transport'])
  })
})

describe('comparador', () => {
  it('decide o vencedor considerando menor ou maior melhor', () => {
    expect(compareValue(1, 2, 'lower')).toBe('a')
    expect(compareValue(1, 2, 'higher')).toBe('b')
    expect(compareValue(2, 2, 'higher')).toBe('tie')
    expect(compareValue(null, 2, 'higher')).toBeNull()
  })

  it('compara duas naves e conta vitórias', () => {
    const rows = compareShips(ships[0], ships[1])
    expect(rows).toHaveLength(8)
    expect(rows[0]).toEqual({ label: 'Hiperdrive (menor é melhor)', a: '0,5', b: '1', winner: 'a' })
    expect(rows.find((r) => r.label === 'Custo (menor é melhor)')?.winner).toBe('a')
    expect(rows.find((r) => r.label === 'MGLT')?.winner).toBeNull()
    const wins = tallyWins(rows)
    expect(wins.a + wins.b).toBeLessThanOrEqual(8)
    expect(wins.a).toBeGreaterThan(0)
  })

  it('cria o resumo da frota', () => {
    expect(toFleetShip(ships[1])).toEqual({ id: '12', name: 'X-wing', starshipClass: 'Starfighter', hyperdriveRating: '1.0' })
  })
})
