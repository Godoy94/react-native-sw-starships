import type { Starship } from '../types'
import { ApiError, getJson } from './http'

export const SWAPI = 'https://swapi.info/api'
const SERVICE = 'SWAPI'

type Raw = Record<string, unknown>

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

export function idFromUrl(url: string): string {
  const match = url.match(/\/starships\/(\d+)\/?$/)
  return match ? match[1] : ''
}

export function mapStarship(raw: Raw | null | undefined): Starship {
  const r = raw ?? {}
  return {
    id: idFromUrl(text(r.url)),
    name: text(r.name) || 'Nave sem nome',
    model: text(r.model),
    manufacturer: text(r.manufacturer),
    costInCredits: text(r.cost_in_credits),
    length: text(r.length),
    maxAtmospheringSpeed: text(r.max_atmosphering_speed),
    crew: text(r.crew),
    passengers: text(r.passengers),
    cargoCapacity: text(r.cargo_capacity),
    consumables: text(r.consumables),
    hyperdriveRating: text(r.hyperdrive_rating),
    mglt: text(r.MGLT),
    starshipClass: text(r.starship_class),
    films: Array.isArray(r.films) ? r.films.filter((f): f is string => typeof f === 'string') : [],
  }
}

export async function fetchStarships(): Promise<Starship[]> {
  const data = await getJson<unknown>(`${SWAPI}/starships`, SERVICE)
  if (!Array.isArray(data)) throw new ApiError('Resposta inválida da SWAPI.')
  return (data as Raw[]).map(mapStarship).filter((s) => s.id !== '')
}

export async function fetchStarship(id: string): Promise<Starship> {
  if (!/^\d+$/.test(id)) throw new ApiError('Nave não encontrada.')
  const data = await getJson<Raw>(`${SWAPI}/starships/${id}`, SERVICE, 'Nave não encontrada.')
  if (!data || typeof data !== 'object' || typeof data.name !== 'string') throw new ApiError('Resposta inválida da SWAPI.')
  return mapStarship(data)
}
