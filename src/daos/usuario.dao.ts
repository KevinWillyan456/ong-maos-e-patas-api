import type { Usuario } from '../../generated/prisma/client'
import type {
  UsuarioCreateInput,
  UsuarioUpdateInput
} from '../../generated/prisma/models'
import { prisma } from '../lib/database'

export class UsuarioDAO {
  /**
   * Busca um usuário por ID
   * @param id - ID do usuário
   * @returns Usuário ou null se não encontrado
   */
  async findById(id: string): Promise<Usuario | null> {
    return prisma.usuario.findUnique({
      where: { id }
    })
  }

  /**
   * Busca um usuário por email
   * @param email - Email do usuário
   * @returns Usuário ou null se não encontrado
   */
  async findByEmail(email: string): Promise<Usuario | null> {
    return prisma.usuario.findUnique({
      where: { email }
    })
  }

  /**
   * Busca todos os usuários com paginação
   * @param skip - Número de registros a pular
   * @param take - Número de registros a retornar
   * @returns Lista de usuários
   */
  async findMany(skip?: number, take?: number): Promise<Usuario[]> {
    return prisma.usuario.findMany({
      skip,
      take,
      orderBy: { criado_em: 'desc' }
    })
  }

  /**
   * Cria um novo usuário
   * @param data - Dados do usuário
   * @returns Usuário criado
   */
  async create(data: UsuarioCreateInput): Promise<Usuario> {
    return prisma.usuario.create({
      data
    })
  }

  /**
   * Atualiza um usuário existente
   * @param id - ID do usuário
   * @param data - Dados a atualizar
   * @returns Usuário atualizado
   */
  async update(id: string, data: UsuarioUpdateInput): Promise<Usuario> {
    return prisma.usuario.update({
      where: { id },
      data
    })
  }

  /**
   * Deleta um usuário
   * @param id - ID do usuário
   * @returns Usuário deletado
   */
  async delete(id: string): Promise<Usuario> {
    return prisma.usuario.delete({
      where: { id }
    })
  }

  /**
   * Conta total de usuários
   * @returns Número total de usuários
   */
  async count(): Promise<number> {
    return prisma.usuario.count()
  }
}
