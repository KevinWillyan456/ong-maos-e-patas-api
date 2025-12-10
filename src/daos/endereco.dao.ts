import type { Endereco } from '../../generated/prisma/client'
import type {
  EnderecoCreateInput,
  EnderecoUpdateInput
} from '../../generated/prisma/models'
import { prisma } from '../lib/database'

export class EnderecoDAO {
  /**
   * Busca um endereço por ID
   * @param id - ID do endereço
   * @returns Endereço ou null se não encontrado
   */
  async findById(id: string): Promise<Endereco | null> {
    return prisma.endereco.findUnique({
      where: { id },
      include: {
        usuario: true
      }
    })
  }

  /**
   * Busca endereço por usuário
   * @param usuario_id - ID do usuário
   * @returns Endereço ou null se não encontrado
   */
  async findByUsuarioId(usuario_id: string): Promise<Endereco | null> {
    return prisma.endereco.findUnique({
      where: { usuario_id }
    })
  }

  /**
   * Busca todos os endereços com paginação
   * @param skip - Número de registros a pular
   * @param take - Número de registros a retornar
   * @returns Lista de endereços
   */
  async findMany(skip?: number, take?: number): Promise<Endereco[]> {
    return prisma.endereco.findMany({
      skip,
      take,
      orderBy: { criado_em: 'desc' },
      include: {
        usuario: {
          select: {
            id: true,
            nome: true,
            email: true
          }
        }
      }
    })
  }

  /**
   * Cria um novo endereço
   * @param data - Dados do endereço
   * @returns Endereço criado
   */
  async create(data: EnderecoCreateInput): Promise<Endereco> {
    return prisma.endereco.create({
      data,
      include: {
        usuario: true
      }
    })
  }

  /**
   * Atualiza um endereço existente
   * @param id - ID do endereço
   * @param data - Dados a atualizar
   * @returns Endereço atualizado
   */
  async update(id: string, data: EnderecoUpdateInput): Promise<Endereco> {
    return prisma.endereco.update({
      where: { id },
      data,
      include: {
        usuario: true
      }
    })
  }

  /**
   * Deleta um endereço
   * @param id - ID do endereço
   * @returns Endereço deletado
   */
  async delete(id: string): Promise<Endereco> {
    return prisma.endereco.delete({
      where: { id }
    })
  }

  /**
   * Conta total de endereços
   * @returns Número total de endereços
   */
  async count(): Promise<number> {
    return prisma.endereco.count()
  }
}
