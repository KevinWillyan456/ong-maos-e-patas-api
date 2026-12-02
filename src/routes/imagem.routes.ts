/**
 * Imagem Routes
 * Define as rotas HTTP relacionadas a imagens
 * Integra validação Zod com controllers via Dependencies Container
 */

import { Elysia } from 'elysia'
import z from 'zod'
import { ROUTES, SUB_ROUTES } from '../configs'
import { ImagemDependencies } from '../dependencies'
import { TipoRecurso } from '../enums/TipoRecurso'
import {
  authPlugin,
  requireAuth,
  requireOwnershipOrAdmin,
  requireSelfOrAdmin,
} from '../middlewares'
import {
  createImagemSchema,
  imagemIdSchema,
  paginationSchema,
  updateImagemSchema,
} from '../schemas'

// Usa o controller do Dependencies Container (singleton)
const { controller: imagemController } = ImagemDependencies

/**
 * Plugin de rotas de imagens
 * Todas as rotas começam com /imagens
 */
export const imagemRoutes = new Elysia({ prefix: ROUTES.IMAGENS })
  .use(authPlugin)

  /**
   * GET /imagens
   * Lista todas as imagens com paginação
   * PROTEÇÃO: Requer autenticação
   */
  .get(
    SUB_ROUTES.IMAGENS.LIST,
    async ({ query }) => {
      return imagemController.listImagens(query.page, query.limit)
    },
    {
      beforeHandle: requireAuth,
      query: paginationSchema,
      detail: {
        summary: 'Lista imagens',
        description: 'Retorna lista paginada de imagens',
        tags: ['Imagens'],
      },
    },
  )

  /**
   * GET /imagens/:id
   * Busca imagem por ID
   * PROTEÇÃO: Requer autenticação
   */
  .get(
    SUB_ROUTES.IMAGENS.BY_ID,
    async ({ params }) => {
      return await imagemController.getImagem(params.id)
    },
    {
      beforeHandle: requireAuth,
      params: imagemIdSchema,
      detail: {
        summary: 'Busca imagem por ID',
        description: 'Retorna dados de uma imagem específica',
        tags: ['Imagens'],
      },
    },
  )

  /**
   * GET /imagens/usuario/:usuario_id
   * Busca imagens por usuário
   * PROTEÇÃO: Apenas próprio usuário ou admin
   */
  .get(
    SUB_ROUTES.IMAGENS.BY_USUARIO,
    async ({ params }) => {
      return await imagemController.getImagensByUsuario(params.usuario_id)
    },
    {
      beforeHandle: requireSelfOrAdmin,
      params: z.object({
        usuario_id: z.uuid(),
      }),
      detail: {
        summary: 'Busca imagens por usuário',
        description: 'Retorna todas as imagens de um usuário específico',
        tags: ['Imagens'],
      },
    },
  )

  /**
   * GET /imagens/animal/:animal_id
   * Busca imagens por animal
   * PROTEÇÃO: Requer autenticação
   */
  .get(
    SUB_ROUTES.IMAGENS.BY_ANIMAL,
    async ({ params }) => {
      return await imagemController.getImagensByAnimal(params.animal_id)
    },
    {
      beforeHandle: requireAuth,
      params: z.object({
        animal_id: z.uuid(),
      }),
      detail: {
        summary: 'Busca imagens por animal',
        description: 'Retorna todas as imagens de um animal específico',
        tags: ['Imagens'],
      },
    },
  )

  /**
   * POST /imagens
   * Cria nova imagem
   * PROTEÇÃO: Requer autenticação
   */
  .post(
    SUB_ROUTES.IMAGENS.LIST,
    async ({ body }) => {
      return await imagemController.createImagem(body)
    },
    {
      beforeHandle: requireAuth,
      body: createImagemSchema,
      detail: {
        summary: 'Cria imagem',
        description: 'Cria uma nova imagem no sistema',
        tags: ['Imagens'],
      },
    },
  )

  /**
   * PATCH /imagens/:id
   * Atualiza imagem existente
   * PROTEÇÃO: Apenas dono ou admin
   */
  .patch(
    SUB_ROUTES.IMAGENS.BY_ID,
    async ({ params, body }) => {
      return await imagemController.updateImagem(params.id, body)
    },
    {
      beforeHandle: requireOwnershipOrAdmin(TipoRecurso.IMAGEM),
      params: imagemIdSchema,
      body: updateImagemSchema,
      detail: {
        summary: 'Atualiza imagem',
        description: 'Atualiza dados de uma imagem existente',
        tags: ['Imagens'],
      },
    },
  )

  /**
   * DELETE /imagens/:id
   * Deleta imagem
   * PROTEÇÃO: Apenas dono ou admin
   */
  .delete(
    SUB_ROUTES.IMAGENS.BY_ID,
    async ({ params }) => {
      return await imagemController.deleteImagem(params.id)
    },
    {
      beforeHandle: requireOwnershipOrAdmin(TipoRecurso.IMAGEM),
      params: imagemIdSchema,
      detail: {
        summary: 'Deleta imagem',
        description: 'Remove uma imagem do sistema',
        tags: ['Imagens'],
      },
    },
  )
