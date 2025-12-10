/**
 * Interface para respostas de sucesso padronizadas
 * @template T - Tipo dos dados retornados
 */
export interface SuccessResponse<T = unknown> {
  /** Indica que a operação foi bem-sucedida */
  success: true
  /** Dados retornados pela operação */
  data?: T
  /** Mensagem descritiva da operação */
  message?: string
  /** Total de itens (para listas) */
  total?: number
  /** Página atual (para paginação) */
  page?: number
  /** Limite de itens por página */
  limit?: number
  /** Total de páginas */
  totalPages?: number
}

/**
 * Opções para paginação de resultados
 */
export interface PaginationOptions {
  /** Página atual */
  page: number
  /** Limite de itens por página */
  limit: number
  /** Total de itens disponíveis */
  total: number
}

/**
 * Classe utilitária para padronizar respostas de sucesso da API
 * Compatível com Elysia - retorna objetos ao invés de Response
 * Fornece métodos estáticos para diferentes tipos de operações bem-sucedidas
 */
export class HandleSuccess {
  /**
   * Resposta para recursos criados com sucesso
   * @template T
   * @param {T} data - Dados do recurso criado
   * @param {string} message - Mensagem personalizada
   * @returns {SuccessResponse<T>} Objeto de resposta com status implícito 201
   */
  public static created<T>(
    data: T,
    message = 'Recurso criado com sucesso'
  ): SuccessResponse<T> {
    return {
      success: true,
      data,
      message
    }
  }

  /**
   * Resposta genérica de sucesso
   * @template T
   * @param {T} data - Dados da operação (opcional)
   * @param {string} message - Mensagem personalizada (opcional)
   * @returns {SuccessResponse<T>} Objeto de resposta
   */
  public static ok<T>(data?: T, message?: string): SuccessResponse<T> {
    const response: SuccessResponse<T> = { success: true }

    if (data !== undefined) {
      response.data = data
    }

    if (message) {
      response.message = message
    }

    return response
  }

  /**
   * Resposta para recursos encontrados
   * @template T
   * @param {T} data - Dados do recurso encontrado
   * @param {string} message - Mensagem personalizada (opcional)
   * @returns {SuccessResponse<T>} Objeto de resposta
   */
  public static found<T>(data: T, message?: string): SuccessResponse<T> {
    const response: SuccessResponse<T> = { success: true, data }

    if (message) {
      response.message = message
    }

    return response
  }

  /**
   * Resposta para recursos atualizados com sucesso
   * @template T
   * @param {T} data - Dados do recurso atualizado
   * @param {string} message - Mensagem personalizada
   * @returns {SuccessResponse<T>} Objeto de resposta
   */
  public static updated<T>(
    data: T,
    message = 'Recurso atualizado com sucesso'
  ): SuccessResponse<T> {
    return {
      success: true,
      data,
      message
    }
  }

  /**
   * Resposta para recursos deletados com sucesso
   * @param {string} message - Mensagem personalizada
   * @returns {SuccessResponse} Objeto de resposta
   */
  public static deleted(
    message = 'Recurso deletado com sucesso'
  ): SuccessResponse {
    return {
      success: true,
      message
    }
  }

  /**
   * Resposta para listas de recursos
   * @template T
   * @param {T[]} data - Array de dados
   * @param {string} message - Mensagem personalizada (opcional)
   * @returns {SuccessResponse<T[]>} Objeto de resposta com lista e total de itens
   */
  public static list<T>(data: T[], message?: string): SuccessResponse<T[]> {
    const response: SuccessResponse<T[]> = {
      success: true,
      data,
      total: data.length
    }

    if (message) {
      response.message = message
    }

    return response
  }

  /**
   * Resposta para listas paginadas de recursos
   * @template T
   * @param {T[]} data - Array de dados da página atual
   * @param {PaginationOptions} pagination - Opções de paginação
   * @param {string} message - Mensagem personalizada (opcional)
   * @returns {SuccessResponse<T[]>} Objeto de resposta com dados paginados
   */
  public static paginatedList<T>(
    data: T[],
    pagination: PaginationOptions,
    message?: string
  ): SuccessResponse<T[]> {
    const { page, limit, total } = pagination
    const totalPages = Math.ceil(total / limit)

    const response: SuccessResponse<T[]> = {
      success: true,
      data,
      total,
      page,
      limit,
      totalPages
    }

    if (message) {
      response.message = message
    }

    return response
  }

  /**
   * Resposta personalizada
   * @template T
   * @param {T} data - Dados da operação (opcional)
   * @param {string} message - Mensagem personalizada (opcional)
   * @param {Record<string, unknown>} additionalFields - Campos adicionais (opcional)
   * @returns Objeto de resposta personalizada
   */
  public static custom<T>(
    data?: T,
    message?: string,
    additionalFields?: Record<string, unknown>
  ): SuccessResponse<T> & Record<string, unknown> {
    const response: SuccessResponse<T> & Record<string, unknown> = {
      success: true,
      ...additionalFields
    }

    if (data !== undefined) {
      response.data = data
    }

    if (message) {
      response.message = message
    }

    return response
  }

  /**
   * Resposta apenas com mensagem de sucesso
   * @param {string} message - Mensagem de sucesso
   * @returns {SuccessResponse} Objeto de resposta apenas com mensagem
   */
  public static message(message: string): SuccessResponse {
    return {
      success: true,
      message
    }
  }
}
