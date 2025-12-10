import { CaracteristicaAnimalController } from '../controllers/caracteristica-animal.controller'
import { CaracteristicaAnimalRepository } from '../repositories/caracteristica-animal.repository'
import { CaracteristicaAnimalService } from '../services/caracteristica-animal.service'

// Cria instâncias seguindo a ordem de dependências
const caracteristicaAnimalRepository = new CaracteristicaAnimalRepository()
const caracteristicaAnimalService = new CaracteristicaAnimalService()
const caracteristicaAnimalController = new CaracteristicaAnimalController(
  caracteristicaAnimalService
)

/**
 * Container de dependências para o módulo CaracteristicaAnimal
 * Exportado como objeto imutável (as const)
 */
export const CaracteristicaAnimalDependencies = {
  /** Controlador responsável pelo tratamento das requisições HTTP */
  controller: caracteristicaAnimalController,
  /** Serviço responsável pelas regras de negócio */
  service: caracteristicaAnimalService,
  /** Repositório responsável pela lógica de acesso aos dados */
  repository: caracteristicaAnimalRepository
} as const
