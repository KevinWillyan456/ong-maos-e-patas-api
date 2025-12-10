/**
 * Utilitários centralizados da API
 * Exporta classes e funções auxiliares para uso em toda a aplicação
 */

export * from './auth'
export { HandleError, HttpError, type ErrorResponse } from './HandleError'
export {
  HandleSuccess,
  type PaginationOptions,
  type SuccessResponse
} from './HandleSuccess'
