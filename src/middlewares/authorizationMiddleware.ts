import type { UsuarioTipo } from '../../generated/prisma/enums'
import {
  AnimalDependencies,
  EnderecoDependencies,
  ImagemDependencies,
  UsuarioDependencies,
} from '../dependencies'
import { TipoRecurso } from '../enums/TipoRecurso'
import { HttpError } from '../utils/HandleError'
import type { Guard } from './authMiddleware'

/**
 * Módulo de guards de autorização
 *
 * Todos os guards são funções prontas para `beforeHandle` de uma rota
 * (ou de `.guard`). Registre-os na própria rota para que o hook não vaze
 * para as rotas seguintes nem deixe de valer por estar dentro de um plugin.
 */

/**
 * Guard que requer roles específicos
 * @param rolesPermitidos - Roles que podem acessar o recurso
 */
export const requireRole = (rolesPermitidos: UsuarioTipo[]): Guard => {
  return ({ user }) => {
    if (!user) {
      throw HttpError.unauthorized('Usuário não autenticado')
    }

    if (!rolesPermitidos.includes(user.tipo)) {
      throw HttpError.forbidden('Acesso negado. Permissões insuficientes.')
    }
  }
}

/**
 * Guard que requer que o usuário seja administrador
 * Atalho para requireRole(['ADMIN'])
 */
export const requireAdmin: Guard = ({ user }) => {
  if (!user) {
    throw HttpError.unauthorized('Usuário não autenticado')
  }

  if (user.tipo !== 'ADMIN') {
    throw HttpError.forbidden('Acesso negado. Apenas administradores.')
  }
}

/**
 * Valida se o usuário pode visualizar o recurso
 * - Administradores podem visualizar qualquer recurso (incluindo outros admins)
 * - Usuários comuns só podem visualizar seus próprios recursos
 */
export const requireOwnershipOrAdminForView = (
  tipoRecurso: TipoRecurso,
): Guard => {
  return async ({ user, params }) => {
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
      return
    }

    // Se for admin, pode visualizar qualquer recurso (incluindo outros admins)
    if (user.tipo === 'ADMIN') {
      return
    }

    // Verificar propriedade baseado no tipo de recurso
    const isOwner = await verifyOwnership(tipoRecurso, recursoId, userId)

    if (!isOwner) {
      throw HttpError.forbidden(
        'Você só pode visualizar seus próprios recursos.',
      )
    }
  }
}

/**
 * Valida se o usuário pode modificar o recurso
 * - Administradores podem modificar qualquer recurso, EXCETO outros admins
 * - Usuários comuns só podem modificar seus próprios recursos
 */
export const requireOwnershipOrAdmin = (tipoRecurso: TipoRecurso): Guard => {
  return async ({ user, params }) => {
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
      return
    }

    // Se for admin, verificar regras especiais
    if (user.tipo === 'ADMIN') {
      // Para operações em usuários, verificar se o alvo não é outro admin
      if (tipoRecurso === TipoRecurso.USUARIO) {
        const targetUser = await verifyUserIsAdmin(recursoId)

        if (targetUser) {
          throw HttpError.forbidden(
            'Administradores não podem modificar o perfil de outros administradores.',
          )
        }

        return
      }

      // Para outros recursos, admin pode tudo
      return
    }

    // Verificar propriedade baseado no tipo de recurso
    const isOwner = await verifyOwnership(tipoRecurso, recursoId, userId)

    if (!isOwner) {
      throw HttpError.forbidden(
        'Você só pode acessar/modificar seus próprios recursos.',
      )
    }
  }
}

/**
 * Valida se o usuário é proprietário do recurso
 * NÃO permite acesso de administradores (diferente de requireOwnershipOrAdmin)
 */
export const requireOwnershipOnly = (tipoRecurso: TipoRecurso): Guard => {
  return async ({ user, params }) => {
    if (!user) {
      throw HttpError.unauthorized('Usuário não autenticado')
    }

    const recursoId = params?.id
    const userId = user.id

    if (!recursoId) {
      throw HttpError.badRequest('ID do recurso não fornecido')
    }

    const isOwner = await verifyOwnership(tipoRecurso, recursoId, userId)

    if (!isOwner) {
      throw HttpError.forbidden(
        'Você só pode acessar/modificar seus próprios recursos.',
      )
    }
  }
}

/**
 * Verifica se o usuário pode acessar dados de outro usuário
 * - Administradores podem ver dados de qualquer usuário
 * - Usuários comuns apenas seus próprios dados
 */
export const requireSelfOrAdmin: Guard = ({ user, params }) => {
  if (!user) {
    throw HttpError.unauthorized('Usuário não autenticado')
  }

  const usuarioId = params?.usuario_id || params?.usuarioId

  // Admin pode ver dados de qualquer usuário
  if (user.tipo === 'ADMIN') {
    return
  }

  // Usuário comum só pode ver seus próprios dados
  if (usuarioId !== user.id) {
    throw HttpError.forbidden('Você só pode visualizar seus próprios dados')
  }
}

/**
 * Verifica se o usuário é proprietário do recurso baseado no tipo
 */
async function verifyOwnership(
  tipoRecurso: TipoRecurso,
  recursoId: string,
  userId: string,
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
      const endereco =
        await EnderecoDependencies.service.getEnderecoById(recursoId)
      return endereco?.usuario_id === userId
    }

    default:
      return false
  }
}

/**
 * Verifica se um usuário é administrador
 */
async function verifyUserIsAdmin(userId: string): Promise<boolean> {
  const user = await UsuarioDependencies.dao.findById(userId)
  return user?.tipo === 'ADMIN'
}
