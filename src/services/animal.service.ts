import type {
  AnimalUncheckedCreateInput,
  AnimalUpdateInput,
} from '../../generated/prisma/models'
import type { AnimalFilters } from '../daos/animal.dao'
import { AnimalRepository } from '../repositories'
import { HttpError } from '../utils/HandleError'

export class AnimalService {
  private animalRepository: AnimalRepository

  constructor() {
    this.animalRepository = new AnimalRepository()
  }

  async getAnimalById(id: string) {
    const animal = await this.animalRepository.findById(id)
    if (!animal) {
      throw HttpError.notFound('Animal não encontrado')
    }
    return animal
  }

  async getAllAnimais(
    page: number = 1,
    limit: number = 10,
    filters: AnimalFilters = {},
  ) {
    // Regra de negócio: limita máximo de itens por página
    const maxLimit = 100
    const validLimit = limit > maxLimit ? maxLimit : limit

    return this.animalRepository.findAll(page, validLimit, filters)
  }

  async createAnimal(data: AnimalUncheckedCreateInput) {
    // Validação adicional de negócio
    if (data.idade && data.idade < 0) {
      throw HttpError.badRequest('Idade deve ser um número positivo')
    }

    return this.animalRepository.create(data)
  }

  async updateAnimal(id: string, data: AnimalUpdateInput) {
    return this.animalRepository.update(id, data)
  }

  async deleteAnimal(id: string) {
    return this.animalRepository.delete(id)
  }
}
