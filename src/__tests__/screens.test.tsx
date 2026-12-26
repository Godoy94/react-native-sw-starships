import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { renderRouter } from 'expo-router/testing-library'
import CompareScreen from '../app/compare'
import FleetScreen from '../app/fleet'
import HangarScreen from '../app/index'
import StarshipDetailScreen from '../app/starship/[id]'
import { useFleetStore } from '../store/fleetStore'

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

const routes = {
  index: HangarScreen,
  compare: CompareScreen,
  fleet: FleetScreen,
  'starship/[id]': StarshipDetailScreen,
}

const raw = (id: string, over: Record<string, unknown>) => ({
  name: '',
  model: '',
  manufacturer: '',
  cost_in_credits: 'unknown',
  length: 'unknown',
  max_atmosphering_speed: 'unknown',
  crew: 'unknown',
  passengers: 'unknown',
  cargo_capacity: 'unknown',
  consumables: 'unknown',
  hyperdrive_rating: 'unknown',
  MGLT: 'unknown',
  starship_class: '',
  films: [],
  url: `https://swapi.info/api/starships/${id}`,
  ...over,
})

const ships = [
  raw('10', { name: 'Millennium Falcon', model: 'YT-1300 light freighter', manufacturer: 'Corellian Engineering Corporation', cost_in_credits: '100000', length: '34.37', crew: '4', passengers: '6', cargo_capacity: '100000', consumables: '2 months', hyperdrive_rating: '0.5', MGLT: '75', starship_class: 'Light freighter', films: ['a', 'b', 'c', 'd'] }),
  raw('12', { name: 'X-wing', model: 'T-65 X-wing', manufacturer: 'Incom Corporation', cost_in_credits: '149999', length: '12.5', crew: '1', hyperdrive_rating: '1.0', starship_class: 'Starfighter' }),
  raw('11', { name: 'Y-wing', model: 'BTL Y-wing', manufacturer: 'Koensayr Manufacturing', cost_in_credits: '134999', length: '14', crew: '2', hyperdrive_rating: '1.0', starship_class: 'assault starfighter' }),
  raw('9', { name: 'Death Star', model: 'DS-1 Orbital Battle Station', cost_in_credits: '1000000000000', length: '120000', crew: '342,953', hyperdrive_rating: '4.0', starship_class: 'Deep Space Mobile Battlestation' }),
  raw('17', { name: 'Rebel transport', cost_in_credits: 'unknown', length: '90', crew: '6', hyperdrive_rating: 'unknown', starship_class: 'Medium transport' }),
]

type Handler = (url: string) => { body: unknown; ok?: boolean; status?: number } | undefined

const routeFetch = (handler?: Handler) => {
  const fn = jest.fn(async (url: string) => {
    const custom = handler?.(url)
    if (custom) return { ok: custom.ok ?? true, status: custom.status ?? 200, json: async () => custom.body }
    if (url.endsWith('/starships')) return { ok: true, status: 200, json: async () => ships }
    const match = url.match(/\/starships\/(\d+)$/)
    if (match) {
      const found = ships.find((s) => s.url.endsWith(`/${match[1]}`))
      return found ? { ok: true, status: 200, json: async () => found } : { ok: false, status: 404, json: async () => ({}) }
    }
    return { ok: false, status: 404, json: async () => ({}) }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

beforeEach(() => {
  useFleetStore.setState({ fleet: [], compare: [null, null] })
  routeFetch()
})

describe('hangar', () => {
  it('lista as naves em ordem alfabética com classe traduzida', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Death Star')).toBeTruthy()
    expect(screen.getByText('5 naves encontradas')).toBeTruthy()
    expect(screen.getAllByText('Cargueiro leve').length).toBeGreaterThan(0)
    const names = screen.getAllByText(/^(Death Star|Millennium Falcon|Rebel transport|X-wing|Y-wing)$/).map((n) => n.props.children)
    expect(names).toEqual(['Death Star', 'Millennium Falcon', 'Rebel transport', 'X-wing', 'Y-wing'])
  })

  it('busca por fabricante', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Death Star')
    await fireEvent.changeText(screen.getByLabelText('Buscar nave, modelo ou fabricante…'), 'incom')
    await waitFor(() => expect(screen.queryByText('Death Star')).toBeNull())
    expect(screen.getByText('X-wing')).toBeTruthy()
    expect(screen.getByText('1 nave encontrada')).toBeTruthy()
  })

  it('filtra por hiperdrive e classe e ordena por custo', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Death Star')
    await fireEvent.press(screen.getByLabelText('Rápidas (< 1.0)'))
    await waitFor(() => expect(screen.queryByText('X-wing')).toBeNull())
    expect(screen.getByText('Millennium Falcon')).toBeTruthy()

    await fireEvent.press(screen.getByLabelText('Rápidas (< 1.0)'))
    await fireEvent.press(screen.getByLabelText('Caça estelar'))
    await waitFor(() => expect(screen.queryByText('Y-wing')).toBeNull())
    expect(screen.getByText('X-wing')).toBeTruthy()

    await fireEvent.press(screen.getByLabelText('Caça estelar'))
    await fireEvent.press(screen.getByLabelText('Custo'))
    await waitFor(() => {
      const names = screen.getAllByText(/^(Death Star|Millennium Falcon|Rebel transport|X-wing|Y-wing)$/).map((n) => n.props.children)
      expect(names[0]).toBe('Death Star')
      expect(names.at(-1)).toBe('Rebel transport')
    })
  })

  it('mostra estado vazio e limpa os filtros', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Death Star')
    await fireEvent.changeText(screen.getByLabelText('Buscar nave, modelo ou fabricante…'), 'zzzz')
    expect(await screen.findByText('Nenhuma nave encontrada')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar filtros'))
    expect(await screen.findByText('X-wing')).toBeTruthy()
  })

  it('mostra erro e permite tentar novamente', async () => {
    let fail = true
    routeFetch((url) => (url.endsWith('/starships') && fail ? { body: {}, ok: false, status: 500 } : undefined))
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('Algo deu errado')).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByText('Tentar novamente'))
    expect(await screen.findByText('X-wing')).toBeTruthy()
  })

  it('adiciona uma nave à frota', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Death Star')
    await fireEvent.press(screen.getByLabelText('Adicionar X-wing à frota'))
    expect(useFleetStore.getState().fleet.map((f) => f.name)).toEqual(['X-wing'])
    expect(await screen.findByText('⭐ Frota (1)')).toBeTruthy()
  })

  it('envia uma nave ao comparador', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Death Star')
    await fireEvent.press(screen.getByLabelText('Comparar Millennium Falcon'))
    expect(await screen.findByText('Comparador lado a lado')).toBeTruthy()
    expect(useFleetStore.getState().compare).toEqual(['10', null])
    expect(screen.getByText('Escolha duas naves')).toBeTruthy()
  })

  it('abre a ficha técnica ao tocar na nave', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('Death Star')
    await fireEvent.press(screen.getByLabelText('Ver ficha de Millennium Falcon'))
    expect(await screen.findByText('Ficha técnica')).toBeTruthy()
  })
})

describe('ficha técnica', () => {
  it('mostra os dados técnicos formatados', async () => {
    await renderRouter(routes, { initialUrl: '/starship/10' })
    expect(await screen.findByText('Millennium Falcon')).toBeTruthy()
    expect(screen.getByText('YT-1300 light freighter')).toBeTruthy()
    expect(screen.getByText('2 mês(es)')).toBeTruthy()
    expect(screen.getByText('4 filmes')).toBeTruthy()
    expect(screen.getAllByText(/100\.000 créditos/).length).toBeGreaterThan(0)
  })

  it('adiciona à frota e mostra naves da mesma classe', async () => {
    await renderRouter(routes, { initialUrl: '/starship/12' })
    await screen.findByText('X-wing')
    await fireEvent.press(screen.getByLabelText('Adicionar X-wing à frota'))
    expect(await screen.findByText('⭐ Na frota')).toBeTruthy()
  })

  it('mostra erro para nave inexistente', async () => {
    await renderRouter(routes, { initialUrl: '/starship/999' })
    expect(await screen.findByText('Nave não encontrada.')).toBeTruthy()
    expect(screen.getByText('Voltar ao hangar')).toBeTruthy()
  })
})

describe('comparador', () => {
  it('pede duas naves quando nada foi escolhido', async () => {
    await renderRouter(routes, { initialUrl: '/compare' })
    expect(await screen.findByText('Escolha duas naves')).toBeTruthy()
  })

  it('compara duas naves escolhidas nos seletores', async () => {
    await renderRouter(routes, { initialUrl: '/compare' })
    await screen.findByText('Escolha duas naves')
    await fireEvent.press(screen.getByLabelText('Escolher nave A'))
    await fireEvent.press(await screen.findByLabelText('Usar Millennium Falcon como nave A'))
    await fireEvent.press(screen.getByLabelText('Escolher nave B'))
    await fireEvent.press(await screen.findByLabelText('Usar X-wing como nave B'))
    expect(await screen.findByText(/vence|Empate/)).toBeTruthy()
    expect(screen.getByText('Hiperdrive (menor é melhor)')).toBeTruthy()
    expect(useFleetStore.getState().compare).toEqual(['10', '12'])

    await fireEvent.press(screen.getByText('⇄ Inverter lados'))
    await waitFor(() => expect(useFleetStore.getState().compare).toEqual(['12', '10']))
    await fireEvent.press(screen.getByText('Limpar'))
    expect(await screen.findByText('Escolha duas naves')).toBeTruthy()
  })

  it('mostra erro quando a lista falha', async () => {
    routeFetch((url) => (url.endsWith('/starships') ? { body: {}, ok: false, status: 500 } : undefined))
    await renderRouter(routes, { initialUrl: '/compare' })
    expect(await screen.findByText('Algo deu errado')).toBeTruthy()
  })
})

describe('frota', () => {
  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/fleet' })
    expect(await screen.findByText('Sua frota está vazia')).toBeTruthy()
  })

  it('lista, remove e limpa a frota com confirmação', async () => {
    useFleetStore.setState({
      fleet: [
        { id: '12', name: 'X-wing', starshipClass: 'Starfighter', hyperdriveRating: '1.0' },
        { id: '10', name: 'Millennium Falcon', starshipClass: 'Light freighter', hyperdriveRating: '0.5' },
      ],
    })
    await renderRouter(routes, { initialUrl: '/fleet' })
    expect(await screen.findByText('2 naves favoritas salvas neste aparelho.')).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Remover X-wing da frota'))
    await waitFor(() => expect(screen.queryByText('X-wing')).toBeNull())
    expect(screen.getByText('1 nave favorita salva neste aparelho.')).toBeTruthy()

    await fireEvent.press(screen.getByText('Limpar frota'))
    await fireEvent.press(screen.getByText('Cancelar'))
    expect(screen.getByText('Millennium Falcon')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar frota'))
    await fireEvent.press(screen.getByText('Sim, limpar'))
    expect(await screen.findByText('Sua frota está vazia')).toBeTruthy()
  })
})
