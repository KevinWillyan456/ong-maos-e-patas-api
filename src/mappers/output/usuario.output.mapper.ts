/**
 * Output Mapper para Usuario
 *
 * Responsável por converter entidades do banco em DTOs de resposta.
 * Remove dados sensíveis (senha, tokens) e formata para a API.
 *
 * Benefícios:
 * - Segurança: Remove campos sensíveis automaticamente
 * - Consistência: Garante formato uniforme nas respostas
 * - Manutenibilidade: Centraliza transformações de saída
 */

import type { UsuarioModel } from '../../../generated/prisma/models'

/**
 * Interface do DTO de resposta para Usuario
 * Define estrutura exposta pela API
 */
export interface UsuarioResponseDTO {
  id: string
  nome: string
  email: string
  telefone: string
  tipo: string
  criado_em: Date
  atualizado_em: Date
  // Nota: senha NÃO é incluída por segurança
}

/**
 * Converte entidade Usuario do banco para DTO de resposta
 * Remove dados sensíveis como senha
 *
 * @param usuario - Entidade usuario completa do banco de dados
 * @returns DTO formatado para resposta da API (sem senha)
 */
export function toUsuarioResponseDTO(
  usuario: UsuarioModel
): UsuarioResponseDTO {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    telefone: usuario.telefone,
    tipo: usuario.tipo,
    criado_em: usuario.criado_em,
    atualizado_em: usuario.atualizado_em
    // senha é intencionalmente omitida
  }
}

/**
 * Converte lista de entidades Usuario para lista de DTOs de resposta
 * Aplica transformação individual para cada usuário
 *
 * @param usuarios - Lista de entidades usuario do banco de dados
 * @returns Lista de DTOs formatados para resposta da API
 */
export function toUsuariosResponseDTO(
  usuarios: UsuarioModel[]
): UsuarioResponseDTO[] {
  return usuarios.map(toUsuarioResponseDTO)
}

/**
 * Versão pública do usuário (ainda mais limitada)
 * Útil para comentários, listagens públicas, etc.
 */
export interface UsuarioPublicDTO {
  id: string
  nome: string
  tipo: string
}

/**
 * Converte Usuario para versão pública (mínima)
 * Use quando precisar expor usuário em contextos públicos
 */
export function toUsuarioPublicDTO(usuario: UsuarioModel): UsuarioPublicDTO {
  return {
    id: usuario.id,
    nome: usuario.nome,
    tipo: usuario.tipo
  }
}
