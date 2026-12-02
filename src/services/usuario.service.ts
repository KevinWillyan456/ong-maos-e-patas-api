import type {
  UsuarioCreateInput,
  UsuarioUpdateInput,
} from '../../generated/prisma/models'
import { SolicitacaoAdocaoRepository, UsuarioRepository } from '../repositories'
import { HttpError } from '../utils/HandleError'
import { hashPassword } from '../utils/auth'

export class UsuarioService {
  private usuarioRepository: UsuarioRepository
  private solicitacaoRepository: SolicitacaoAdocaoRepository

  constructor() {
    this.usuarioRepository = new UsuarioRepository()
    this.solicitacaoRepository = new SolicitacaoAdocaoRepository()
  }

  async getUsuarioById(id: string) {
    const usuario = await this.usuarioRepository.findById(id)
    if (!usuario) {
      throw HttpError.notFound('Usuário não encontrado')
    }
    return usuario
  }

  async getUsuarioByEmail(email: string) {
    return this.usuarioRepository.findByEmail(email)
  }

  async getAllUsuarios(page: number = 1, limit: number = 10) {
    // Regra de negócio: limita máximo de itens por página
    const maxLimit = 100
    const validLimit = limit > maxLimit ? maxLimit : limit

    return this.usuarioRepository.findAll(page, validLimit)
  }

  async createUsuario(data: UsuarioCreateInput) {
    // Cadastro público nunca escolhe o perfil: qualquer `tipo` é ignorado
    const { tipo: _tipo, ...dados } = data
    // Normaliza o email para lowercase
    const normalizedData = {
      ...dados,
      tipo: 'ADOTANTE' as const,
      email: data.email.toLowerCase().trim(),
    }

    // Validação adicional de negócio
    if (data.nome && data.nome.length < 2) {
      throw HttpError.badRequest('Nome deve ter no mínimo 2 caracteres')
    }

    // Hash da senha antes de salvar
    const hashedPassword = await hashPassword(normalizedData.senha)
    normalizedData.senha = hashedPassword

    return this.usuarioRepository.create(normalizedData)
  }

  async updateUsuario(
    id: string,
    data: UsuarioUpdateInput,
    solicitanteId?: string,
  ) {
    // Regra de negócio: nenhum administrador altera o perfil de outro admin
    // (inclui troca de senha, que permitiria tomar a conta)
    if (solicitanteId && solicitanteId !== id) {
      const alvo = await this.getUsuarioById(id)

      if (alvo.tipo === 'ADMIN') {
        throw HttpError.forbidden(
          'Administradores não podem modificar o perfil de outros administradores.',
        )
      }
    }

    // `tipo` não é editável pela API: descarta para impedir escalação de privilégio
    const { tipo: _tipo, ...safeData } = data

    // Normaliza email se fornecido
    const normalizedData = safeData.email
      ? { ...safeData, email: safeData.email.toString().toLowerCase().trim() }
      : safeData

    // Hash da senha se estiver sendo atualizada
    if (safeData.senha) {
      normalizedData.senha = await hashPassword(safeData.senha.toString())
    }

    return this.usuarioRepository.update(id, normalizedData)
  }

  async deleteUsuario(id: string) {
    const usuario = await this.getUsuarioById(id)

    // Regra de negócio: protege administradores
    if (usuario.tipo === 'ADMIN') {
      throw HttpError.forbidden(
        'Não é permitido deletar usuários administradores',
      )
    }

    // O histórico de adoções pertence à ONG: em vez de apagar as
    // solicitações, remove os dados pessoais e encerra as que estavam abertas
    await this.solicitacaoRepository.anonymizeByUsuarioId(id)

    return this.usuarioRepository.delete(id)
  }

  async isEmailAvailable(email: string): Promise<boolean> {
    const usuario = await this.usuarioRepository.findByEmail(
      email.toLowerCase(),
    )
    return usuario === null
  }
}
