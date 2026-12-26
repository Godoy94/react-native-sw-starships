import { fetchStarship, fetchStarships, idFromUrl, mapStarship } from './starshipApi'

const mockFetch = (body: unknown, init: { ok?: boolean; status?: number } = {}) => {
  const fn = jest.fn().mockResolvedValue({ ok: init.ok ?? true, status: init.status ?? 200, json: async () => body })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

const falcon = { name: 'Millennium Falcon', model: 'YT-1300 light freighter', hyperdrive_rating: '0.5', MGLT: '75', films: ['https://swapi.info/api/films/1'], url: 'https://swapi.info/api/starships/10' }

describe('mapeamento', () => {
  it('extrai o id da URL', () => {
    expect(idFromUrl('https://swapi.info/api/starships/10')).toBe('10')
    expect(idFromUrl('https://swapi.info/api/starships/10/')).toBe('10')
    expect(idFromUrl('https://swapi.info/api/films/1')).toBe('')
  })

  it('mapeia campos e preenche ausentes', () => {
    const s = mapStarship(falcon)
    expect(s.id).toBe('10')
    expect(s.mglt).toBe('75')
    expect(s.crew).toBe('')
    expect(mapStarship(null).name).toBe('Nave sem nome')
  })
})

describe('fetchStarships', () => {
  it('busca todas as naves', async () => {
    const fn = mockFetch([falcon, { name: 'Sem url' }])
    const ships = await fetchStarships()
    expect(fn).toHaveBeenCalledWith('https://swapi.info/api/starships')
    expect(ships).toHaveLength(1)
  })

  it('falha com resposta inválida, rede, 429 e 500', async () => {
    mockFetch({ results: [] })
    await expect(fetchStarships()).rejects.toThrow('Resposta inválida')
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch
    await expect(fetchStarships()).rejects.toThrow('Sem conexão com a SWAPI')
    mockFetch({}, { ok: false, status: 429 })
    await expect(fetchStarships()).rejects.toThrow('Muitas requisições')
    mockFetch({}, { ok: false, status: 500 })
    await expect(fetchStarships()).rejects.toThrow('respondeu com erro (500)')
  })
})

describe('fetchStarship', () => {
  it('busca a nave pelo id', async () => {
    const fn = mockFetch(falcon)
    expect((await fetchStarship('10')).name).toBe('Millennium Falcon')
    expect(fn).toHaveBeenCalledWith('https://swapi.info/api/starships/10')
  })

  it('trata id inválido e 404', async () => {
    await expect(fetchStarship('abc')).rejects.toThrow('Nave não encontrada.')
    mockFetch({}, { ok: false, status: 404 })
    await expect(fetchStarship('999')).rejects.toThrow('Nave não encontrada.')
  })
})
