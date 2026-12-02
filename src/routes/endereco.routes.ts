/**
 * Endereco Routes
 * Define as rotas HTTP relacionadas a endereços
 * Integra validação Zod com controllers via Dependencies Container
 */

import { Elysia } from 'elysia'
import z from 'zod'
import { ROUTES, SUB_ROUTES } from '../configs'
import { EnderecoDependencies } from '../dependencies'
import { TipoRecurso } from '../enums/TipoRecurso'
import {
  authPlugin,
  requireAdmin,
  requireAuth,
  requireOwnershipOrAdmin,
  requireOwnershipOrAdminForView,
  requireSelfOrAdmin,
} from '../middlewares'
import {
  createEnderecoSchema,
  enderecoIdSchema,
  paginationSchema,
  updateEnderecoSchema,
} from '../schemas'

// Usa o controller do Dependencies Container (singleton)
const { controller: enderecoController } = EnderecoDependencies

/**
 * Plugin de rotas de endereços
 * Todas as rotas começam com /enderecos
 */
export const enderecoRoutes = new Elysia({ prefix: ROUTES.ENDERECOS })
  .use(authPlugin)

  /**
   * GET /enderecos
   * Lista todos os endereços com paginação
   * PROTEÇÃO: Apenas administradores
   */
  .get(
    SUB_ROUTES.ENDERECOS.LIST,
    async ({ query }) => {
      return enderecoController.listEnderecos(query.page, query.limit)
    },
    {
      beforeHandle: requireAdmin,
      query: paginationSchema,
      detail: {
        summary: 'Lista endereços',
        description: 'Retorna lista paginada de endereços',
        tags: ['Endereços'],
      },
    },
  )

  /**
   * GET /enderecos/:id
   * Busca endereço por ID
   * PROTEÇÃO: Apenas dono ou admin
   */
  .get(
    SUB_ROUTES.ENDERECOS.BY_ID,
    async ({ params }) => {
      return await enderecoController.getEndereco(params.id)
    },
    {
      beforeHandle: requireOwnershipOrAdminForView(TipoRecurso.ENDERECO),
      params: enderecoIdSchema,
      detail: {
        summary: 'Busca endereço por ID',
        description: 'Retorna dados de um endereço específico',
        tags: ['Endereços'],
      },
    },
  )

  /**
   * GET /enderecos/usuario/:usuario_id
   * Busca endereços de um usuário específico
   * PROTEÇÃO: Apenas próprio usuário ou admin
   */
  .get(
    SUB_ROUTES.ENDERECOS.BY_USUARIO,
    async ({ params }) => {
      return await enderecoController.getEnderecoByUsuario(params.usuario_id)
    },
    {
      beforeHandle: requireSelfOrAdmin,
      params: z.object({
        usuario_id: z.uuid(),
      }),
      detail: {
        summary: 'Lista endereços por usuário',
        description: 'Retorna endereços de um usuário específico',
        tags: ['Endereços'],
      },
    },
  )

  /**
   * POST /enderecos
   * Cria novo endereço
   * PROTEÇÃO: Usuários autenticados
   */
  .post(
    SUB_ROUTES.ENDERECOS.LIST,
    async ({ body }) => {
      return await enderecoController.createEndereco(body)
    },
    {
      beforeHandle: requireAuth,
      body: createEnderecoSchema,
      detail: {
        summary: 'Cria endereço',
        description: 'Cria um novo endereço no sistema',
        tags: ['Endereços'],
      },
    },
  )

  /**
   * PATCH /enderecos/:id
   * Atualiza endereço existente
   * PROTEÇÃO: Apenas dono ou admin
   */
  .patch(
    SUB_ROUTES.ENDERECOS.BY_ID,
    async ({ params, body }) => {
      return await enderecoController.updateEndereco(params.id, body)
    },
    {
      beforeHandle: requireOwnershipOrAdmin(TipoRecurso.ENDERECO),
      params: enderecoIdSchema,
      body: updateEnderecoSchema,
      detail: {
        summary: 'Atualiza endereço',
        description: 'Atualiza dados de um endereço existente',
        tags: ['Endereços'],
      },
    },
  )

  /**
   * DELETE /enderecos/:id
   * Deleta endereço
   * PROTEÇÃO: Apenas dono ou admin
   */
  .delete(
    SUB_ROUTES.ENDERECOS.BY_ID,
    async ({ params }) => {
      return await enderecoController.deleteEndereco(params.id)
    },
    {
      beforeHandle: requireOwnershipOrAdmin(TipoRecurso.ENDERECO),
      params: enderecoIdSchema,
      detail: {
        summary: 'Deleta endereço',
        description: 'Remove um endereço do sistema',
        tags: ['Endereços'],
      },
    },
  )
