/**
 * Dependencies Container para o módulo Animal
 *
 * Centraliza todas as instâncias relacionadas ao gerenciamento de animais.
 * Facilita a manutenção e testes através da inversão de controle.
 */

import { AnimalController } from '../controllers/animal.controller'
import { AnimalService } from '../services/animal.service'

// Cria instâncias seguindo a ordem de dependências
const animalService = new AnimalService()
const animalController = new AnimalController(animalService)

/**
 * Container de dependências para o módulo Animal
 * Exportado como objeto imutável (as const)
 */
export const AnimalDependencies = {
  /** Controlador responsável pelo tratamento das requisições HTTP */
  controller: animalController,
  /** Serviço responsável pelas regras de negócio */
  service: animalService
} as const
