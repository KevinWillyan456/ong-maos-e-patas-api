/**
 * Imagem Repository
 * Camada de persistência - usa DAOs e adiciona lógica de persistência
 * Responsabilidade: Validações de persistência, transformações de dados
 */

import type {
  ImagemUncheckedCreateInput,
  ImagemUpdateInput
} from '../../generated/prisma/models'
import { ImagemDAO } from '../daos'
import { HttpError } from '../utils/HandleError'

export class ImagemRepository {
  private imagemDAO: ImagemDAO

  constructor() {
    this.imagemDAO = new ImagemDAO()
  }

  /**
   * Busca imagem por ID
   */
  async findById(id: string) {
    return this.imagemDAO.findById(id)
  }

  /**
   * Busca imagens por usuário
   */
  async findByUsuarioId(usuario_id: string) {
    return this.imagemDAO.findByUsuarioId(usuario_id)
  }

  /**
   * Busca imagens por animal
   */
  async findByAnimalId(animal_id: string) {
    return this.imagemDAO.findByAnimalId(animal_id)
  }

  /**
   * Lista imagens com paginação
   * @param page - Página atual
   * @param limit - Itens por página
   */
  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit
    const [imagens, total] = await Promise.all([
      this.imagemDAO.findMany(skip, limit),
      this.imagemDAO.count()
    ])

    return {
      data: imagens,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  /**
   * Cria nova imagem
   * Valida que a imagem está associada a um usuário ou animal
   */
  async create(data: ImagemUncheckedCreateInput) {
    // Validação: imagem deve estar associada a usuário ou animal
    if (!data.usuario_id && !data.animal_id) {
      throw HttpError.badRequest(
        'Imagem deve estar associada a um usuário ou animal'
      )
    }

    return this.imagemDAO.create(data)
  }

  /**
   * Atualiza imagem existente
   */
  async update(id: string, data: ImagemUpdateInput) {
    // Verifica se imagem existe
    const imagem = await this.imagemDAO.findById(id)
    if (!imagem) {
      throw HttpError.notFound('Imagem não encontrada')
    }

    return this.imagemDAO.update(id, data)
  }

  /**
   * Deleta imagem
   */
  async delete(id: string) {
    const imagem = await this.imagemDAO.findById(id)
    if (!imagem) {
      throw HttpError.notFound('Imagem não encontrada')
    }

    return this.imagemDAO.delete(id)
  }
}
