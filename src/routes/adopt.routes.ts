/**
 * Adopt Routes
 * Rotas públicas para visualização de animais disponíveis para adoção
 * Não requer autenticação
 */

import { Elysia } from 'elysia'
import { z } from 'zod'
import { ROUTES, SUB_ROUTES } from '../configs'
import { AnimalDependencies } from '../dependencies'
import { paginationSchema } from '../schemas'
import { HttpError } from '../utils/HandleError'

// Usa o controller do Dependencies Container (singleton)
const { service: animalService } = AnimalDependencies

/**
 * Plugin de rotas públicas de adoção
 * Todas as rotas começam com /adopt
 */
export const adoptRoutes = new Elysia({ prefix: ROUTES.ADOPT })
  /**
   * GET /adopt
   * Lista animais disponíveis para adoção (rota pública)
   */
  .get(
    SUB_ROUTES.ADOPT.LIST,
    async ({ query }) => {
      const { page, limit } = paginationSchema.parse(query)

      // Busca todos os animais com suas imagens e características
      const result = await animalService.getAllAnimais(page, limit)

      // Retorna dados formatados para adoção
      return {
        success: true,
        data: result.data.map((animal) => ({
          id: animal.id,
          nome: animal.nome,
          idade: animal.idade,
          genero: animal.genero,
          descricao: animal.descricao,
          especie: animal.especie,
          raca: animal.raca,
          porte: animal.porte,
          criado_em: animal.criado_em,
          imagens: animal.imagens,
          caracteristicas: animal.caracteristicas
        })),
        pagination: result.pagination
      }
    },
    {
      detail: {
        summary: 'Lista animais para adoção',
        description:
          'Rota pública que lista animais disponíveis para adoção com suas informações básicas',
        tags: ['Adoção']
      }
    }
  )

  /**
   * GET /adopt/:id
   * Busca detalhes de um animal específico (rota pública)
   */
  .get(
    '/:id',
    async ({ params }) => {
      const animal = await animalService.getAnimalById(params.id)

      if (!animal) {
        throw HttpError.notFound('Animal não encontrado')
      }

      return {
        success: true,
        data: {
          id: animal.id,
          nome: animal.nome,
          idade: animal.idade,
          genero: animal.genero,
          descricao: animal.descricao,
          especie: animal.especie,
          raca: animal.raca,
          porte: animal.porte,
          criado_em: animal.criado_em,
          imagens: animal.imagens,
          caracteristicas: animal.caracteristicas
        }
      }
    },
    {
      params: z.object({
        id: z.uuid()
      }),
      detail: {
        summary: 'Busca animal por ID',
        description:
          'Rota pública que retorna detalhes de um animal específico para adoção',
        tags: ['Adoção']
      }
    }
  )
