/**
 * Dependencies Container para o módulo Endereco
 *
 * Centraliza todas as instâncias relacionadas ao gerenciamento de endereços.
 * Facilita a manutenção e testes através da inversão de controle.
 */

import { EnderecoController } from '../controllers/endereco.controller'
import { EnderecoService } from '../services/endereco.service'

// Cria instâncias seguindo a ordem de dependências
const enderecoService = new EnderecoService()
const enderecoController = new EnderecoController(enderecoService)

/**
 * Container de dependências para o módulo Endereco
 * Exportado como objeto imutável (as const)
 */
export const EnderecoDependencies = {
  /** Controlador responsável pelo tratamento das requisições HTTP */
  controller: enderecoController,
  /** Serviço responsável pelas regras de negócio */
  service: enderecoService
} as const
