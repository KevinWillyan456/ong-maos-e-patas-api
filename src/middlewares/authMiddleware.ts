import { Elysia } from 'elysia'
import type { Usuario } from '../../generated/prisma/client'
import { UsuarioDependencies } from '../dependencies'
import { verifyToken } from '../utils/auth'

/**
 * Tipo do usuário autenticado no contexto
 */
export type AuthUser = Usuario | undefined

/**
 * Plugin de autenticação que valida JWT e adiciona usuário ao contexto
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
  }
)

/**
 * Guard para rotas que requerem autenticação
 */
export const requireAuth = new Elysia({ name: 'require-auth' })
  .use(authPlugin)
  .onBeforeHandle(({ user, set }) => {
    if (!user) {
      set.status = 401
      return {
        success: false,
        message: 'Token não fornecido ou inválido',
        data: null
      }
    }
    return undefined
  })
