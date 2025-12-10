/**
 * Imagem Routes
 * Define as rotas HTTP relacionadas a imagens
 * Integra validação Zod com controllers via Dependencies Container
 */

import { Elysia } from 'elysia'
import z from 'zod'
import { ROUTES, SUB_ROUTES } from '../configs'
import { ImagemDependencies } from '../dependencies'
import { imagemOperations } from '../middlewares/compositeAuthMiddleware'
import {
  createImagemSchema,
  imagemIdSchema,
  paginationSchema,
  updateImagemSchema
} from '../schemas'

// Usa o controller do Dependencies Container (singleton)
const { controller: imagemController } = ImagemDependencies

/**
 * Plugin de rotas de imagens
 * Todas as rotas começam com /imagens
 */
export const imagemRoutes = new Elysia({ prefix: ROUTES.IMAGENS })
  /**
   * GET /imagens
   * Lista todas as imagens com paginação
   * PROTEGIDO: Requer autenticação
   */
  .use(imagemOperations.list())
  .get(
    SUB_ROUTES.IMAGENS.LIST,
    async ({ query }) => {
      return imagemController.listImagens(query.page, query.limit)
    },
    {
      query: paginationSchema,
      detail: {
        summary: 'Lista imagens',
        description: 'Retorna lista paginada de imagens',
        tags: ['Imagens']
      }
    }
  )

  /**
   * GET /imagens/:id
   * Busca imagem por ID
   * PROTEGIDO: Requer autenticação
   */
  .use(imagemOperations.view())
  .get(
    SUB_ROUTES.IMAGENS.BY_ID,
    async ({ params }) => {
      return await imagemController.getImagem(params.id)
    },
    {
      params: imagemIdSchema,
      detail: {
        summary: 'Busca imagem por ID',
        description: 'Retorna dados de uma imagem específica',
        tags: ['Imagens']
      }
    }
  )

  /**
   * GET /imagens/usuario/:usuario_id
   * Busca imagens por usuário
   * PROTEGIDO: Apenas próprio usuário ou admin
   */
  .use(imagemOperations.findByUser())
  .get(
    SUB_ROUTES.IMAGENS.BY_USUARIO,
    async ({ params }) => {
      return await imagemController.getImagensByUsuario(params.usuario_id)
    },
    {
      params: z.object({
        usuario_id: z.uuid()
      }),
      detail: {
        summary: 'Busca imagens por usuário',
        description: 'Retorna todas as imagens de um usuário específico',
        tags: ['Imagens']
      }
    }
  )

  /**
   * GET /imagens/animal/:animal_id
   * Busca imagens por animal
   * PROTEGIDO: Requer autenticação
   */
  .use(imagemOperations.findByAnimal())
  .get(
    SUB_ROUTES.IMAGENS.BY_ANIMAL,
    async ({ params }) => {
      return await imagemController.getImagensByAnimal(params.animal_id)
    },
    {
      params: z.object({
        animal_id: z.uuid()
      }),
      detail: {
        summary: 'Busca imagens por animal',
        description: 'Retorna todas as imagens de um animal específico',
        tags: ['Imagens']
      }
    }
  )

  /**
   * POST /imagens
   * Cria nova imagem
   * PROTEGIDO: Requer autenticação
   */
  .use(imagemOperations.create())
  .post(
    SUB_ROUTES.IMAGENS.LIST,
    async ({ body }) => {
      return await imagemController.createImagem(body)
    },
    {
      body: createImagemSchema,
      detail: {
        summary: 'Cria imagem',
        description: 'Cria uma nova imagem no sistema',
        tags: ['Imagens']
      }
    }
  )

  /**
   * PATCH /imagens/:id
   * Atualiza imagem existente
   * PROTEGIDO: Apenas dono ou admin
   */
  .use(imagemOperations.update())
  .patch(
    SUB_ROUTES.IMAGENS.BY_ID,
    async ({ params, body }) => {
      return await imagemController.updateImagem(params.id, body)
    },
    {
      params: imagemIdSchema,
      body: updateImagemSchema,
      detail: {
        summary: 'Atualiza imagem',
        description: 'Atualiza dados de uma imagem existente',
        tags: ['Imagens']
      }
    }
  )

  /**
   * DELETE /imagens/:id
   * Deleta imagem
   * PROTEGIDO: Apenas dono ou admin
   */
  .use(imagemOperations.delete())
  .delete(
    SUB_ROUTES.IMAGENS.BY_ID,
    async ({ params }) => {
      return await imagemController.deleteImagem(params.id)
    },
    {
      params: imagemIdSchema,
      detail: {
        summary: 'Deleta imagem',
        description: 'Remove uma imagem do sistema',
        tags: ['Imagens']
      }
    }
  )
