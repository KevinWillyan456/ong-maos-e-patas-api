/**
 * Adopt Solicitacao Routes
 * Rotas autenticadas do adotante: enviar pedido de adoção e listar os próprios pedidos
 * Todas as rotas começam com /adopt
 *
 * Cada rota declara seu próprio `beforeHandle`: hooks aplicados via `.use()`
 * não chegam às rotas do plugin pai e deixariam a rota aberta.
 */

import { Elysia } from 'elysia'
import { z } from 'zod'
import { ROUTES, SUB_ROUTES } from '../configs'
import { SolicitacaoAdocaoDependencies } from '../dependencies'
import { authPlugin, requireAdmin, requireAuth } from '../middlewares'
import {
  solicitacaoAdminQuerySchema,
  solicitacaoDecisaoSchema,
} from '../schemas'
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
      beforeHandle: requireAuth,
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
      beforeHandle: requireAuth,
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
      beforeHandle: requireAuth,
      params: animalIdSchema,
      detail: {
        summary: 'Solicita adoção de um animal',
        description:
          'Registra uma solicitação de adoção vinculada ao usuário autenticado',
        tags: ['Adoção'],
      },
    },
  )

  /**
   * GET /adopt/solicitacoes
   * Lista todas as solicitações de adoção (painel administrativo)
   * PROTEÇÃO: apenas administradores
   */
  .get(
    SUB_ROUTES.ADOPT.SOLICITACOES,
    async ({ query }) => {
      return solicitacaoAdocaoController.listSolicitacoes(
        query.page,
        query.limit,
        query.status,
      )
    },
    {
      beforeHandle: requireAdmin,
      query: solicitacaoAdminQuerySchema,
      detail: {
        summary: 'Lista todas as solicitações de adoção',
        description:
          'Retorna as solicitações de todos os adotantes, com filtro por status (apenas administradores)',
        tags: ['Adoção'],
      },
    },
  )

  /**
   * PATCH /adopt/solicitacoes/:id/aprovar
   * Aprova a solicitação e recusa as demais pendentes do animal
   * PROTEÇÃO: apenas administradores
   */
  .patch(
    SUB_ROUTES.ADOPT.APROVAR_SOLICITACAO,
    async ({ params, body, user }) => {
      if (!user) {
        throw HttpError.unauthorized('Token não fornecido ou inválido')
      }

      return solicitacaoAdocaoController.aprovarSolicitacao(
        params.id,
        user.id,
        body.motivo,
      )
    },
    {
      beforeHandle: requireAdmin,
      params: solicitacaoIdSchema,
      body: solicitacaoDecisaoSchema,
      detail: {
        summary: 'Aprova uma solicitação de adoção',
        description:
          'Aprova o pedido e marca as demais solicitações pendentes do mesmo animal como recusadas (apenas administradores)',
        tags: ['Adoção'],
      },
    },
  )

  /**
   * PATCH /adopt/solicitacoes/:id/recusar
   * Recusa uma solicitação pendente
   * PROTEÇÃO: apenas administradores
   */
  .patch(
    SUB_ROUTES.ADOPT.RECUSAR_SOLICITACAO,
    async ({ params, body, user }) => {
      if (!user) {
        throw HttpError.unauthorized('Token não fornecido ou inválido')
      }

      return solicitacaoAdocaoController.recusarSolicitacao(
        params.id,
        user.id,
        body.motivo,
      )
    },
    {
      beforeHandle: requireAdmin,
      params: solicitacaoIdSchema,
      body: solicitacaoDecisaoSchema,
      detail: {
        summary: 'Recusa uma solicitação de adoção',
        description:
          'Marca a solicitação como recusada, preservando o histórico do pedido (apenas administradores)',
        tags: ['Adoção'],
      },
    },
  )
