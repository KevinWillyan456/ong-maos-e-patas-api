import type { SolicitacaoAdocao } from '../../generated/prisma/client'
import { SolicitacaoAdocaoStatus } from '../../generated/prisma/enums'
import { prisma } from '../lib/database'

/**
 * Dados necessários para registrar uma solicitação de adoção
 */
export interface CreateSolicitacaoAdocaoInput {
  nome: string
  email: string
  telefone: string
  endereco: string
  animal_id: string
  usuario_id: string
}

/**
 * Solicitação com dados básicos do animal, usada na listagem do adotante
 */
export interface SolicitacaoAdocaoWithAnimal extends SolicitacaoAdocao {
  animal: {
    id: string
    nome: string | null
    especie: string
    imagens: { url: string }[]
  }
}

/**
 * Data Access Object para SolicitacaoAdocao
 * Responsável por todas as operações diretas com o banco de dados
 */
export class SolicitacaoAdocaoDAO {
  /**
   * Cria uma nova solicitação de adoção
   */
  async create(data: CreateSolicitacaoAdocaoInput): Promise<SolicitacaoAdocao> {
    return prisma.solicitacaoAdocao.create({
      data,
    })
  }

  /**
   * Busca solicitação pendente do mesmo usuário para o mesmo animal
   * Usado para evitar pedidos duplicados
   */
  async findPendenteByAnimalAndUsuario(
    animal_id: string,
    usuario_id: string,
  ): Promise<SolicitacaoAdocao | null> {
    return prisma.solicitacaoAdocao.findFirst({
      where: {
        animal_id,
        usuario_id,
        status: SolicitacaoAdocaoStatus.PENDENTE,
      },
      orderBy: { criado_em: 'desc' },
    })
  }

  /**
   * Busca uma solicitação pelo ID
   */
  async findById(id: string): Promise<SolicitacaoAdocao | null> {
    return prisma.solicitacaoAdocao.findUnique({
      where: { id },
    })
  }

  /**
   * Marca a solicitação como cancelada pelo adotante
   * Mantém o registro (usuário, animal e datas) em vez de apagar
   */
  async cancel(id: string): Promise<SolicitacaoAdocao> {
    return prisma.solicitacaoAdocao.update({
      where: { id },
      data: {
        status: SolicitacaoAdocaoStatus.CANCELADA,
        cancelado_em: new Date(),
      },
    })
  }

  /**
   * Lista as solicitações de um usuário com dados básicos do animal
   */
  async findByUsuarioId(
    usuario_id: string,
  ): Promise<SolicitacaoAdocaoWithAnimal[]> {
    return prisma.solicitacaoAdocao.findMany({
      where: { usuario_id },
      orderBy: { criado_em: 'desc' },
      include: {
        animal: {
          select: {
            id: true,
            nome: true,
            especie: true,
            imagens: { select: { url: true }, take: 1 },
          },
        },
      },
    }) as unknown as Promise<SolicitacaoAdocaoWithAnimal[]>
  }
}
