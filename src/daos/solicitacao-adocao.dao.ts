import type { SolicitacaoAdocao } from '../../generated/prisma/client'
import { SolicitacaoAdocaoStatus } from '../../generated/prisma/enums'
import { prisma } from '../lib/database'

/**
 * Motivo gravado automaticamente nos pedidos concorrentes quando um animal
 * é adotado por outro adotante
 */
export const MOTIVO_ADOCAO_CONCLUIDA =
  'Animal adotado por outro adotante; a solicitação foi encerrada automaticamente.'

/** Motivo gravado nos pedidos abertos quando o adotante exclui a conta */
export const MOTIVO_CONTA_EXCLUIDA =
  'Conta do adotante excluída pelo próprio usuário; a solicitação foi encerrada.'

/**
 * Placeholders usados na anonimização: a solicitação continua no histórico da
 * ONG, mas sem nome, e-mail, telefone ou endereço do adotante
 */
export const NOME_ANONIMO = 'Usuário removido'
export const EMAIL_ANONIMO = 'removido@anonimo.invalid'
export const ENDERECO_ANONIMO = 'Endereço removido'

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
  decidido_por: { id: string; nome: string } | null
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
        decidido_por: { select: { id: true, nome: true } },
      },
    }) as unknown as Promise<SolicitacaoAdocaoWithAnimal[]>
  }

  /**
   * Lista todas as solicitações com dados básicos do animal
   * Usada pelo painel administrativo, com filtro opcional por status
   */
  async findMany(
    skip: number,
    take: number,
    status?: SolicitacaoAdocaoStatus,
  ): Promise<SolicitacaoAdocaoWithAnimal[]> {
    return prisma.solicitacaoAdocao.findMany({
      where: status ? { status } : {},
      skip,
      take,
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
        decidido_por: { select: { id: true, nome: true } },
      },
    }) as unknown as Promise<SolicitacaoAdocaoWithAnimal[]>
  }

  /**
   * Conta as solicitações, opcionalmente por status
   */
  async count(status?: SolicitacaoAdocaoStatus): Promise<number> {
    return prisma.solicitacaoAdocao.count({
      where: status ? { status } : {},
    })
  }

  /**
   * Remove os dados pessoais das solicitações do usuário e encerra as que
   * estavam abertas, preservando o restante do histórico para a ONG.
   */
  async anonymizeByUsuarioId(usuario_id: string): Promise<void> {
    const agora = new Date()

    await prisma.$transaction([
      prisma.solicitacaoAdocao.updateMany({
        where: { usuario_id, status: SolicitacaoAdocaoStatus.PENDENTE },
        data: {
          status: SolicitacaoAdocaoStatus.CANCELADA,
          cancelado_em: agora,
          motivo: MOTIVO_CONTA_EXCLUIDA,
        },
      }),
      prisma.solicitacaoAdocao.updateMany({
        where: { usuario_id },
        data: {
          usuario_id: null,
          nome: NOME_ANONIMO,
          email: EMAIL_ANONIMO,
          telefone: '',
          endereco: ENDERECO_ANONIMO,
        },
      }),
    ])
  }

  /**
   * Altera o status de uma solicitação
   */
  async updateStatus(
    id: string,
    status: SolicitacaoAdocaoStatus,
  ): Promise<SolicitacaoAdocao> {
    return prisma.solicitacaoAdocao.update({
      where: { id },
      data: { status },
    })
  }

  /**
   * Recusa uma solicitação pendente registrando o motivo e o administrador
   */
  async recusar(
    id: string,
    admin_id: string,
    motivo?: string,
  ): Promise<SolicitacaoAdocao> {
    return prisma.solicitacaoAdocao.update({
      where: { id },
      data: {
        status: SolicitacaoAdocaoStatus.RECUSADA,
        motivo: motivo?.trim() || null,
        decidido_por_id: admin_id,
        decidido_em: new Date(),
      },
    })
  }

  /**
   * Aprova a solicitação, cancela as demais pendentes do mesmo animal e marca
   * o animal como adotado (indisponível), tudo na mesma transação.
   */
  async aprovarComCancelamentoDasDemais(
    id: string,
    animal_id: string,
    admin_id: string,
    motivo?: string,
  ): Promise<SolicitacaoAdocao> {
    const agora = new Date()

    const [, solicitacao] = await prisma.$transaction([
      prisma.solicitacaoAdocao.updateMany({
        where: {
          animal_id,
          status: SolicitacaoAdocaoStatus.PENDENTE,
          id: { not: id },
        },
        data: {
          status: SolicitacaoAdocaoStatus.CANCELADA,
          cancelado_em: agora,
          motivo: MOTIVO_ADOCAO_CONCLUIDA,
          decidido_por_id: admin_id,
          decidido_em: agora,
        },
      }),
      prisma.solicitacaoAdocao.update({
        where: { id },
        data: {
          status: SolicitacaoAdocaoStatus.APROVADA,
          motivo: motivo?.trim() || null,
          decidido_por_id: admin_id,
          decidido_em: agora,
        },
      }),
      prisma.animal.update({
        where: { id: animal_id },
        data: { adotado_em: agora },
      }),
    ])

    return solicitacao
  }
}
