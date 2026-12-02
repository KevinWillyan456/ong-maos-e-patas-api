/**
 * CaracteristicaAnimal Routes
 * Define as rotas HTTP relacionadas a características de animais
 * Integra validação Zod com controllers via Dependencies Container
 */

import { Elysia } from 'elysia'
import z from 'zod'
import { ROUTES, SUB_ROUTES } from '../configs'
import { CaracteristicaAnimalDependencies } from '../dependencies/caracteristica-animal.dependencies'
import { TipoRecurso } from '../enums/TipoRecurso'
import {
  authPlugin,
  requireAuth,
  requireOwnershipOrAdmin,
} from '../middlewares'
import {
  caracteristicaAnimalIdSchema,
  createCaracteristicaAnimalSchema,
  paginationSchema,
  updateCaracteristicaAnimalSchema,
} from '../schemas'

// Usa o controller do Dependencies Container (singleton)
const { controller: caracteristicaController } =
  CaracteristicaAnimalDependencies

/**
 * Plugin de rotas de características de animais
 * Todas as rotas começam com /caracteristicas
 */
export const caracteristicaAnimalRoutes = new Elysia({
  prefix: ROUTES.CARACTERISTICAS,
})
  .use(authPlugin)

  /**
   * GET /caracteristicas
   * Lista todas as características com paginação
   * PROTEÇÃO: Requer autenticação
   */
  .get(
    SUB_ROUTES.CARACTERISTICAS.LIST,
    async ({ query }) => {
      return caracteristicaController.listCaracteristicas(
        query.page,
        query.limit,
      )
    },
    {
      beforeHandle: requireAuth,
      query: paginationSchema,
      detail: {
        summary: 'Lista características',
        description: 'Retorna lista paginada de características de animais',
        tags: ['Características'],
      },
    },
  )

  /**
   * GET /caracteristicas/:id
   * Busca característica por ID
   * PROTEÇÃO: Requer autenticação
   */
  .get(
    SUB_ROUTES.CARACTERISTICAS.BY_ID,
    async ({ params }) => {
      return await caracteristicaController.getCaracteristica(params.id)
    },
    {
      beforeHandle: requireAuth,
      params: caracteristicaAnimalIdSchema,
      detail: {
        summary: 'Busca característica por ID',
        description: 'Retorna dados de uma característica específica',
        tags: ['Características'],
      },
    },
  )

  /**
   * GET /caracteristicas/animal/:animal_id
   * Lista características de um animal
   * PROTEÇÃO: Requer autenticação
   */
  .get(
    SUB_ROUTES.CARACTERISTICAS.BY_ANIMAL,
    async ({ params }) => {
      return await caracteristicaController.getCaracteristicasByAnimal(
        params.animal_id,
      )
    },
    {
      beforeHandle: requireAuth,
      params: z.object({
        animal_id: z.uuid(),
      }),
      detail: {
        summary: 'Lista características por animal',
        description: 'Retorna todas as características de um animal específico',
        tags: ['Características'],
      },
    },
  )

  /**
   * POST /caracteristicas
   * Cria nova característica
   * PROTEÇÃO: Requer autenticação
   */
  .post(
    SUB_ROUTES.CARACTERISTICAS.LIST,
    async ({ body }) => {
      return await caracteristicaController.createCaracteristica(body)
    },
    {
      beforeHandle: requireAuth,
      body: createCaracteristicaAnimalSchema,
      detail: {
        summary: 'Cria característica',
        description: 'Cria uma nova característica para um animal',
        tags: ['Características'],
      },
    },
  )

  /**
   * PATCH /caracteristicas/:id
   * Atualiza característica existente
   * PROTEÇÃO: Apenas dono do animal ou admin
   */
  .patch(
    SUB_ROUTES.CARACTERISTICAS.BY_ID,
    async ({ params, body }) => {
      return await caracteristicaController.updateCaracteristica(
        params.id,
        body,
      )
    },
    {
      beforeHandle: requireOwnershipOrAdmin(TipoRecurso.CARACTERISTICA_ANIMAL),
      params: caracteristicaAnimalIdSchema,
      body: updateCaracteristicaAnimalSchema,
      detail: {
        summary: 'Atualiza característica',
        description: 'Atualiza dados de uma característica existente',
        tags: ['Características'],
      },
    },
  )

  /**
   * DELETE /caracteristicas/:id
   * Deleta característica
   * PROTEÇÃO: Apenas dono do animal ou admin
   */
  .delete(
    SUB_ROUTES.CARACTERISTICAS.BY_ID,
    async ({ params }) => {
      return await caracteristicaController.deleteCaracteristica(params.id)
    },
    {
      beforeHandle: requireOwnershipOrAdmin(TipoRecurso.CARACTERISTICA_ANIMAL),
      params: caracteristicaAnimalIdSchema,
      detail: {
        summary: 'Deleta característica',
        description: 'Remove uma característica do sistema',
        tags: ['Características'],
      },
    },
  )
