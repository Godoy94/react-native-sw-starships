import type { FleetShip, Starship } from '../types'

export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const UNKNOWN = new Set(['', 'unknown', 'n/a', 'none'])

export const isUnknown = (value: string) => UNKNOWN.has(value.trim().toLowerCase())

/**
 * Converte valores numéricos da SWAPI em número. Usa o menor valor de faixas ("30-165"),
 * remove vírgulas de milhar e devolve null para "unknown"/"n/a".
 */
export function parseNumber(value: string): number | null {
  if (isUnknown(value)) return null
  const cleaned = value.replace(/,/g, '').trim()
  const match = cleaned.match(/^\d+(?:\.\d+)?/)
  if (!match) return null
  const n = Number(match[0])
  return Number.isFinite(n) ? n : null
}

const formatNumber = (n: number, digits = 0) => n.toLocaleString('pt-BR', { maximumFractionDigits: digits })

/** Formata um valor textual da SWAPI em pt-BR, com sufixo opcional. */
export function formatValue(value: string, suffix = ''): string {
  if (isUnknown(value)) return 'Desconhecido'
  const cleaned = value.replace(/,/g, '')
  const range = cleaned.match(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/)
  if (range) return `${formatNumber(Number(range[1]), 1)} a ${formatNumber(Number(range[2]), 1)}${suffix}`
  const n = parseNumber(value)
  if (n === null) return value
  return `${formatNumber(n, 2)}${suffix}`
}

export function formatCredits(value: string): string {
  const n = parseNumber(value)
  if (n === null) return 'Desconhecido'
  if (n >= 1_000_000_000_000) return `${formatNumber(n / 1_000_000_000_000, 2)} tri créditos`
  if (n >= 1_000_000_000) return `${formatNumber(n / 1_000_000_000, 2)} bi créditos`
  if (n >= 1_000_000) return `${formatNumber(n / 1_000_000, 2)} mi créditos`
  if (n >= 1_000) return `${formatNumber(n / 1_000, 1)} mil créditos`
  return `${formatNumber(n)} créditos`
}

const CLASS_LABELS: Record<string, string> = {
  corvette: 'Corveta',
  'star destroyer': 'Destróier estelar',
  'landing craft': 'Nave de pouso',
  'deep space mobile battlestation': 'Estação de batalha móvel',
  'light freighter': 'Cargueiro leve',
  'assault starfighter': 'Caça de assalto',
  starfighter: 'Caça estelar',
  'star dreadnought': 'Couraçado estelar',
  'medium transport': 'Transporte médio',
  'patrol craft': 'Nave de patrulha',
  'armed government transport': 'Transporte governamental armado',
  'escort ship': 'Nave de escolta',
  'star cruiser': 'Cruzador estelar',
  'space cruiser': 'Cruzador espacial',
  'droid control ship': 'Nave de controle de droides',
  yacht: 'Iate',
  'space transport': 'Transporte espacial',
  'diplomatic barge': 'Barcaça diplomática',
  freighter: 'Cargueiro',
  'assault ship': 'Nave de assalto',
  'capital ship': 'Nave capital',
  transport: 'Transporte',
  cruiser: 'Cruzador',
}

export function classLabel(starshipClass: string): string {
  const key = starshipClass.trim().toLowerCase()
  if (!key) return 'Classe desconhecida'
  return CLASS_LABELS[key] ?? starshipClass.charAt(0).toUpperCase() + starshipClass.slice(1)
}

export function shipEmoji(starshipClass: string): string {
  const key = starshipClass.toLowerCase()
  if (key.includes('starfighter')) return '🛸'
  if (key.includes('freighter') || key.includes('transport')) return '🚚'
  if (key.includes('destroyer') || key.includes('dreadnought') || key.includes('battlestation')) return '🛰️'
  if (key.includes('yacht') || key.includes('barge')) return '🛥️'
  return '🚀'
}

const CONSUMABLES: [RegExp, string][] = [
  [/^(\d+) years?$/i, '$1 ano(s)'],
  [/^(\d+) months?$/i, '$1 mês(es)'],
  [/^(\d+) weeks?$/i, '$1 semana(s)'],
  [/^(\d+) days?$/i, '$1 dia(s)'],
  [/^(\d+) hours?$/i, '$1 hora(s)'],
]

export function consumablesLabel(value: string): string {
  if (isUnknown(value)) return 'Desconhecido'
  for (const [re, to] of CONSUMABLES) if (re.test(value.trim())) return value.trim().replace(re, to)
  return value
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export type HyperClass = 'fast' | 'standard' | 'slow'

export const HYPER_CLASSES: { key: HyperClass; label: string }[] = [
  { key: 'fast', label: 'Rápidas (< 1.0)' },
  { key: 'standard', label: 'Padrão (1.0 a 2.0)' },
  { key: 'slow', label: 'Lentas (> 2.0)' },
]

/** Quanto menor o hiperdrive, mais rápida a nave. */
export function hyperClass(rating: string): HyperClass | null {
  const n = parseNumber(rating)
  if (n === null) return null
  if (n < 1) return 'fast'
  if (n <= 2) return 'standard'
  return 'slow'
}

export type SortKey = 'name' | 'hyperdrive' | 'cost' | 'length'

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'Nome' },
  { key: 'hyperdrive', label: 'Hiperdrive' },
  { key: 'cost', label: 'Custo' },
  { key: 'length', label: 'Comprimento' },
]

export interface ShipFilters {
  query: string
  starshipClass: string | null
  hyper: HyperClass | null
  sort: SortKey
}

export function hasActiveFilters(f: ShipFilters): boolean {
  return !!f.query.trim() || !!f.starshipClass || !!f.hyper
}

export function matchesQuery(ship: Starship, query: string): boolean {
  const q = normalize(query)
  if (!q) return true
  return [ship.name, ship.model, ship.manufacturer, classLabel(ship.starshipClass)].some((v) => normalize(v).includes(q))
}

/** Ordena por um valor numérico; valores desconhecidos ficam sempre no fim. */
const byNumber = (pick: (s: Starship) => string, direction: 'asc' | 'desc') => (a: Starship, b: Starship) => {
  const na = parseNumber(pick(a))
  const nb = parseNumber(pick(b))
  if (na === null && nb === null) return 0
  if (na === null) return 1
  if (nb === null) return -1
  return direction === 'asc' ? na - nb : nb - na
}

export function sortShips(ships: Starship[], sort: SortKey): Starship[] {
  const list = [...ships]
  if (sort === 'hyperdrive') return list.sort(byNumber((s) => s.hyperdriveRating, 'asc'))
  if (sort === 'cost') return list.sort(byNumber((s) => s.costInCredits, 'desc'))
  if (sort === 'length') return list.sort(byNumber((s) => s.length, 'desc'))
  return list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

export function filterShips(ships: Starship[], f: ShipFilters): Starship[] {
  const filtered = ships.filter(
    (s) => matchesQuery(s, f.query) && (!f.starshipClass || s.starshipClass.toLowerCase() === f.starshipClass.toLowerCase()) && (!f.hyper || hyperClass(s.hyperdriveRating) === f.hyper),
  )
  return sortShips(filtered, f.sort)
}

/** Classes presentes, com o valor original como chave, ordenadas pelo rótulo. */
export function listClasses(ships: Starship[]): string[] {
  const map = new Map<string, string>()
  for (const s of ships) if (s.starshipClass) map.set(s.starshipClass.toLowerCase(), s.starshipClass)
  return [...map.values()].sort((a, b) => classLabel(a).localeCompare(classLabel(b), 'pt-BR'))
}

export const toFleetShip = (s: Starship): FleetShip => ({ id: s.id, name: s.name, starshipClass: s.starshipClass, hyperdriveRating: s.hyperdriveRating })

export type Winner = 'a' | 'b' | 'tie' | null

export interface CompareRow {
  label: string
  a: string
  b: string
  winner: Winner
}

interface Metric {
  label: string
  pick: (s: Starship) => string
  format: (v: string) => string
  /** 'lower' quando o menor valor é melhor (hiperdrive). */
  better: 'higher' | 'lower'
}

const METRICS: Metric[] = [
  { label: 'Hiperdrive (menor é melhor)', pick: (s) => s.hyperdriveRating, format: (v) => formatValue(v), better: 'lower' },
  { label: 'Custo (menor é melhor)', pick: (s) => s.costInCredits, format: formatCredits, better: 'lower' },
  { label: 'Comprimento', pick: (s) => s.length, format: (v) => formatValue(v, ' m'), better: 'higher' },
  { label: 'Velocidade atmosférica', pick: (s) => s.maxAtmospheringSpeed, format: (v) => formatValue(v, ' km/h'), better: 'higher' },
  { label: 'Tripulação', pick: (s) => s.crew, format: (v) => formatValue(v), better: 'higher' },
  { label: 'Passageiros', pick: (s) => s.passengers, format: (v) => formatValue(v), better: 'higher' },
  { label: 'Carga', pick: (s) => s.cargoCapacity, format: (v) => formatValue(v, ' kg'), better: 'higher' },
  { label: 'MGLT', pick: (s) => s.mglt, format: (v) => formatValue(v), better: 'higher' },
]

export function compareValue(a: number | null, b: number | null, better: 'higher' | 'lower'): Winner {
  if (a === null || b === null) return null
  if (a === b) return 'tie'
  const aWins = better === 'higher' ? a > b : a < b
  return aWins ? 'a' : 'b'
}

export function compareShips(a: Starship, b: Starship): CompareRow[] {
  return METRICS.map((m) => ({
    label: m.label,
    a: m.format(m.pick(a)),
    b: m.format(m.pick(b)),
    winner: compareValue(parseNumber(m.pick(a)), parseNumber(m.pick(b)), m.better),
  }))
}

/** Conta quantas métricas cada nave venceu. */
export function tallyWins(rows: CompareRow[]): { a: number; b: number } {
  return rows.reduce((acc, r) => ({ a: acc.a + (r.winner === 'a' ? 1 : 0), b: acc.b + (r.winner === 'b' ? 1 : 0) }), { a: 0, b: 0 })
}
