import type {
  ImagemUncheckedCreateInput,
  ImagemUpdateInput
} from '../../generated/prisma/models'
import { ImagemRepository } from '../repositories'
import { HttpError } from '../utils/HandleError'

export class ImagemService {
  private imagemRepository: ImagemRepository

  constructor() {
    this.imagemRepository = new ImagemRepository()
  }

  async getImagemById(id: string) {
    const imagem = await this.imagemRepository.findById(id)
    if (!imagem) {
      throw HttpError.notFound('Imagem não encontrada')
    }
    return imagem
  }

  async getImagensByUsuarioId(usuario_id: string) {
    return this.imagemRepository.findByUsuarioId(usuario_id)
  }

  async getImagensByAnimalId(animal_id: string) {
    return this.imagemRepository.findByAnimalId(animal_id)
  }

  async getAllImagens(page: number = 1, limit: number = 10) {
    // Regra de negócio: limita máximo de itens por página
    const maxLimit = 100
    const validLimit = limit > maxLimit ? maxLimit : limit

    return this.imagemRepository.findAll(page, validLimit)
  }

  async createImagem(data: ImagemUncheckedCreateInput) {
    // Validação: URL deve ser válida
    try {
      new URL(data.url)
    } catch {
      throw HttpError.badRequest('URL inválida')
    }

    return this.imagemRepository.create(data)
  }

  async updateImagem(id: string, data: ImagemUpdateInput) {
    return this.imagemRepository.update(id, data)
  }

  async deleteImagem(id: string) {
    return this.imagemRepository.delete(id)
  }
}
