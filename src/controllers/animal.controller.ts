import type {
  AnimalUncheckedCreateInput,
  AnimalUpdateInput
} from '../../generated/prisma/models'
import type { AnimalService } from '../services/animal.service'

/**
 * Controller para operações de Animal
 *
 * Responsável por:
 * - Receber requisições HTTP via Elysia
 * - Validar dados de entrada (feito pelo Zod nas rotas)
 * - Chamar serviços de negócio
 * - Formatar respostas
 * - Propagar erros para o middleware global
 */
export class AnimalController {
  /**
   * Injeção de dependência do service via construtor
   * Facilita testes e manutenção
   */
  constructor(private animalService: AnimalService) {}

  /**
   * GET /animais/:id
   * Busca animal específico por ID
   */
  async getAnimal(id: string) {
    const animal = await this.animalService.getAnimalById(id)
    return {
      success: true,
      data: animal
    }
  }

  /**
   * GET /animais
   * Lista todos os animais com paginação
   */
  async listAnimais(page: number = 1, limit: number = 10) {
    const result = await this.animalService.getAllAnimais(page, limit)
    return {
      success: true,
      data: result.data,
      pagination: result.pagination
    }
  }

  /**
   * POST /animais
   * Cria novo animal
   */
  async createAnimal(data: AnimalUncheckedCreateInput) {
    const animal = await this.animalService.createAnimal(data)
    return {
      success: true,
      data: animal,
      message: 'Animal criado com sucesso'
    }
  }

  /**
   * PATCH /animais/:id
   * Atualiza animal existente
   */
  async updateAnimal(id: string, data: AnimalUpdateInput) {
    const animal = await this.animalService.updateAnimal(id, data)
    return {
      success: true,
      data: animal,
      message: 'Animal atualizado com sucesso'
    }
  }

  /**
   * DELETE /animais/:id
   * Deleta animal
   */
  async deleteAnimal(id: string) {
    await this.animalService.deleteAnimal(id)
    return {
      success: true,
      message: 'Animal deletado com sucesso'
    }
  }
}
