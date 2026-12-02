import type {
  UsuarioCreateInput,
  UsuarioUpdateInput,
} from '../../generated/prisma/models'
import {
  toUsuarioResponseDTO,
  toUsuariosResponseDTO,
} from '../mappers/output/usuario.output.mapper'
import type { UsuarioService } from '../services/usuario.service'

/**
 * Controller para operações de Usuario
 *
 * Responsável por:
 * - Receber requisições HTTP via Elysia
 * - Validar dados de entrada (feito pelo Zod nas rotas)
 * - Chamar serviços de negócio
 * - Formatar respostas usando mappers (remove dados sensíveis)
 * - Propagar erros para o middleware global
 */
export class UsuarioController {
  /**
   * Injeção de dependência do service via construtor
   * Facilita testes e manutenção
   */
  constructor(private usuarioService: UsuarioService) {}

  /**
   * GET /usuarios/:id
   * Busca usuário específico por ID
   * Remove senha da resposta via mapper
   */
  async getUsuario(id: string) {
    const usuario = await this.usuarioService.getUsuarioById(id)
    return {
      success: true,
      data: toUsuarioResponseDTO(usuario), // Remove senha
    }
  }

  /**
   * GET /usuarios
   * Lista todos os usuários com paginação
   * Remove senhas de todos os usuários via mapper
   */
  async listUsuarios(page: number = 1, limit: number = 10) {
    const result = await this.usuarioService.getAllUsuarios(page, limit)
    return {
      success: true,
      data: toUsuariosResponseDTO(result.data), // Remove senhas
      pagination: result.pagination,
    }
  }

  /**
   * POST /usuarios
   * Cria novo usuário
   * Remove senha da resposta via mapper
   */
  async createUsuario(data: UsuarioCreateInput) {
    const usuario = await this.usuarioService.createUsuario(data)
    return {
      success: true,
      data: toUsuarioResponseDTO(usuario), // Remove senha
      message: 'Usuário criado com sucesso',
    }
  }

  /**
   * PATCH /usuarios/:id
   * Atualiza usuário existente
   * Remove senha da resposta via mapper
   */
  async updateUsuario(
    id: string,
    data: UsuarioUpdateInput,
    solicitanteId?: string,
  ) {
    const usuario = await this.usuarioService.updateUsuario(
      id,
      data,
      solicitanteId,
    )
    return {
      success: true,
      data: toUsuarioResponseDTO(usuario), // Remove senha
      message: 'Usuário atualizado com sucesso',
    }
  }

  /**
   * DELETE /usuarios/:id
   * Deleta usuário
   */
  async deleteUsuario(id: string) {
    await this.usuarioService.deleteUsuario(id)
    return {
      success: true,
      message: 'Usuário deletado com sucesso',
    }
  }

  /**
   * GET /usuarios/email/:email/available
   * Verifica se email está disponível
   */
  async checkEmailAvailability(email: string) {
    const available = await this.usuarioService.isEmailAvailable(email)
    return {
      success: true,
      data: { available },
    }
  }
}
