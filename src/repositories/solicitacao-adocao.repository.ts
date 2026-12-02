import { SolicitacaoAdocaoStatus } from '../../generated/prisma/enums'
import {
  type CreateSolicitacaoAdocaoInput,
  SolicitacaoAdocaoDAO,
} from '../daos/solicitacao-adocao.dao'

/**
 * Repository para SolicitacaoAdocao
 * Camada intermediária entre Service e DAO
 */
export class SolicitacaoAdocaoRepository {
  private dao: SolicitacaoAdocaoDAO

  constructor() {
    this.dao = new SolicitacaoAdocaoDAO()
  }

  async create(data: CreateSolicitacaoAdocaoInput) {
    return this.dao.create(data)
  }

  async findPendenteByAnimalAndUsuario(animal_id: string, usuario_id: string) {
    return this.dao.findPendenteByAnimalAndUsuario(animal_id, usuario_id)
  }

  async findByUsuarioId(usuario_id: string) {
    return this.dao.findByUsuarioId(usuario_id)
  }

  /**
   * Lista todas as solicitações de forma paginada (painel administrativo)
   */
  async findAll(
    page: number = 1,
    limit: number = 10,
    status?: SolicitacaoAdocaoStatus,
  ) {
    const skip = (page - 1) * limit
    const [solicitacoes, total] = await Promise.all([
      this.dao.findMany(skip, limit, status),
      this.dao.count(status),
    ])

    return {
      data: solicitacoes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  async findById(id: string) {
    return this.dao.findById(id)
  }

  /**
   * Anonimiza as solicitações do usuário (usado na exclusão da conta)
   */
  async anonymizeByUsuarioId(usuario_id: string) {
    return this.dao.anonymizeByUsuarioId(usuario_id)
  }

  async cancel(id: string) {
    return this.dao.cancel(id)
  }

  /**
   * Aprova a solicitação, cancela as demais pendentes do animal e marca o
   * animal como adotado
   */
  async aprovar(
    id: string,
    animal_id: string,
    admin_id: string,
    motivo?: string,
  ) {
    return this.dao.aprovarComCancelamentoDasDemais(
      id,
      animal_id,
      admin_id,
      motivo,
    )
  }

  /**
   * Recusa a solicitação registrando motivo e administrador
   */
  async recusar(id: string, admin_id: string, motivo?: string) {
    return this.dao.recusar(id, admin_id, motivo)
  }

  async updateStatus(id: string, status: SolicitacaoAdocaoStatus) {
    return this.dao.updateStatus(id, status)
  }
}
