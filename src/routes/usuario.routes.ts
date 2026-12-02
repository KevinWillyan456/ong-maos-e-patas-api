import { Elysia } from 'elysia'
import z from 'zod'
import { UsuarioTipo } from '../../generated/prisma/enums'
import { ROUTES, SUB_ROUTES } from '../configs'
import { UsuarioDependencies } from '../dependencies'
import { authPlugin, requireAuth } from '../middlewares/authMiddleware'
import {
  createUsuarioSchema,
  paginationSchema,
  updateUsuarioSchema,
  usuarioIdSchema,
} from '../schemas'

const { controller: usuarioController } = UsuarioDependencies

export const usuarioRoutes = new Elysia({ prefix: ROUTES.USUARIOS })
  .use(authPlugin)

  /**
   * POST /usuarios - PÚBLICO
   * Registro de novos usuários
   */
  .post(
    SUB_ROUTES.USUARIOS.LIST,
    async ({ body }) => {
      return await usuarioController.createUsuario(body)
    },
    {
      body: createUsuarioSchema,
      detail: {
        summary: 'Cria usuário',
        description: 'Registra novo usuário no sistema',
        tags: ['Usuarios'],
      },
    },
  )

  /**
   * GET /usuarios - PROTEÇÃO: Admin only
   * Lista todos os usuários
   */
  .get(
    SUB_ROUTES.USUARIOS.LIST,
    async ({ query, user, set }) => {
      if (user?.tipo !== UsuarioTipo.ADMIN) {
        set.status = 403
        return {
          success: false,
          message: 'Apenas administradores podem listar usuários',
          data: null,
        }
      }
      const { page, limit } = query
      return usuarioController.listUsuarios(page, limit)
    },
    {
      beforeHandle: requireAuth,
      query: paginationSchema,
      detail: {
        summary: 'Lista usuários',
        description: 'Retorna lista paginada de usuários',
        tags: ['Usuarios'],
      },
    },
  )

  /**
   * GET /usuarios/:id - PROTEÇÃO: Próprio usuário ou admin
   * Busca usuário por ID
   */
  .get(
    SUB_ROUTES.USUARIOS.BY_ID,
    async ({ params, user, set }) => {
      const { id } = params

      if (user?.id !== id && user?.tipo !== UsuarioTipo.ADMIN) {
        set.status = 403
        return {
          success: false,
          message: 'Você não tem permissão para visualizar este usuário',
          data: null,
        }
      }

      return await usuarioController.getUsuario(id)
    },
    {
      beforeHandle: requireAuth,
      isAuthenticated: true,
      params: usuarioIdSchema,
      detail: {
        summary: 'Busca usuário por ID',
        description: 'Retorna dados de um usuário específico',
        tags: ['Usuarios'],
      },
    },
  )

  /**
   * PATCH /usuarios/:id - PROTEÇÃO: Próprio usuário ou admin
   * Atualiza usuário
   */
  .patch(
    SUB_ROUTES.USUARIOS.BY_ID,
    async ({ params, body, user, set }) => {
      const { id } = params

      if (user?.id !== id && user?.tipo !== UsuarioTipo.ADMIN) {
        set.status = 403
        return {
          success: false,
          message: 'Você não tem permissão para editar este usuário',
          data: null,
        }
      }

      // `user.id` permite ao service bloquear edição de outro administrador
      return await usuarioController.updateUsuario(id, body, user?.id)
    },
    {
      beforeHandle: requireAuth,
      isAuthenticated: true,
      params: usuarioIdSchema,
      body: updateUsuarioSchema,
      detail: {
        summary: 'Atualiza usuário',
        description: 'Atualiza dados de um usuário',
        tags: ['Usuarios'],
      },
    },
  )

  /**
   * DELETE /usuarios/:id - PROTEÇÃO: Próprio usuário ou admin
   * Deleta usuário
   */
  .delete(
    SUB_ROUTES.USUARIOS.BY_ID,
    async ({ params, user, set }) => {
      const { id } = params

      if (user?.id !== id && user?.tipo !== UsuarioTipo.ADMIN) {
        set.status = 403
        return {
          success: false,
          message: 'Você não tem permissão para deletar este usuário',
          data: null,
        }
      }

      return await usuarioController.deleteUsuario(id)
    },
    {
      beforeHandle: requireAuth,
      isAuthenticated: true,
      params: usuarioIdSchema,
      detail: {
        summary: 'Deleta usuário',
        description: 'Remove um usuário do sistema',
        tags: ['Usuarios'],
      },
    },
  )

  /**
   * GET /usuarios/check-email/:email - PROTEÇÃO: Admin only
   * Verifica disponibilidade de email
   */
  .get(
    SUB_ROUTES.USUARIOS.CHECK_EMAIL,
    async ({ params, user, set }) => {
      if (user?.tipo !== UsuarioTipo.ADMIN) {
        set.status = 403
        return {
          success: false,
          message: 'Apenas administradores podem buscar por email',
          data: null,
        }
      }

      return await usuarioController.checkEmailAvailability(params.email)
    },
    {
      beforeHandle: requireAuth,
      isAuthenticated: true,
      params: z.object({
        email: z.email('Email inválido'),
      }),
      detail: {
        summary: 'Verifica email',
        description: 'Checa se email está disponível',
        tags: ['Usuarios'],
      },
    },
  )
