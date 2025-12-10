/**
 * Auth Controller
 * Controlador para operações de autenticação
 */

import type { UsuarioUncheckedCreateInput } from '../../generated/prisma/models'
import type { AuthService } from '../services/auth.service'

export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * POST /auth/register
   * Registra novo usuário
   */
  async register(data: UsuarioUncheckedCreateInput) {
    const result = await this.authService.register(data)
    return {
      success: true,
      data: result,
      message: 'Usuário registrado com sucesso'
    }
  }

  /**
   * POST /auth/login
   * Autentica usuário
   */
  async login(email: string, senha: string) {
    const result = await this.authService.login(email, senha)
    return {
      success: true,
      data: result,
      message: 'Login realizado com sucesso'
    }
  }

  /**
   * GET /auth/me
   * Busca dados do usuário autenticado
   */
  async me(userId: string) {
    const usuario = await this.authService.getAuthenticatedUser(userId)
    return {
      success: true,
      data: usuario
    }
  }
}
