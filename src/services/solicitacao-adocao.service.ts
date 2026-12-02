import { SolicitacaoAdocaoStatus } from '../../generated/prisma/enums'
import { AnimalDependencies } from '../dependencies/animal.dependencies'
import { EnderecoRepository } from '../repositories/endereco.repository'
import { SolicitacaoAdocaoRepository } from '../repositories/solicitacao-adocao.repository'
import { UsuarioRepository } from '../repositories/usuario.repository'
import { HttpError } from '../utils/HandleError'

/**
 * Service para SolicitacaoAdocao
 * Implementa regras de negócio
 */
export class SolicitacaoAdocaoService {
  private repository: SolicitacaoAdocaoRepository
  private usuarioRepository: UsuarioRepository
  private enderecoRepository: EnderecoRepository

  constructor() {
    this.repository = new SolicitacaoAdocaoRepository()
    this.usuarioRepository = new UsuarioRepository()
    this.enderecoRepository = new EnderecoRepository()
  }

  /**
   * Registra uma solicitação de adoção para um animal
   * @param usuario_id - Usuário autenticado que está solicitando
   * @param animal_id - Animal que se deseja adotar
   */
  async createSolicitacao(usuario_id: string, animal_id: string) {
    // Garante que o animal existe (lança 404 se não existir)
    const animal = await AnimalDependencies.service.getAnimalById(animal_id)

    // Animal já adotado não recebe novas solicitações
    if (animal.adotado_em) {
      throw HttpError.conflict('Este animal já foi adotado')
    }

    const usuario = await this.usuarioRepository.findById(usuario_id)
    if (!usuario) {
      throw HttpError.notFound('Usuário não encontrado')
    }

    // Sem endereço não dá para concluir a adoção: o frontend manda o usuário
    // completar o cadastro em /minha-conta
    const endereco = await this.enderecoRepository.findByUsuarioId(usuario_id)
    if (!endereco) {
      throw HttpError.unprocessableEntity(
        'Complete seu endereço em Minha conta antes de solicitar a adoção',
      )
    }

    // Evita pedidos duplicados pendentes do mesmo usuário para o mesmo animal
    const solicitacaoPendente =
      await this.repository.findPendenteByAnimalAndUsuario(
        animal_id,
        usuario_id,
      )

    if (solicitacaoPendente) {
      throw HttpError.conflict(
        'Você já possui uma solicitação pendente para este animal',
      )
    }

    const enderecoCompleto = [
      `${endereco.logradouro}, ${endereco.numero}`,
      endereco.complemento,
      `${endereco.bairro}, ${endereco.cidade} - ${endereco.estado}`,
      `CEP ${endereco.cep}`,
    ]
      .filter(Boolean)
      .join(' - ')

    return this.repository.create({
      nome: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone,
      endereco: enderecoCompleto,
      animal_id,
      usuario_id,
    })
  }

  /**
   * Registra a desistência do adotante
   * Troca o status para CANCELADA em vez de apagar o registro, preservando
   * quem solicitou e as datas do pedido
   */
  async cancelSolicitacao(usuario_id: string, solicitacao_id: string) {
    const solicitacao = await this.repository.findById(solicitacao_id)

    if (!solicitacao) {
      throw HttpError.notFound('Solicitação não encontrada')
    }

    if (solicitacao.usuario_id !== usuario_id) {
      throw HttpError.forbidden('Você só pode desistir das suas solicitações')
    }

    if (solicitacao.status !== SolicitacaoAdocaoStatus.PENDENTE) {
      throw HttpError.conflict(
        'Apenas solicitações pendentes podem ser canceladas',
      )
    }

    return this.repository.cancel(solicitacao_id)
  }

  /**
   * Lista as solicitações do próprio usuário
   */
  async getSolicitacoesByUsuario(usuario_id: string) {
    return this.repository.findByUsuarioId(usuario_id)
  }

  /**
   * Lista todas as solicitações para o painel administrativo
   * @param page - Página atual
   * @param limit - Itens por página
   * @param status - Filtro opcional por status
   */
  async getAllSolicitacoes(
    page: number = 1,
    limit: number = 10,
    status?: SolicitacaoAdocaoStatus,
  ) {
    // Regra de negócio: limita máximo de itens por página
    const maxLimit = 100
    const validLimit = limit > maxLimit ? maxLimit : limit

    return this.repository.findAll(page, validLimit, status)
  }

  /**
   * Aprova uma solicitação pendente
   * Um animal pode ter apenas uma adoção aprovada: as demais pendentes para o
   * mesmo animal são canceladas e o animal fica indisponível
   */
  async aprovarSolicitacao(
    solicitacao_id: string,
    admin_id: string,
    motivo?: string,
  ) {
    const solicitacao = await this.getSolicitacaoPendente(solicitacao_id)

    return this.repository.aprovar(
      solicitacao.id,
      solicitacao.animal_id,
      admin_id,
      motivo,
    )
  }

  /**
   * Recusa uma solicitação pendente, guardando o motivo e quem decidiu
   */
  async recusarSolicitacao(
    solicitacao_id: string,
    admin_id: string,
    motivo?: string,
  ) {
    const solicitacao = await this.getSolicitacaoPendente(solicitacao_id)

    return this.repository.recusar(solicitacao.id, admin_id, motivo)
  }

  /**
   * Busca a solicitação e garante que ela ainda está pendente
   */
  private async getSolicitacaoPendente(solicitacao_id: string) {
    const solicitacao = await this.repository.findById(solicitacao_id)

    if (!solicitacao) {
      throw HttpError.notFound('Solicitação não encontrada')
    }

    if (solicitacao.status !== SolicitacaoAdocaoStatus.PENDENTE) {
      throw HttpError.conflict(
        'Apenas solicitações pendentes podem ser aprovadas ou recusadas',
      )
    }

    return solicitacao
  }
}
