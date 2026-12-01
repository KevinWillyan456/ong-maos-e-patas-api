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

  async findById(id: string) {
    return this.dao.findById(id)
  }

  async cancel(id: string) {
    return this.dao.cancel(id)
  }
}
