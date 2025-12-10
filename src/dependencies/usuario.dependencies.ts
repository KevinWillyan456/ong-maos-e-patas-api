/**
 * Dependencies Container para o módulo Usuario
 *
 * Centraliza todas as instâncias relacionadas ao gerenciamento de usuários.
 * Facilita a manutenção e testes através da inversão de controle.
 *
 * Benefícios:
 * - Centralização: Todas as dependências em um único lugar
 * - Testabilidade: Fácil de mockar para testes
 * - Manutenção: Mudanças propagam automaticamente
 * - Reutilização: Compartilha instâncias entre módulos
 */

import { UsuarioController } from '../controllers/usuario.controller'
import { UsuarioDAO } from '../daos/usuario.dao'
import { UsuarioRepository } from '../repositories/usuario.repository'
import { UsuarioService } from '../services/usuario.service'

// Cria instâncias seguindo a ordem de dependências
const usuarioDAO = new UsuarioDAO()
const usuarioRepository = new UsuarioRepository()
const usuarioService = new UsuarioService()
const usuarioController = new UsuarioController(usuarioService)

/**
 * Container de dependências para o módulo Usuario
 * Exportado como objeto imutável (as const)
 */
export const UsuarioDependencies = {
  /** Data Access Object para operações diretas no banco */
  dao: usuarioDAO,
  /** Controlador responsável pelo tratamento das requisições HTTP */
  controller: usuarioController,
  /** Serviço responsável pelas regras de negócio */
  service: usuarioService,
  /** Repositório responsável pela lógica de acesso aos dados */
  repository: usuarioRepository
} as const
