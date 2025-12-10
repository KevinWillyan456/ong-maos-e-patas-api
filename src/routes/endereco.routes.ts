/**
 * Endereco Routes
 * Define as rotas HTTP relacionadas a endereços
 * Integra validação Zod com controllers via Dependencies Container
 */

import { Elysia } from 'elysia'
import z from 'zod'
import { ROUTES, SUB_ROUTES } from '../configs'
import { EnderecoDependencies } from '../dependencies'
import { enderecoOperations } from '../middlewares'
import {
  createEnderecoSchema,
  enderecoIdSchema,
  paginationSchema,
  updateEnderecoSchema
} from '../schemas'

// Usa o controller do Dependencies Container (singleton)
const { controller: enderecoController } = EnderecoDependencies

/**
 * Plugin de rotas de endereços
 * Todas as rotas começam com /enderecos
 */
export const enderecoRoutes = new Elysia({ prefix: ROUTES.ENDERECOS })
  /**
   * GET /enderecos
   * Lista todos os endereços com paginação
   * PROTEGIDO: Apenas administradores
   */
  .use(enderecoOperations.list())
  .get(
    SUB_ROUTES.ENDERECOS.LIST,
    async ({ query }) => {
      return enderecoController.listEnderecos(query.page, query.limit)
    },
    {
      query: paginationSchema,
      detail: {
        summary: 'Lista endereços',
        description: 'Retorna lista paginada de endereços',
        tags: ['Endereços']
      }
    }
  )

  /**
   * GET /enderecos/:id
   * Busca endereço por ID
   * PROTEGIDO: Apenas dono ou admin
   */
  .use(enderecoOperations.view())
  .get(
    SUB_ROUTES.ENDERECOS.BY_ID,
    async ({ params }) => {
      return await enderecoController.getEndereco(params.id)
    },
    {
      params: enderecoIdSchema,
      detail: {
        summary: 'Busca endereço por ID',
        description: 'Retorna dados de um endereço específico',
        tags: ['Endereços']
      }
    }
  )

  /**
   * GET /enderecos/usuario/:usuario_id
   * Busca endereço por usuário
   */
  .get(
    SUB_ROUTES.ENDERECOS.BY_USUARIO,
    async ({ params }) => {
      return await enderecoController.getEnderecoByUsuario(params.usuario_id)
    },
    {
      params: z.object({
        usuario_id: z.uuid()
      }),
      detail: {
        summary: 'Busca endereço por usuário',
        description: 'Retorna o endereço de um usuário específico',
        tags: ['Endereços']
      }
    }
  )

  /**
   * POST /enderecos
   * Cria novo endereço
   * PROTEGIDO: Usuários autenticados
   */
  .use(enderecoOperations.create())
  .post(
    SUB_ROUTES.ENDERECOS.LIST,
    async ({ body }) => {
      return await enderecoController.createEndereco(body)
    },
    {
      body: createEnderecoSchema,
      detail: {
        summary: 'Cria endereço',
        description: 'Cria um novo endereço no sistema',
        tags: ['Endereços']
      }
    }
  )

  /**
   * PATCH /enderecos/:id
   * Atualiza endereço existente
   * PROTEGIDO: Apenas dono ou admin
   */
  .use(enderecoOperations.update())
  .patch(
    SUB_ROUTES.ENDERECOS.BY_ID,
    async ({ params, body }) => {
      return await enderecoController.updateEndereco(params.id, body)
    },
    {
      params: enderecoIdSchema,
      body: updateEnderecoSchema,
      detail: {
        summary: 'Atualiza endereço',
        description: 'Atualiza dados de um endereço existente',
        tags: ['Endereços']
      }
    }
  )

  /**
   * DELETE /enderecos/:id
   * Deleta endereço
   * PROTEGIDO: Apenas dono ou admin
   */
  .use(enderecoOperations.delete())
  .delete(
    SUB_ROUTES.ENDERECOS.BY_ID,
    async ({ params }) => {
      return await enderecoController.deleteEndereco(params.id)
    },
    {
      params: enderecoIdSchema,
      detail: {
        summary: 'Deleta endereço',
        description: 'Remove um endereço do sistema',
        tags: ['Endereços']
      }
    }
  )

  /**
   * GET /enderecos/usuario/:usuario_id
   * Lista endereços de um usuário específico
   * PROTEGIDO: Apenas próprio usuário ou admin
   */
  .use(enderecoOperations.findByUser())
  .get(
    SUB_ROUTES.ENDERECOS.BY_USUARIO,
    async ({ params }) => {
      return await enderecoController.getEnderecoByUsuario(params.usuario_id)
    },
    {
      params: z.object({
        usuario_id: z.uuid()
      }),
      detail: {
        summary: 'Lista endereços por usuário',
        description: 'Retorna endereços de um usuário específico',
        tags: ['Endereços']
      }
    }
  )
