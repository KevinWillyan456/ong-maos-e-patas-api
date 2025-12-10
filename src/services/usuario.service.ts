import type {
  UsuarioCreateInput,
  UsuarioUpdateInput
} from '../../generated/prisma/models'
import { UsuarioRepository } from '../repositories'
import { HttpError } from '../utils/HandleError'
import { hashPassword } from '../utils/auth'

export class UsuarioService {
  private usuarioRepository: UsuarioRepository

  constructor() {
    this.usuarioRepository = new UsuarioRepository()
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
    // Normaliza o email para lowercase
    const normalizedData = {
      ...data,
      email: data.email.toLowerCase().trim()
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

  async updateUsuario(id: string, data: UsuarioUpdateInput) {
    // Normaliza email se fornecido
    const normalizedData = data.email
      ? { ...data, email: data.email.toString().toLowerCase().trim() }
      : data

    // Hash da senha se estiver sendo atualizada
    if (data.senha) {
      normalizedData.senha = await hashPassword(data.senha.toString())
    }

    // Regra de negócio: validação adicional para role ADMIN
    // Nota: data.tipo não é acessível diretamente no UsuarioUpdateInput
    // Precisaria fazer cast ou criar um type específico
    // Por enquanto, comentando esta validação
    // if (data.tipo === 'ADMIN') {
    //   console.log('⚠️  Atenção: Alterando role para ADMIN')
    // }

    return this.usuarioRepository.update(id, normalizedData)
  }

  async deleteUsuario(id: string) {
    const usuario = await this.getUsuarioById(id)

    // Regra de negócio: protege administradores
    if (usuario.tipo === 'ADMIN') {
      throw HttpError.forbidden(
        'Não é permitido deletar usuários administradores'
      )
    }

    return this.usuarioRepository.delete(id)
  }

  async isEmailAvailable(email: string): Promise<boolean> {
    const usuario = await this.usuarioRepository.findByEmail(
      email.toLowerCase()
    )
    return usuario === null
  }
}
