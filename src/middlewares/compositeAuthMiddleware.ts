import { Elysia } from 'elysia'
import { TipoRecurso } from '../enums/TipoRecurso'
import { authPlugin } from './authMiddleware'
import {
  requireAdmin,
  requireOwnershipOrAdmin,
  requireOwnershipOrAdminForView,
  requireRole,
  requireSelfOrAdmin
} from './authorizationMiddleware'

/**
 * - Módulo de middlewares compostos para autenticação e autorização
 * - Combina múltiplos middlewares em configurações pré-definidas para diferentes cenários
 * - Facilita o uso consistente de validações e autorizações em toda a aplicação
 */

/**
 * - Plugin para operações que requerem apenas autenticação
 * - Uso: Criar recursos próprios, visualizar perfil próprio
 */
export const authenticated = () => new Elysia().use(authPlugin)

/**
 * - Plugin para operações que podem ser feitas com ou sem autenticação
 * - Uso: Listar recursos públicos, visualizar detalhes públicos
 */
export const optionallyAuthenticated = () => new Elysia()

/**
 * - Plugin para operações administrativas
 * - Uso: Gerenciar sistema, acessar dados de todos os usuários
 */
export const adminOnly = () => new Elysia().use(authPlugin).use(requireAdmin)

/**
 * - Plugin para operações específicas de usuários comuns
 * - Uso: Funcionalidades exclusivas de usuários não-admin
 */
export const userOnly = () =>
  new Elysia().use(authPlugin).use(requireRole(['ADOTANTE']))

/**
 * Conjunto de middlewares pré-configurados para operações específicas por tipo de recurso
 * Cada conjunto inclui as validações e autorizações apropriadas para o contexto
 */

/**
 * - Middlewares para operações de USUÁRIO
 * - Incluem validações específicas para gerenciamento de perfis de usuário
 */
export const usuarioOperations = {
  /** GET /usuarios - Apenas admins podem listar todos os usuários */
  list: () => adminOnly(),

  /** GET /usuarios/:id - Usuário pode ver a si mesmo, admin pode ver qualquer um (inclusive outros admins) */
  view: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdminForView(TipoRecurso.USUARIO)),

  /** PUT /usuarios/:id - Usuário pode editar a si mesmo, admin pode editar qualquer um (exceto outros admins) */
  update: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.USUARIO)),

  /** DELETE /usuarios/:id - Usuário pode deletar a si mesmo, admin pode deletar qualquer um (exceto outros admins) */
  delete: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.USUARIO)),

  /** POST /usuarios - Registro público (não requer autenticação) */
  create: () => new Elysia(),

  /** POST /usuarios/admin - Apenas admins podem criar outros admins */
  createAdmin: () => adminOnly(),

  /** GET /usuarios/email/:email - Apenas admins podem buscar por email */
  findByEmail: () => adminOnly()
}

/**
 * - Middlewares para operações de ANIMAL
 * - Incluem validações específicas para gerenciamento de animais
 */
export const animalOperations = {
  /** GET /animais - Requer autenticação para listar */
  list: () => authenticated(),

  /** GET /animais/:id - Requer autenticação para visualizar */
  view: () => authenticated(),

  /** POST /animais - Usuários autenticados podem criar animais */
  create: () => authenticated(),

  /** PATCH /animais/:id - Apenas o dono ou admin podem editar */
  update: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.ANIMAL)),

  /** DELETE /animais/:id - Apenas o dono ou admin podem deletar */
  delete: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.ANIMAL)),

  /** GET /animais/usuario/:usuario_id - Apenas o próprio usuário ou admin */
  findByUser: () => new Elysia().use(authPlugin).use(requireSelfOrAdmin)
}

/**
 * - Middlewares para operações de ENDEREÇO
 * - Incluem validações específicas para gerenciamento de endereços
 */
export const enderecoOperations = {
  /** GET /enderecos - Apenas admins podem listar todos */
  list: () => adminOnly(),

  /** GET /enderecos/:id - Apenas o dono ou admin podem visualizar */
  view: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdminForView(TipoRecurso.ENDERECO)),

  /** POST /enderecos - Usuários autenticados podem criar endereços */
  create: () => authenticated(),

  /** PATCH /enderecos/:id - Apenas o dono ou admin podem editar */
  update: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.ENDERECO)),

  /** DELETE /enderecos/:id - Apenas o dono ou admin podem deletar */
  delete: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.ENDERECO)),

  /** GET /enderecos/usuario/:usuario_id - Apenas o próprio usuário ou admin */
  findByUser: () => new Elysia().use(authPlugin).use(requireSelfOrAdmin)
}

/**
 * - Middlewares para operações de IMAGEM
 * - Incluem validações específicas para gerenciamento de imagens
 */
export const imagemOperations = {
  /** GET /imagens - Requer autenticação para listar */
  list: () => authenticated(),

  /** GET /imagens/:id - Requer autenticação para visualizar */
  view: () => authenticated(),

  /** POST /imagens - Usuários autenticados podem criar imagens */
  create: () => authenticated(),

  /** PATCH /imagens/:id - Apenas o dono ou admin podem editar */
  update: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.IMAGEM)),

  /** DELETE /imagens/:id - Apenas o dono ou admin podem deletar */
  delete: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.IMAGEM)),

  /** GET /imagens/usuario/:usuario_id - Apenas o próprio usuário ou admin */
  findByUser: () => new Elysia().use(authPlugin).use(requireSelfOrAdmin),

  /** GET /imagens/animal/:animal_id - Requer autenticação */
  findByAnimal: () => authenticated()
}

/**
 * - Middlewares para operações de CARACTERÍSTICA DE ANIMAL
 * - Incluem validações específicas para gerenciamento de características
 */
export const caracteristicaOperations = {
  /** GET /caracteristicas - Requer autenticação para listar */
  list: () => authenticated(),

  /** GET /caracteristicas/:id - Requer autenticação para visualizar */
  view: () => authenticated(),

  /** POST /caracteristicas - Usuários autenticados podem criar características */
  create: () => authenticated(),

  /** PATCH /caracteristicas/:id - Apenas dono do animal ou admin podem editar */
  update: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.CARACTERISTICA_ANIMAL)),

  /** DELETE /caracteristicas/:id - Apenas dono do animal ou admin podem deletar */
  delete: () =>
    new Elysia()
      .use(authPlugin)
      .use(requireOwnershipOrAdmin(TipoRecurso.CARACTERISTICA_ANIMAL)),

  /** GET /caracteristicas/animal/:animal_id - Requer autenticação */
  findByAnimal: () => authenticated()
}

/**
 * - Middlewares para operações de AUTENTICAÇÃO
 * - Incluem validações específicas para login e validação de tokens
 */
export const authOperations = {
  /** POST /auth/login - Público pode fazer login */
  login: () => new Elysia(),

  /** POST /auth/register - Público pode se registrar */
  register: () => new Elysia(),

  /** GET /auth/me - Usuário autenticado pode ver seus dados */
  me: () => authenticated()
}

/**
 * - Middlewares para operações públicas de adoção
 * - Rotas acessíveis sem autenticação
 */
export const adoptOperations = {
  /** GET /adopt - Público pode listar animais disponíveis para adoção */
  list: () => optionallyAuthenticated()
}
