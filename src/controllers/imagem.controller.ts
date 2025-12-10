import type {
  ImagemUncheckedCreateInput,
  ImagemUpdateInput
} from '../../generated/prisma/models'
import type { ImagemService } from '../services/imagem.service'

/**
 * Controller para operações de Imagem
 *
 * Responsável por:
 * - Receber requisições HTTP via Elysia
 * - Validar dados de entrada (feito pelo Zod nas rotas)
 * - Chamar serviços de negócio
 * - Formatar respostas
 * - Propagar erros para o middleware global
 */
export class ImagemController {
  /**
   * Injeção de dependência do service via construtor
   * Facilita testes e manutenção
   */
  constructor(private imagemService: ImagemService) {}

  /**
   * GET /imagens/:id
   * Busca imagem específica por ID
   */
  async getImagem(id: string) {
    const imagem = await this.imagemService.getImagemById(id)
    return {
      success: true,
      data: imagem
    }
  }

  /**
   * GET /imagens/usuario/:usuario_id
   * Busca imagens por usuário
   */
  async getImagensByUsuario(usuario_id: string) {
    const imagens = await this.imagemService.getImagensByUsuarioId(usuario_id)
    return {
      success: true,
      data: imagens
    }
  }

  /**
   * GET /imagens/animal/:animal_id
   * Busca imagens por animal
   */
  async getImagensByAnimal(animal_id: string) {
    const imagens = await this.imagemService.getImagensByAnimalId(animal_id)
    return {
      success: true,
      data: imagens
    }
  }

  /**
   * GET /imagens
   * Lista todas as imagens com paginação
   */
  async listImagens(page: number = 1, limit: number = 10) {
    const result = await this.imagemService.getAllImagens(page, limit)
    return {
      success: true,
      data: result.data,
      pagination: result.pagination
    }
  }

  /**
   * POST /imagens
   * Cria nova imagem
   */
  async createImagem(data: ImagemUncheckedCreateInput) {
    const imagem = await this.imagemService.createImagem(data)
    return {
      success: true,
      data: imagem,
      message: 'Imagem criada com sucesso'
    }
  }

  /**
   * PATCH /imagens/:id
   * Atualiza imagem existente
   */
  async updateImagem(id: string, data: ImagemUpdateInput) {
    const imagem = await this.imagemService.updateImagem(id, data)
    return {
      success: true,
      data: imagem,
      message: 'Imagem atualizada com sucesso'
    }
  }

  /**
   * DELETE /imagens/:id
   * Deleta imagem
   */
  async deleteImagem(id: string) {
    await this.imagemService.deleteImagem(id)
    return {
      success: true,
      message: 'Imagem deletada com sucesso'
    }
  }
}
