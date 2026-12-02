/**
 * Animal Routes
 * Define as rotas HTTP relacionadas a animais
 * Integra validação Zod com controllers via Dependencies Container
 */

import { Elysia } from 'elysia'
import { ROUTES, SUB_ROUTES } from '../configs'
import { AnimalDependencies } from '../dependencies'
import { TipoRecurso } from '../enums/TipoRecurso'
import {
  authPlugin,
  requireAuth,
  requireOwnershipOrAdmin,
} from '../middlewares'
import {
  animalIdSchema,
  createAnimalSchema,
  paginationSchema,
  updateAnimalSchema,
} from '../schemas'

// Usa o controller do Dependencies Container (singleton)
const { controller: animalController } = AnimalDependencies

/**
 * Plugin de rotas de animais
 * Todas as rotas começam com /animais
 */
export const animalRoutes = new Elysia({ prefix: ROUTES.ANIMAIS })
  .use(authPlugin)

  /**
   * GET /animais
   * Lista todos os animais com paginação
   * PROTEGIDO: Requer autenticação
   */
  .get(
    SUB_ROUTES.ANIMAIS.LIST,
    async ({ query }) => {
      return animalController.listAnimais(query.page, query.limit)
    },
    {
      beforeHandle: requireAuth,
      query: paginationSchema,
      detail: {
        summary: 'Lista animais',
        description: 'Retorna lista paginada de animais para adoção',
        tags: ['Animais'],
      },
    },
  )

  /**
   * GET /animais/:id
   * Busca animal por ID
   * PROTEGIDO: Requer autenticação
   */
  .get(
    SUB_ROUTES.ANIMAIS.BY_ID,
    async ({ params }) => {
      return await animalController.getAnimal(params.id)
    },
    {
      beforeHandle: requireAuth,
      params: animalIdSchema,
      detail: {
        summary: 'Busca animal por ID',
        description: 'Retorna dados de um animal específico',
        tags: ['Animais'],
      },
    },
  )

  /**
   * POST /animais
   * Cria novo animal
   * PROTEGIDO: Usuários autenticados podem criar
   */
  .post(
    SUB_ROUTES.ANIMAIS.LIST,
    async ({ body }) => {
      return await animalController.createAnimal(body)
    },
    {
      beforeHandle: requireAuth,
      body: createAnimalSchema,
      detail: {
        summary: 'Cria animal',
        description: 'Cria um novo animal no sistema para adoção',
        tags: ['Animais'],
      },
    },
  )

  /**
   * PATCH /animais/:id
   * Atualiza animal existente
   * PROTEÇÃO: Apenas dono ou admin
   */
  .patch(
    SUB_ROUTES.ANIMAIS.BY_ID,
    async ({ params, body }) => {
      return await animalController.updateAnimal(params.id, body)
    },
    {
      beforeHandle: requireOwnershipOrAdmin(TipoRecurso.ANIMAL),
      params: animalIdSchema,
      body: updateAnimalSchema,
      detail: {
        summary: 'Atualiza animal',
        description: 'Atualiza dados de um animal existente',
        tags: ['Animais'],
      },
    },
  )

  /**
   * DELETE /animais/:id
   * Deleta animal
   * PROTEÇÃO: Apenas dono ou admin
   */
  .delete(
    SUB_ROUTES.ANIMAIS.BY_ID,
    async ({ params }) => {
      return await animalController.deleteAnimal(params.id)
    },
    {
      beforeHandle: requireOwnershipOrAdmin(TipoRecurso.ANIMAL),
      params: animalIdSchema,
      detail: {
        summary: 'Deleta animal',
        description: 'Remove um animal do sistema',
        tags: ['Animais'],
      },
    },
  )
