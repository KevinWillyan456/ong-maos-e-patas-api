import type { AnimalEspecie, AnimalPorte } from '../../generated/prisma/enums'
import type {
  AnimalCreateInput,
  AnimalUpdateInput
} from '../../generated/prisma/models'
import { prisma } from '../lib/database'
import type { AnimalWithRelations } from '../types/animal.types'

export class AnimalDAO {
  /**
   * Busca um animal por ID
   * @param id - ID do animal
   * @returns Animal ou null se não encontrado
   */
  async findById(id: string): Promise<AnimalWithRelations | null> {
    return (await prisma.animal.findUnique({
      where: { id },
      include: {
        imagens: true,
        caracteristicas: true
      }
    })) as unknown as Promise<AnimalWithRelations | null>
  }

  /**
   * Busca todos os animais com paginação
   * @param skip - Número de registros a pular
   * @param take - Número de registros a retornar
   * @returns Lista de animais
   */
  async findMany(skip?: number, take?: number): Promise<AnimalWithRelations[]> {
    return prisma.animal.findMany({
      skip,
      take,
      orderBy: { criado_em: 'desc' },
      include: {
        imagens: true,
        caracteristicas: true
      }
    }) as unknown as Promise<AnimalWithRelations[]>
  }

  /**
   * Busca animais por espécie
   * @param especie - Espécie do animal
   * @returns Lista de animais
   */
  async findByEspecie(especie: AnimalEspecie): Promise<AnimalWithRelations[]> {
    return prisma.animal.findMany({
      where: { especie },
      include: {
        imagens: true,
        caracteristicas: true
      }
    }) as unknown as Promise<AnimalWithRelations[]>
  }

  /**
   * Busca animais por porte
   * @param porte - Porte do animal
   * @returns Lista de animais
   */
  async findByPorte(porte: AnimalPorte): Promise<AnimalWithRelations[]> {
    return prisma.animal.findMany({
      where: { porte },
      include: {
        imagens: true,
        caracteristicas: true
      }
    }) as unknown as Promise<AnimalWithRelations[]>
  }

  /**
   * Cria um novo animal
   * @param data - Dados do animal
   * @returns Animal criado
   */
  async create(data: AnimalCreateInput): Promise<AnimalWithRelations> {
    return prisma.animal.create({
      data,
      include: {
        imagens: true,
        caracteristicas: true
      }
    }) as unknown as Promise<AnimalWithRelations>
  }

  /**
   * Atualiza um animal existente
   * @param id - ID do animal
   * @param data - Dados a atualizar
   * @returns Animal atualizado
   */
  async update(
    id: string,
    data: AnimalUpdateInput
  ): Promise<AnimalWithRelations> {
    return prisma.animal.update({
      where: { id },
      data,
      include: {
        imagens: true,
        caracteristicas: true
      }
    }) as unknown as Promise<AnimalWithRelations>
  }

  /**
   * Deleta um animal
   * @param id - ID do animal
   * @returns Animal deletado
   */
  async delete(id: string): Promise<AnimalWithRelations> {
    return prisma.animal.delete({
      where: { id }
    }) as unknown as Promise<AnimalWithRelations>
  }

  /**
   * Conta total de animais
   * @returns Número total de animais
   */
  async count(): Promise<number> {
    return prisma.animal.count()
  }
}
