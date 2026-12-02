import { Elysia } from 'elysia'
import type { Usuario } from '../../generated/prisma/client'
import { UsuarioDependencies } from '../dependencies'
import { verifyToken } from '../utils/auth'
import { HttpError } from '../utils/HandleError'

/**
 * Tipo do usuário autenticado no contexto
 */
export type AuthUser = Usuario | undefined

/**
 * Contexto mínimo lido pelos guards de autenticação e autorização
 */
export interface GuardContext {
  user?: AuthUser
  params?: Record<string, string>
}

/**
 * Guard executável em `beforeHandle` (da rota ou de `.guard`)
 */
export type Guard = (context: GuardContext) => void | Promise<void>

/**
 * Plugin de autenticação que valida JWT e adiciona usuário ao contexto
 *
 * `as: 'scoped'` é obrigatório: hooks locais de um plugin não chegam às rotas
 * do plugin pai. É por isso que `authPlugin` funciona com `.use()` enquanto os
 * guards (abaixo) precisam ser registrados diretamente na rota.
 */
export const authPlugin = new Elysia({ name: 'auth' }).derive(
  { as: 'scoped' },
  async ({ headers }): Promise<{ user: AuthUser }> => {
    const authHeader = headers.authorization

    // Se não tem token, retorna undefined
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { user: undefined }
    }

    const token = authHeader.substring(7) // Remove "Bearer "

    if (!token) {
      return { user: undefined }
    }

    try {
      const decoded = verifyToken(token)

      // Busca usuário no banco para garantir que ainda existe
      const user = await UsuarioDependencies.dao.findById(decoded.id)

      return { user: user || undefined }
    } catch {
      return { user: undefined }
    }
  },
)

/**
 * Guard de autenticação
 *
 * Uso: `beforeHandle: requireAuth` nas opções da rota.
 *
 * Não use `new Elysia().onBeforeHandle(...)` com `.use()`: hooks de plugin não
 * são aplicados às rotas do pai, então a rota ficaria desprotegida.
 */
export const requireAuth: Guard = ({ user }) => {
  if (!user) {
    throw HttpError.unauthorized('Token não fornecido ou inválido')
  }
}
