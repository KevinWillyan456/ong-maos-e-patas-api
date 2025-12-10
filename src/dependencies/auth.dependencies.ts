/**
 * Dependencies Container para o módulo Auth
 */

import { AuthController } from '../controllers/auth.controller'
import { AuthService } from '../services/auth.service'

// Cria instâncias
const authService = new AuthService()
const authController = new AuthController(authService)

/**
 * Container de dependências para Auth
 */
export const AuthDependencies = {
  controller: authController,
  service: authService
} as const
