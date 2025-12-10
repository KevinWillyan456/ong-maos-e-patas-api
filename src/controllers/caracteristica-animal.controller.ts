import { CaracteristicaAnimalService } from '../services/caracteristica-animal.service'
import { HandleSuccess } from '../utils/HandleSuccess'

/**
 * Controller para CaracteristicaAnimal
 * Gerencia requisições HTTP relacionadas a características de animais
 */
export class CaracteristicaAnimalController {
  private service: CaracteristicaAnimalService

  constructor(service: CaracteristicaAnimalService) {
    this.service = service
  }

  async getCaracteristica(id: string) {
    const caracteristica = await this.service.getCaracteristicaById(id)
    return HandleSuccess.found(caracteristica)
  }

  async getCaracteristicasByAnimal(animal_id: string) {
    const caracteristicas = await this.service.getCaracteristicasByAnimalId(
      animal_id
    )
    return HandleSuccess.list(caracteristicas)
  }

  async listCaracteristicas(page: number, limit: number) {
    const result = await this.service.getAllCaracteristicas(page, limit)
    return HandleSuccess.ok(result)
  }

  async createCaracteristica(data: { nome: string; animal_id: string }) {
    const caracteristica = await this.service.createCaracteristica(data)
    return HandleSuccess.created(caracteristica)
  }

  async updateCaracteristica(id: string, data: { nome?: string }) {
    const caracteristica = await this.service.updateCaracteristica(id, data)
    return HandleSuccess.updated(caracteristica)
  }

  async deleteCaracteristica(id: string) {
    await this.service.deleteCaracteristica(id)
    return HandleSuccess.deleted('Característica deletada com sucesso')
  }
}
