import { AnimalDependencies } from '../dependencies'
import { CaracteristicaAnimalRepository } from '../repositories/caracteristica-animal.repository'
import { HttpError } from '../utils/HandleError'

/**
 * Service para CaracteristicaAnimal
 * Implementa regras de negócio
 */
export class CaracteristicaAnimalService {
  private repository: CaracteristicaAnimalRepository

  constructor() {
    this.repository = new CaracteristicaAnimalRepository()
  }

  async getCaracteristicaById(id: string) {
    const caracteristica = await this.repository.getCaracteristicaById(id)
    if (!caracteristica) {
      throw HttpError.notFound('Característica não encontrada')
    }
    return caracteristica
  }

  async getCaracteristicasByAnimalId(animal_id: string) {
    // Verifica se o animal existe
    await AnimalDependencies.service.getAnimalById(animal_id)

    return this.repository.getCaracteristicasByAnimalId(animal_id)
  }

  async getAllCaracteristicas(page: number = 1, limit: number = 10) {
    // Regra de negócio: limita máximo de itens por página
    const maxLimit = 100
    const validLimit = limit > maxLimit ? maxLimit : limit

    return this.repository.getAllCaracteristicas(page, validLimit)
  }

  async createCaracteristica(data: { nome: string; animal_id: string }) {
    // Verifica se o animal existe
    await AnimalDependencies.service.getAnimalById(data.animal_id)

    // Validação adicional de negócio
    if (data.nome.length < 2) {
      throw HttpError.badRequest('Nome deve ter no mínimo 2 caracteres')
    }

    return this.repository.createCaracteristica(data)
  }

  async updateCaracteristica(id: string, data: { nome?: string }) {
    // Verifica se existe
    await this.getCaracteristicaById(id)

    // Validação adicional
    if (data.nome && data.nome.length < 2) {
      throw HttpError.badRequest('Nome deve ter no mínimo 2 caracteres')
    }

    return this.repository.updateCaracteristica(id, data)
  }

  async deleteCaracteristica(id: string) {
    // Verifica se existe
    await this.getCaracteristicaById(id)

    return this.repository.deleteCaracteristica(id)
  }

  async deleteCaracteristicasByAnimalId(animal_id: string) {
    // Verifica se o animal existe
    await AnimalDependencies.service.getAnimalById(animal_id)

    return this.repository.deleteCaracteristicasByAnimalId(animal_id)
  }
}
