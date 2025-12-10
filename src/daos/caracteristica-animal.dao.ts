import type { CaracteristicaAnimal } from '../../generated/prisma/client'
import { prisma } from '../lib/database'

/**
 * Data Access Object para CaracteristicaAnimal
 * Responsável por todas as operações diretas com o banco de dados
 */
export class CaracteristicaAnimalDAO {
  /**
   * Busca característica por ID
   */
  async findById(id: string): Promise<CaracteristicaAnimal | null> {
    return prisma.caracteristicaAnimal.findUnique({
      where: { id }
    })
  }

  /**
   * Lista todas as características de um animal
   */
  async findByAnimalId(animal_id: string): Promise<CaracteristicaAnimal[]> {
    return prisma.caracteristicaAnimal.findMany({
      where: { animal_id },
      orderBy: { criado_em: 'desc' }
    })
  }

  /**
   * Lista todas as características com paginação
   */
  async findAll(page: number, limit: number): Promise<CaracteristicaAnimal[]> {
    return prisma.caracteristicaAnimal.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { criado_em: 'desc' },
      include: {
        animal: {
          select: {
            id: true,
            nome: true,
            especie: true
          }
        }
      }
    })
  }

  /**
   * Conta total de características
   */
  async count(): Promise<number> {
    return prisma.caracteristicaAnimal.count()
  }

  /**
   * Cria uma nova característica
   */
  async create(data: {
    nome: string
    animal_id: string
  }): Promise<CaracteristicaAnimal> {
    return prisma.caracteristicaAnimal.create({
      data
    })
  }

  /**
   * Atualiza uma característica existente
   */
  async update(
    id: string,
    data: { nome?: string }
  ): Promise<CaracteristicaAnimal> {
    return prisma.caracteristicaAnimal.update({
      where: { id },
      data
    })
  }

  /**
   * Deleta uma característica
   */
  async delete(id: string): Promise<CaracteristicaAnimal> {
    return prisma.caracteristicaAnimal.delete({
      where: { id }
    })
  }

  /**
   * Deleta todas as características de um animal
   */
  async deleteByAnimalId(animal_id: string): Promise<{ count: number }> {
    return prisma.caracteristicaAnimal.deleteMany({
      where: { animal_id }
    })
  }
}
