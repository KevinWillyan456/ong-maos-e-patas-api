/**
 * Animal Repository
 * Camada de persistência - usa DAOs e adiciona lógica de persistência
 * Responsabilidade: Validações de persistência, transformações de dados
 */

import type {
  AnimalCreateInput,
  AnimalUpdateInput,
} from '../../generated/prisma/models'
import { AnimalDAO } from '../daos'
import type { AnimalFilters } from '../daos/animal.dao'
import { HttpError } from '../utils/HandleError'

export class AnimalRepository {
  private animalDAO: AnimalDAO

  constructor() {
    this.animalDAO = new AnimalDAO()
  }

  /**
   * Busca animal por ID
   */
  async findById(id: string) {
    return this.animalDAO.findById(id)
  }

  /**
   * Lista animais com paginação
   * @param page - Página atual
   * @param limit - Itens por página
   */
  async findAll(
    page: number = 1,
    limit: number = 10,
    filters: AnimalFilters = {},
  ) {
    const skip = (page - 1) * limit
    const [animais, total] = await Promise.all([
      this.animalDAO.findMany(skip, limit, filters),
      this.animalDAO.count(filters),
    ])

    return {
      data: animais,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  /**
   * Cria novo animal
   */
  async create(data: AnimalCreateInput) {
    return this.animalDAO.create(data)
  }

  /**
   * Atualiza animal existente
   */
  async update(id: string, data: AnimalUpdateInput) {
    // Verifica se animal existe
    const animal = await this.animalDAO.findById(id)
    if (!animal) {
      throw HttpError.notFound('Animal não encontrado')
    }

    return this.animalDAO.update(id, data)
  }

  /**
   * Deleta animal
   */
  async delete(id: string) {
    const animal = await this.animalDAO.findById(id)
    if (!animal) {
      throw HttpError.notFound('Animal não encontrado')
    }

    return this.animalDAO.delete(id)
  }
}
