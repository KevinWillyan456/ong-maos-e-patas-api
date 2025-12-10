import type { UsuarioModel } from '../../generated/prisma/models/Usuario'

/**
 * Contexto estendido do Elysia que inclui dados do usuário autenticado
 * Utilizado em rotas que requerem autenticação
 */
export interface AuthenticatedContext extends Record<string, unknown> {
  /** Dados completos do usuário autenticado obtidos do banco de dados */
  user: UsuarioModel
}

/**
 * Tipo helper para extrair o contexto com usuário autenticado
 */
export type WithAuth<T = Record<string, never>> = T & AuthenticatedContext
