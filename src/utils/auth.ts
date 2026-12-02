/**
 * Utilit\u00e1rios de Autentica\u00e7\u00e3o
 * Fun\u00e7\u00f5es para hash de senha e gerenciamento de JWT
 */

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// Configura\u00e7\u00f5es
const SEGREDO_PADRAO = 'change-this-secret-in-production'
const JWT_SECRET = process.env.JWT_SECRET || SEGREDO_PADRAO

// Com o segredo padrão qualquer pessoa forja um token de admin: em produção o
// processo recusa subir, em desenvolvimento apenas avisa.
if (JWT_SECRET === SEGREDO_PADRAO) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'JWT_SECRET não configurado. Defina um segredo único antes de subir em produção.',
    )
  }

  console.warn(
    '⚠️  JWT_SECRET não configurado: usando o segredo padrão do código. Configure um valor único no .env.',
  )
}
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'
const BCRYPT_ROUNDS = 10

/**
 * Interface do payload do JWT
 */
export interface JWTPayload {
  id: string
  email: string
  tipo: string
}

/**
 * Hash de senha usando bcrypt
 * @param senha - Senha em texto plano
 * @returns Senha criptografada
 */
export async function hashPassword(senha: string): Promise<string> {
  return bcrypt.hash(senha, BCRYPT_ROUNDS)
}

/**
 * Verifica se senha corresponde ao hash
 * @param senha - Senha em texto plano
 * @param hash - Hash armazenado
 * @returns true se senha \u00e9 v\u00e1lida
 */
export async function verifyPassword(
  senha: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(senha, hash)
}

/**
 * Gera token JWT
 * @param payload - Dados do usuário
 * @returns Token JWT assinado
 */
export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  } as jwt.SignOptions)
}

/**
 * Verifica e decodifica token JWT
 * @param token - Token JWT
 * @returns Payload decodificado
 * @throws Error se token inv\u00e1lido
 */
export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch {
    throw new Error('Token inválido ou expirado')
  }
}

/**
 * Extrai token do header Authorization
 * @param authHeader - Header Authorization
 * @returns Token ou null
 */
export function extractTokenFromHeader(
  authHeader: string | null,
): string | null {
  if (!authHeader) return null

  // Formato esperado: "Bearer <token>"
  const parts = authHeader.split(' ')
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null

  return parts[1] || null
}
