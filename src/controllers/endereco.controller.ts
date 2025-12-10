import type {
  EnderecoUncheckedCreateInput,
  EnderecoUpdateInput
} from '../../generated/prisma/models'
import type { EnderecoService } from '../services/endereco.service'

/**
 * Controller para operações de Endereco
 *
 * Responsável por:
 * - Receber requisições HTTP via Elysia
 * - Validar dados de entrada (feito pelo Zod nas rotas)
 * - Chamar serviços de negócio
 * - Formatar respostas
 * - Propagar erros para o middleware global
 */
export class EnderecoController {
  /**
   * Injeção de dependência do service via construtor
   * Facilita testes e manutenção
   */
  constructor(private enderecoService: EnderecoService) {}

  /**
   * GET /enderecos/:id
   * Busca endereço específico por ID
   */
  async getEndereco(id: string) {
    const endereco = await this.enderecoService.getEnderecoById(id)
    return {
      success: true,
      data: endereco
    }
  }

  /**
   * GET /enderecos/usuario/:usuario_id
   * Busca endereço por usuário
   */
  async getEnderecoByUsuario(usuario_id: string) {
    const endereco = await this.enderecoService.getEnderecoByUsuarioId(
      usuario_id
    )
    return {
      success: true,
      data: endereco
    }
  }

  /**
   * GET /enderecos
   * Lista todos os endereços com paginação
   */
  async listEnderecos(page: number = 1, limit: number = 10) {
    const result = await this.enderecoService.getAllEnderecos(page, limit)
    return {
      success: true,
      data: result.data,
      pagination: result.pagination
    }
  }

  /**
   * POST /enderecos
   * Cria novo endereço
   */
  async createEndereco(data: EnderecoUncheckedCreateInput) {
    const endereco = await this.enderecoService.createEndereco(data)
    return {
      success: true,
      data: endereco,
      message: 'Endereço criado com sucesso'
    }
  }

  /**
   * PATCH /enderecos/:id
   * Atualiza endereço existente
   */
  async updateEndereco(id: string, data: EnderecoUpdateInput) {
    const endereco = await this.enderecoService.updateEndereco(id, data)
    return {
      success: true,
      data: endereco,
      message: 'Endereço atualizado com sucesso'
    }
  }

  /**
   * DELETE /enderecos/:id
   * Deleta endereço
   */
  async deleteEndereco(id: string) {
    await this.enderecoService.deleteEndereco(id)
    return {
      success: true,
      message: 'Endereço deletado com sucesso'
    }
  }
}
