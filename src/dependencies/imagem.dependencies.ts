/**
 * Dependencies Container para o módulo Imagem
 *
 * Centraliza todas as instâncias relacionadas ao gerenciamento de imagens.
 * Facilita a manutenção e testes através da inversão de controle.
 */

import { ImagemController } from '../controllers/imagem.controller'
import { ImagemService } from '../services/imagem.service'

// Cria instâncias seguindo a ordem de dependências
const imagemService = new ImagemService()
const imagemController = new ImagemController(imagemService)

/**
 * Container de dependências para o módulo Imagem
 * Exportado como objeto imutável (as const)
 */
export const ImagemDependencies = {
  /** Controlador responsável pelo tratamento das requisições HTTP */
  controller: imagemController,
  /** Serviço responsável pelas regras de negócio */
  service: imagemService
} as const
