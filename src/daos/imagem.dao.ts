import type { Imagem } from '../../generated/prisma/client'
import type {
  ImagemCreateInput,
  ImagemUpdateInput
} from '../../generated/prisma/models'
import { prisma } from '../lib/database'

export class ImagemDAO {
  /**
   * Busca uma imagem por ID
   * @param id - ID da imagem
   * @returns Imagem ou null se não encontrada
   */
  async findById(id: string): Promise<Imagem | null> {
    return prisma.imagem.findUnique({
      where: { id },
      include: {
        usuario: true,
        animal: true
      }
    })
  }

  /**
   * Busca imagens por usuário
   * @param usuario_id - ID do usuário
   * @returns Lista de imagens
   */
  async findByUsuarioId(usuario_id: string): Promise<Imagem[]> {
    return prisma.imagem.findMany({
      where: { usuario_id },
      orderBy: { criado_em: 'desc' }
    })
  }

  /**
   * Busca imagens por animal
   * @param animal_id - ID do animal
   * @returns Lista de imagens
   */
  async findByAnimalId(animal_id: string): Promise<Imagem[]> {
    return prisma.imagem.findMany({
      where: { animal_id },
      orderBy: { criado_em: 'desc' }
    })
  }

  /**
   * Busca todas as imagens com paginação
   * @param skip - Número de registros a pular
   * @param take - Número de registros a retornar
   * @returns Lista de imagens
   */
  async findMany(skip?: number, take?: number): Promise<Imagem[]> {
    return prisma.imagem.findMany({
      skip,
      take,
      orderBy: { criado_em: 'desc' },
      include: {
        usuario: {
          select: {
            id: true,
            nome: true
          }
        },
        animal: {
          select: {
            id: true,
            nome: true
          }
        }
      }
    })
  }

  /**
   * Cria uma nova imagem
   * @param data - Dados da imagem
   * @returns Imagem criada
   */
  async create(data: ImagemCreateInput): Promise<Imagem> {
    return prisma.imagem.create({
      data,
      include: {
        usuario: true,
        animal: true
      }
    })
  }

  /**
   * Atualiza uma imagem existente
   * @param id - ID da imagem
   * @param data - Dados a atualizar
   * @returns Imagem atualizada
   */
  async update(id: string, data: ImagemUpdateInput): Promise<Imagem> {
    return prisma.imagem.update({
      where: { id },
      data,
      include: {
        usuario: true,
        animal: true
      }
    })
  }

  /**
   * Deleta uma imagem
   * @param id - ID da imagem
   * @returns Imagem deletada
   */
  async delete(id: string): Promise<Imagem> {
    return prisma.imagem.delete({
      where: { id }
    })
  }

  /**
   * Conta total de imagens
   * @returns Número total de imagens
   */
  async count(): Promise<number> {
    return prisma.imagem.count()
  }
}
