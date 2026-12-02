import type {
  AnimalEspecie,
  AnimalGenero,
  AnimalPorte,
} from '../../generated/prisma/enums'
import type {
  AnimalCreateInput,
  AnimalUpdateInput,
} from '../../generated/prisma/models'
import { prisma } from '../lib/database'
import type { AnimalWithRelations } from '../types/animal.types'

/**
 * Faixas etárias usadas no filtro público de adoção
 */
export type FaixaEtaria = 'CUB' | 'ADULT' | 'ELDERLY'

/**
 * Filtros opcionais da listagem de animais para adoção
 */
export interface AnimalFilters {
  nome?: string
  especie?: AnimalEspecie
  genero?: AnimalGenero
  porte?: AnimalPorte
  faixaEtaria?: FaixaEtaria
  /** Quando true, retorna apenas animais que ainda não foram adotados */
  apenasDisponiveis?: boolean
}

/**
 * Intervalo de idade (em anos) de cada faixa etária.
 * Animais sem idade informada não entram em nenhuma faixa.
 */
const IDADE_POR_FAIXA: Record<FaixaEtaria, { gte: number; lte?: number }> = {
  CUB: { gte: 0, lte: 1 },
  ADULT: { gte: 2, lte: 7 },
  ELDERLY: { gte: 8 },
}

/**
 * Monta o `where` do Prisma combinando os filtros informados (AND)
 */
function buildAnimalWhere(filters: AnimalFilters = {}) {
  return {
    ...(filters.nome
      ? { nome: { contains: filters.nome, mode: 'insensitive' as const } }
      : {}),
    ...(filters.especie ? { especie: filters.especie } : {}),
    ...(filters.genero ? { genero: filters.genero } : {}),
    ...(filters.porte ? { porte: filters.porte } : {}),
    ...(filters.faixaEtaria
      ? { idade: IDADE_POR_FAIXA[filters.faixaEtaria] }
      : {}),
    ...(filters.apenasDisponiveis ? { adotado_em: null } : {}),
  }
}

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
        caracteristicas: true,
      },
    })) as unknown as Promise<AnimalWithRelations | null>
  }

  /**
   * Busca todos os animais com paginação e filtros opcionais
   * @param skip - Número de registros a pular
   * @param take - Número de registros a retornar
   * @param filters - Filtros aplicados no banco
   * @returns Lista de animais
   */
  async findMany(
    skip?: number,
    take?: number,
    filters: AnimalFilters = {},
  ): Promise<AnimalWithRelations[]> {
    return prisma.animal.findMany({
      where: buildAnimalWhere(filters),
      skip,
      take,
      orderBy: { criado_em: 'desc' },
      include: {
        imagens: true,
        caracteristicas: true,
      },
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
        caracteristicas: true,
      },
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
        caracteristicas: true,
      },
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
        caracteristicas: true,
      },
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
    data: AnimalUpdateInput,
  ): Promise<AnimalWithRelations> {
    return prisma.animal.update({
      where: { id },
      data,
      include: {
        imagens: true,
        caracteristicas: true,
      },
    }) as unknown as Promise<AnimalWithRelations>
  }

  /**
   * Deleta um animal
   * @param id - ID do animal
   * @returns Animal deletado
   */
  async delete(id: string): Promise<AnimalWithRelations> {
    return prisma.animal.delete({
      where: { id },
    }) as unknown as Promise<AnimalWithRelations>
  }

  /**
   * Conta animais respeitando os filtros (para a paginação)
   * @param filters - Filtros aplicados no banco
   * @returns Número total de animais filtrados
   */
  async count(filters: AnimalFilters = {}): Promise<number> {
    return prisma.animal.count({
      where: buildAnimalWhere(filters),
    })
  }
}
