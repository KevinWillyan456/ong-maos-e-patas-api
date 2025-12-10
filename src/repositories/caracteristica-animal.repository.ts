import type { CaracteristicaAnimal } from '../../generated/prisma/client'
import { CaracteristicaAnimalDAO } from '../daos/caracteristica-animal.dao'

/**
 * Repository para CaracteristicaAnimal
 * Camada intermediária entre Service e DAO
 */
export class CaracteristicaAnimalRepository {
  private dao: CaracteristicaAnimalDAO

  constructor() {
    this.dao = new CaracteristicaAnimalDAO()
  }

  async getCaracteristicaById(
    id: string
  ): Promise<CaracteristicaAnimal | null> {
    return this.dao.findById(id)
  }

  async getCaracteristicasByAnimalId(
    animal_id: string
  ): Promise<CaracteristicaAnimal[]> {
    return this.dao.findByAnimalId(animal_id)
  }

  async getAllCaracteristicas(
    page: number,
    limit: number
  ): Promise<{
    data: CaracteristicaAnimal[]
    total: number
    page: number
    limit: number
  }> {
    const [data, total] = await Promise.all([
      this.dao.findAll(page, limit),
      this.dao.count()
    ])

    return {
      data,
      total,
      page,
      limit
    }
  }

  async createCaracteristica(data: {
    nome: string
    animal_id: string
  }): Promise<CaracteristicaAnimal> {
    return this.dao.create(data)
  }

  async updateCaracteristica(
    id: string,
    data: { nome?: string }
  ): Promise<CaracteristicaAnimal> {
    return this.dao.update(id, data)
  }

  async deleteCaracteristica(id: string): Promise<CaracteristicaAnimal> {
    return this.dao.delete(id)
  }

  async deleteCaracteristicasByAnimalId(
    animal_id: string
  ): Promise<{ count: number }> {
    return this.dao.deleteByAnimalId(animal_id)
  }
}
