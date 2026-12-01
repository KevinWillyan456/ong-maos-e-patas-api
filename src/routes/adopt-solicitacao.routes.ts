/**
 * Adopt Solicitacao Routes
 * Rotas autenticadas do adotante: enviar pedido de adoção e listar os próprios pedidos
 * Todas as rotas começam com /adopt e exigem token JWT
 */

import { Elysia } from 'elysia'
import { z } from 'zod'
import { ROUTES, SUB_ROUTES } from '../configs'
import { SolicitacaoAdocaoDependencies } from '../dependencies'
import { authPlugin, requireAuth } from '../middlewares/authMiddleware'
import { HttpError } from '../utils/HandleError'

const { controller: solicitacaoAdocaoController } =
  SolicitacaoAdocaoDependencies

const animalIdSchema = z.object({
  id: z.uuid(),
})

const solicitacaoIdSchema = z.object({
  id: z.uuid(),
})

/**
 * Plugin de rotas autenticadas de solicitação de adoção
 */
export const adoptSolicitacaoRoutes = new Elysia({ prefix: ROUTES.ADOPT })
  .use(authPlugin)
  .use(requireAuth)

  /**
   * GET /adopt/solicitacoes/minhas
   * Lista as solicitações do usuário autenticado
   */
  .get(
    SUB_ROUTES.ADOPT.MINHAS_SOLICITACOES,
    async ({ user }) => {
      if (!user) {
        throw HttpError.unauthorized('Token não fornecido ou inválido')
      }

      return solicitacaoAdocaoController.listMinhasSolicitacoes(user.id)
    },
    {
      detail: {
        summary: 'Lista minhas solicitações de adoção',
        description:
          'Retorna as solicitações de adoção enviadas pelo usuário autenticado',
        tags: ['Adoção'],
      },
    },
  )

  /**
   * PATCH /adopt/solicitacoes/:id/cancelar
   * Registra a desistência do adotante trocando o status da solicitação,
   * sem apagar o registro do pedido
   */
  .patch(
    SUB_ROUTES.ADOPT.CANCELAR_SOLICITACAO,
    async ({ params, user }) => {
      if (!user) {
        throw HttpError.unauthorized('Token não fornecido ou inválido')
      }

      return await solicitacaoAdocaoController.cancelSolicitacao(
        user.id,
        params.id,
      )
    },
    {
      params: solicitacaoIdSchema,
      detail: {
        summary: 'Desiste de uma solicitação de adoção',
        description:
          'Marca a solicitação como cancelada, mantendo o histórico do pedido',
        tags: ['Adoção'],
      },
    },
  )

  /**
   * POST /adopt/:id/solicitacao
   * Registra uma solicitação de adoção para o animal (requer autenticação)
   */
  .post(
    SUB_ROUTES.ADOPT.SOLICITACAO,
    async ({ params, user, set }) => {
      if (!user) {
        throw HttpError.unauthorized('Token não fornecido ou inválido')
      }

      set.status = 201
      return await solicitacaoAdocaoController.createSolicitacao(
        user.id,
        params.id,
      )
    },
    {
      params: animalIdSchema,
      detail: {
        summary: 'Solicita adoção de um animal',
        description:
          'Registra uma solicitação de adoção vinculada ao usuário autenticado',
        tags: ['Adoção'],
      },
    },
  )
