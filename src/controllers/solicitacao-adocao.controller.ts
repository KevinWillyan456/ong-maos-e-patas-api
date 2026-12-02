import { SolicitacaoAdocaoStatus } from '../../generated/prisma/enums'
import { SolicitacaoAdocaoService } from '../services/solicitacao-adocao.service'
import { HandleSuccess } from '../utils/HandleSuccess'

/**
 * Controller para SolicitacaoAdocao
 * Gerencia requisições HTTP relacionadas às solicitações de adoção
 */
export class SolicitacaoAdocaoController {
  private service: SolicitacaoAdocaoService

  constructor(service: SolicitacaoAdocaoService) {
    this.service = service
  }

  async createSolicitacao(usuario_id: string, animal_id: string) {
    const solicitacao = await this.service.createSolicitacao(
      usuario_id,
      animal_id,
    )

    return HandleSuccess.created(
      solicitacao,
      'Solicitação de adoção registrada com sucesso',
    )
  }

  async cancelSolicitacao(usuario_id: string, solicitacao_id: string) {
    const solicitacao = await this.service.cancelSolicitacao(
      usuario_id,
      solicitacao_id,
    )

    return HandleSuccess.updated(
      solicitacao,
      'Solicitação cancelada com sucesso',
    )
  }

  async listMinhasSolicitacoes(usuario_id: string) {
    const solicitacoes = await this.service.getSolicitacoesByUsuario(usuario_id)

    return HandleSuccess.list(solicitacoes)
  }

  async listSolicitacoes(
    page: number = 1,
    limit: number = 10,
    status?: SolicitacaoAdocaoStatus,
  ) {
    const result = await this.service.getAllSolicitacoes(page, limit, status)

    return {
      success: true,
      data: result.data,
      pagination: result.pagination,
    }
  }

  async aprovarSolicitacao(
    solicitacao_id: string,
    admin_id: string,
    motivo?: string,
  ) {
    const solicitacao = await this.service.aprovarSolicitacao(
      solicitacao_id,
      admin_id,
      motivo,
    )

    return HandleSuccess.updated(
      solicitacao,
      'Solicitação aprovada com sucesso',
    )
  }

  async recusarSolicitacao(
    solicitacao_id: string,
    admin_id: string,
    motivo?: string,
  ) {
    const solicitacao = await this.service.recusarSolicitacao(
      solicitacao_id,
      admin_id,
      motivo,
    )

    return HandleSuccess.updated(
      solicitacao,
      'Solicitação recusada com sucesso',
    )
  }
}
