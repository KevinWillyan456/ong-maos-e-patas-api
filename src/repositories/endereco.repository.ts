/**
 * Endereco Repository
 * Camada de persistência - usa DAOs e adiciona lógica de persistência
 * Responsabilidade: Validações de persistência, transformações de dados
 */

import type {
  EnderecoUncheckedCreateInput,
  EnderecoUpdateInput
} from '../../generated/prisma/models'
import { EnderecoDAO } from '../daos'
import { HttpError } from '../utils/HandleError'

export class EnderecoRepository {
  private enderecoDAO: EnderecoDAO

  constructor() {
    this.enderecoDAO = new EnderecoDAO()
  }

  /**
   * Busca endereço por ID
   */
  async findById(id: string) {
    return this.enderecoDAO.findById(id)
  }

  /**
   * Busca endereço por usuário
   */
  async findByUsuarioId(usuario_id: string) {
    return this.enderecoDAO.findByUsuarioId(usuario_id)
  }

  /**
   * Lista endereços com paginação
   * @param page - Página atual
   * @param limit - Itens por página
   */
  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit
    const [enderecos, total] = await Promise.all([
      this.enderecoDAO.findMany(skip, limit),
      this.enderecoDAO.count()
    ])

    return {
      data: enderecos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  /**
   * Cria novo endereço
   * Valida se usuário já tem endereço antes de criar
   */
  async create(data: EnderecoUncheckedCreateInput) {
    // Validação: usuário pode ter apenas um endereço
    if (data.usuario_id) {
      const existingEndereco = await this.enderecoDAO.findByUsuarioId(
        data.usuario_id
      )
      if (existingEndereco) {
        throw HttpError.conflict('Usuário já possui um endereço cadastrado')
      }
    }

    return this.enderecoDAO.create(data)
  }

  /**
   * Atualiza endereço existente
   */
  async update(id: string, data: EnderecoUpdateInput) {
    // Verifica se endereço existe
    const endereco = await this.enderecoDAO.findById(id)
    if (!endereco) {
      throw HttpError.notFound('Endereço não encontrado')
    }

    return this.enderecoDAO.update(id, data)
  }

  /**
   * Deleta endereço
   */
  async delete(id: string) {
    const endereco = await this.enderecoDAO.findById(id)
    if (!endereco) {
      throw HttpError.notFound('Endereço não encontrado')
    }

    return this.enderecoDAO.delete(id)
  }
}
