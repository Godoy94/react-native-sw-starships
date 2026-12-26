export class ApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

/** GET JSON com mensagens de erro em pt-BR para falhas de rede, 404, 429 e outros status. */
export async function getJson<T>(url: string, service: string, notFound = 'Registro não encontrado.'): Promise<T> {
  let response: Response
  try {
    response = await fetch(url)
  } catch {
    throw new ApiError(`Sem conexão com a ${service}. Verifique sua internet.`)
  }
  if (response.status === 404) throw new ApiError(notFound)
  if (response.status === 429) throw new ApiError('Muitas requisições em sequência. Aguarde alguns segundos e tente novamente.')
  if (!response.ok) throw new ApiError(`A ${service} respondeu com erro (${response.status}).`)
  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError(`Resposta inválida da ${service}.`)
  }
}
