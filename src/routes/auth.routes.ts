/**
 * Auth Routes
 * Rotas de autenticação: login, register, me
 */

import { Elysia } from 'elysia'
import { ROUTES } from '../configs'
import { AuthDependencies } from '../dependencies'
import { loginSchema, registerSchema } from '../schemas'
import { extractTokenFromHeader, verifyToken } from '../utils/auth'
import { HttpError } from '../utils/HandleError'

const { controller: authController } = AuthDependencies

/**
 * Plugin de rotas de autenticação
 * Todas as rotas começam com /auth
 */
export const authRoutes = new Elysia({ prefix: ROUTES.AUTH })
  /**
   * POST /auth/register
   * Registra novo usuário
   */
  .post(
    '/register',
    async ({ body }) => {
      return await authController.register(body)
    },
    {
      body: registerSchema,
      detail: {
        summary: 'Registrar usuário',
        description: 'Cria novo usuário e retorna token JWT',
        tags: ['Autenticação']
      }
    }
  )

  /**
   * POST /auth/login
   * Autentica usuário
   */
  .post(
    '/login',
    async ({ body }) => {
      return await authController.login(body.email, body.senha)
    },
    {
      body: loginSchema,
      detail: {
        summary: 'Login',
        description: 'Autentica usuário e retorna token JWT',
        tags: ['Autenticação']
      }
    }
  )

  /**
   * GET /auth/me
   * Busca dados do usuário autenticado
   * Requer header: Authorization: Bearer <token>
   */
  .get(
    '/me',
    async ({ headers }) => {
      // Extrai token do header
      const authHeader = headers['authorization'] || null
      const token = extractTokenFromHeader(authHeader)

      if (!token) {
        throw HttpError.unauthorized('Token não fornecido')
      }

      try {
        // Verifica e decodifica token
        const payload = verifyToken(token)

        // Busca usuário
        return await authController.me(payload.id)
      } catch {
        throw HttpError.unauthorized('Token inválido ou expirado')
      }
    },
    {
      detail: {
        summary: 'Usuário autenticado',
        description:
          'Retorna dados do usuário autenticado via token JWT (requer Authorization header)',
        tags: ['Autenticação']
      }
    }
  )
