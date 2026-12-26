export interface Starship {
  id: string
  name: string
  model: string
  manufacturer: string
  costInCredits: string
  length: string
  maxAtmospheringSpeed: string
  crew: string
  passengers: string
  cargoCapacity: string
  consumables: string
  hyperdriveRating: string
  mglt: string
  starshipClass: string
  films: string[]
}

export interface FleetShip {
  id: string
  name: string
  starshipClass: string
  hyperdriveRating: string
}
