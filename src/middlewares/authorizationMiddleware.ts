import { Elysia } from 'elysia'
import type { UsuarioTipo } from '../../generated/prisma/enums'
import {
  AnimalDependencies,
  EnderecoDependencies,
  ImagemDependencies,
  UsuarioDependencies
} from '../dependencies'
import { TipoRecurso } from '../enums/TipoRecurso'
import { HttpError } from '../utils/HandleError'

/**
 * - Módulo de middlewares de autorização para Elysia
 * - Implementa verificações de permissões baseadas em roles e propriedade de recursos
 * - Garante que usuários só acessem recursos para os quais têm autorização
 */

interface AuthContext {
  user?: {
    id: string
    tipo: UsuarioTipo
  }
  params?: Record<string, string>
}

/**
 * Plugin que requer roles específicos para acesso
 * @param rolesPermitidos - Array de roles que podem acessar o recurso
 */
export const requireRole = (rolesPermitidos: UsuarioTipo[]) => {
  return new Elysia({ name: `role-${rolesPermitidos.join('-')}` }).derive(
    (context: AuthContext) => {
      const user = context.user

      if (!user) {
        throw HttpError.unauthorized('Usuário não autenticado')
      }

      if (!rolesPermitidos.includes(user.tipo)) {
        throw HttpError.forbidden('Acesso negado. Permissões insuficientes.')
      }

      return {}
    }
  )
}

/**
 * - Plugin que requer que o usuário seja administrador
 * - Atalho para requireRole(['ADMIN'])
 */
export const requireAdmin = new Elysia({ name: 'admin-only' }).derive(
  (context: AuthContext) => {
    const user = context.user

    if (!user) {
      throw HttpError.unauthorized('Usuário não autenticado')
    }

    if (user.tipo !== 'ADMIN') {
      throw HttpError.forbidden('Acesso negado. Apenas administradores.')
    }

    return {}
  }
)

/**
 * - Plugin que valida se o usuário pode visualizar o recurso
 * - Administradores podem visualizar qualquer recurso (incluindo outros admins)
 * - Usuários comuns só podem visualizar seus próprios recursos
 * @param tipoRecurso - Tipo do recurso sendo acessado
 */
export const requireOwnershipOrAdminForView = (tipoRecurso: TipoRecurso) => {
  return new Elysia({
    name: `view-ownership-${tipoRecurso}`
  }).derive(async (context: AuthContext) => {
    const user = context.user
    const params = context.params

    if (!user) {
      throw HttpError.unauthorized('Usuário não autenticado')
    }

    const recursoId = params?.id
    const userId = user.id

    if (!recursoId) {
      throw HttpError.badRequest('ID do recurso não fornecido')
    }

    // Para recursos de usuário, verificar se é o próprio usuário
    if (tipoRecurso === TipoRecurso.USUARIO && recursoId === userId) {
      return {}
    }

    // Se for admin, pode visualizar qualquer recurso (incluindo outros admins)
    if (user.tipo === 'ADMIN') {
      return {}
    }

    // Verificar propriedade baseado no tipo de recurso
    const isOwner = await verifyOwnership(tipoRecurso, recursoId, userId)

    if (!isOwner) {
      throw HttpError.forbidden(
        'Você só pode visualizar seus próprios recursos.'
      )
    }

    return {}
  })
}

/**
 * - Plugin que valida se o usuário pode modificar o recurso
 * - Administradores podem modificar qualquer recurso, EXCETO outros admins
 * - Usuários comuns só podem modificar seus próprios recursos
 * @param tipoRecurso - Tipo do recurso sendo acessado
 */
export const requireOwnershipOrAdmin = (tipoRecurso: TipoRecurso) => {
  return new Elysia({
    name: `ownership-${tipoRecurso}`
  }).derive(async (context: AuthContext) => {
    const user = context.user
    const params = context.params

    if (!user) {
      throw HttpError.unauthorized('Usuário não autenticado')
    }

    const recursoId = params?.id
    const userId = user.id

    if (!recursoId) {
      throw HttpError.badRequest('ID do recurso não fornecido')
    }

    // Para recursos de usuário, verificar se é o próprio usuário
    if (tipoRecurso === TipoRecurso.USUARIO && recursoId === userId) {
      return {}
    }

    // Se for admin, verificar regras especiais
    if (user.tipo === 'ADMIN') {
      // Para operações em usuários, verificar se o alvo não é outro admin
      if (tipoRecurso === TipoRecurso.USUARIO) {
        const targetUser = await verifyUserIsAdmin(recursoId)

        if (targetUser) {
          throw HttpError.forbidden(
            'Administradores não podem modificar o perfil de outros administradores.'
          )
        }

        return {}
      }

      // Para outros recursos, admin pode tudo
      return {}
    }

    // Verificar propriedade baseado no tipo de recurso
    const isOwner = await verifyOwnership(tipoRecurso, recursoId, userId)

    if (!isOwner) {
      throw HttpError.forbidden(
        'Você só pode acessar/modificar seus próprios recursos.'
      )
    }

    return {}
  })
}

/**
 * - Plugin que valida se o usuário é proprietário do recurso
 * - NÃO permite acesso de administradores (diferente de requireOwnershipOrAdmin)
 * - Usado quando queremos garantir que apenas o dono do recurso pode acessá-lo
 * @param tipoRecurso - Tipo do recurso sendo acessado
 */
export const requireOwnershipOnly = (tipoRecurso: TipoRecurso) => {
  return new Elysia({
    name: `ownership-only-${tipoRecurso}`
  }).derive(async (context: AuthContext) => {
    const user = context.user
    const params = context.params

    if (!user) {
      throw HttpError.unauthorized('Usuário não autenticado')
    }

    const recursoId = params?.id
    const userId = user.id

    if (!recursoId) {
      throw HttpError.badRequest('ID do recurso não fornecido')
    }

    // Verificar propriedade baseado no tipo de recurso
    const isOwner = await verifyOwnership(tipoRecurso, recursoId, userId)

    if (!isOwner) {
      throw HttpError.forbidden(
        'Você só pode acessar/modificar seus próprios recursos.'
      )
    }

    return {}
  })
}

/**
 * - Plugin que verifica se o usuário pode visualizar dados específicos de outro usuário
 * - Usado para rotas como GET /imagens/usuario/:usuario_id
 * - Administradores podem ver dados de qualquer usuário, usuários comuns apenas seus próprios dados
 */
export const requireSelfOrAdmin = new Elysia({
  name: 'self-or-admin'
}).derive((context: AuthContext) => {
  const user = context.user
  const params = context.params

  if (!user) {
    throw HttpError.unauthorized('Usuário não autenticado')
  }

  const usuarioId = params?.usuario_id || params?.usuarioId
  const loggedUserId = user.id

  // Admin pode ver dados de qualquer usuário
  if (user.tipo === 'ADMIN') {
    return {}
  }

  // Usuário comum só pode ver seus próprios dados
  if (usuarioId !== loggedUserId) {
    throw HttpError.forbidden('Você só pode visualizar seus próprios dados')
  }

  return {}
})

/**
 * Verifica se o usuário é proprietário do recurso baseado no tipo
 * @param tipoRecurso - Tipo do recurso a ser verificado
 * @param recursoId - ID do recurso
 * @param userId - ID do usuário
 * @returns True se o usuário for proprietário, false caso contrário
 */
async function verifyOwnership(
  tipoRecurso: TipoRecurso,
  recursoId: string,
  userId: string
): Promise<boolean> {
  switch (tipoRecurso) {
    case TipoRecurso.USUARIO: {
      // Para usuários, o ID do recurso deve ser igual ao ID do usuário
      return recursoId === userId
    }

    case TipoRecurso.ANIMAL: {
      // Para animais, verificar se o usuário é o proprietário
      const animal = await AnimalDependencies.service.getAnimalById(recursoId)
      return animal?.usuario_id === userId
    }

    case TipoRecurso.IMAGEM: {
      // Para imagens, verificar se o usuário é o proprietário
      const imagem = await ImagemDependencies.service.getImagemById(recursoId)
      return imagem?.usuario_id === userId
    }

    case TipoRecurso.ENDERECO: {
      // Para endereços, verificar se o usuário é o proprietário
      const endereco = await EnderecoDependencies.service.getEnderecoById(
        recursoId
      )
      return endereco?.usuario_id === userId
    }

    default:
      return false
  }
}

/**
 * Verifica se um usuário é administrador
 * @param userId - ID do usuário a ser verificado
 * @returns True se o usuário for admin, false caso contrário
 */
async function verifyUserIsAdmin(userId: string): Promise<boolean> {
  const user = await UsuarioDependencies.dao.findById(userId)
  return user?.tipo === 'ADMIN'
}
