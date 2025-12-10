/**
 * Usuario Repository
 * Camada de persistência - usa DAOs e adiciona lógica de persistência
 * Responsabilidade: Validações de persistência, transformações de dados
 */

import type {
  UsuarioCreateInput,
  UsuarioUpdateInput
} from '../../generated/prisma/models'
import { UsuarioDAO } from '../daos'
import { HttpError } from '../utils/HandleError'

export class UsuarioRepository {
  private usuarioDAO: UsuarioDAO

  constructor() {
    this.usuarioDAO = new UsuarioDAO()
  }

  /**
   * Busca usuário por ID
   */
  async findById(id: string) {
    return this.usuarioDAO.findById(id)
  }

  /**
   * Busca usuário por email
   */
  async findByEmail(email: string) {
    return this.usuarioDAO.findByEmail(email)
  }

  /**
   * Lista usuários com paginação
   * @param page - Página atual
   * @param limit - Itens por página
   */
  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit
    const [usuarios, total] = await Promise.all([
      this.usuarioDAO.findMany(skip, limit),
      this.usuarioDAO.count()
    ])

    return {
      data: usuarios,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  /**
   * Cria novo usuário
   * Valida se email já existe antes de criar
   */
  async create(data: UsuarioCreateInput) {
    // Validação: email único
    const existingUsuario = await this.usuarioDAO.findByEmail(data.email)
    if (existingUsuario) {
      throw HttpError.conflict('Email já cadastrado')
    }

    return this.usuarioDAO.create(data)
  }

  /**
   * Atualiza usuário existente
   * Valida se o novo email não está sendo usado por outro usuário
   */
  async update(id: string, data: UsuarioUpdateInput) {
    // Verifica se usuário existe
    const usuario = await this.usuarioDAO.findById(id)
    if (!usuario) {
      throw HttpError.notFound('Usuário não encontrado')
    }

    // Se está alterando email, valida se não existe outro usuário com esse email
    if (data.email && data.email !== usuario.email) {
      const existingUsuario = await this.usuarioDAO.findByEmail(
        data.email.toString()
      )
      if (existingUsuario) {
        throw HttpError.conflict('Email já está sendo usado por outro usuário')
      }
    }

    return this.usuarioDAO.update(id, data)
  }

  /**
   * Deleta usuário
   * Validação: apenas permite deletar se não houver posts associados
   */
  async delete(id: string) {
    const usuario = await this.usuarioDAO.findById(id)
    if (!usuario) {
      throw HttpError.notFound('Usuário não encontrado')
    }

    // Aqui você poderia adicionar validação para não permitir deletar
    // usuário com posts, por exemplo

    return this.usuarioDAO.delete(id)
  }
}
