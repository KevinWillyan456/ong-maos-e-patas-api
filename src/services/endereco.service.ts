import type {
  EnderecoUncheckedCreateInput,
  EnderecoUpdateInput
} from '../../generated/prisma/models'
import { EnderecoRepository } from '../repositories'
import { HttpError } from '../utils/HandleError'

export class EnderecoService {
  private enderecoRepository: EnderecoRepository

  constructor() {
    this.enderecoRepository = new EnderecoRepository()
  }

  async getEnderecoById(id: string) {
    const endereco = await this.enderecoRepository.findById(id)
    if (!endereco) {
      throw HttpError.notFound('Endereço não encontrado')
    }
    return endereco
  }

  async getEnderecoByUsuarioId(usuario_id: string) {
    const endereco = await this.enderecoRepository.findByUsuarioId(usuario_id)
    if (!endereco) {
      throw HttpError.notFound('Endereço não encontrado para este usuário')
    }
    return endereco
  }

  async getAllEnderecos(page: number = 1, limit: number = 10) {
    // Regra de negócio: limita máximo de itens por página
    const maxLimit = 100
    const validLimit = limit > maxLimit ? maxLimit : limit

    return this.enderecoRepository.findAll(page, validLimit)
  }

  async createEndereco(data: EnderecoUncheckedCreateInput) {
    // Validação: CEP deve ter 8 ou 9 caracteres (com ou sem hífen)
    if (data.cep && !/^\d{5}-?\d{3}$/.test(data.cep)) {
      throw HttpError.badRequest('CEP inválido')
    }

    return this.enderecoRepository.create(data)
  }

  async updateEndereco(id: string, data: EnderecoUpdateInput) {
    return this.enderecoRepository.update(id, data)
  }

  async deleteEndereco(id: string) {
    return this.enderecoRepository.delete(id)
  }
}
