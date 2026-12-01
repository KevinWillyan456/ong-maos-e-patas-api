/**
 * Auth Service
 * Serviço responsável pela lógica de autenticação
 */

import type { UsuarioUncheckedCreateInput } from '../../generated/prisma/models'
import { UsuarioRepository } from '../repositories'
import { generateToken, hashPassword, verifyPassword } from '../utils/auth'
import { HttpError } from '../utils/HandleError'

export class AuthService {
  private usuarioRepository: UsuarioRepository

  constructor() {
    this.usuarioRepository = new UsuarioRepository()
  }

  /**
   * Registra novo usuário
   * @param data - Dados do usuário
   * @returns Usuário criado (sem senha) e token JWT
   */
  async register(data: UsuarioUncheckedCreateInput) {
    // O cadastro público nunca define o perfil: ignora qualquer `tipo`
    // enviado pelo cliente e cria sempre um adotante
    const { tipo: _tipo, ...dados } = data
    const normalizedData = {
      ...dados,
      tipo: 'ADOTANTE' as const,
      email: dados.email.toLowerCase().trim(),
    }

    // Verifica se email já existe
    const existingUser = await this.usuarioRepository.findByEmail(
      normalizedData.email,
    )
    if (existingUser) {
      throw HttpError.conflict('Email já cadastrado')
    }

    // Hash da senha
    const hashedPassword = await hashPassword(normalizedData.senha)

    // Cria usuário
    const usuario = await this.usuarioRepository.create({
      ...normalizedData,
      senha: hashedPassword,
    })

    // Gera token
    const token = generateToken({
      id: usuario.id,
      email: usuario.email,
      tipo: usuario.tipo,
    })

    // Remove senha do retorno
    const { senha: _senha, ...usuarioSemSenha } = usuario

    return {
      usuario: usuarioSemSenha,
      token,
    }
  }

  /**
   * Autentica usuário
   * @param email - Email do usuário
   * @param senha - Senha do usuário
   * @returns Usuário (sem senha) e token JWT
   */
  async login(email: string, senha: string) {
    // Normaliza email
    const normalizedEmail = email.toLowerCase().trim()

    // Busca usuário
    const usuario = await this.usuarioRepository.findByEmail(normalizedEmail)
    if (!usuario) {
      throw HttpError.unauthorized('Email ou senha inválidos')
    }

    // Verifica senha
    const senhaValida = await verifyPassword(senha, usuario.senha)
    if (!senhaValida) {
      throw HttpError.unauthorized('Email ou senha inválidos')
    }

    // Gera token
    const token = generateToken({
      id: usuario.id,
      email: usuario.email,
      tipo: usuario.tipo,
    })

    // Remove senha do retorno
    const { senha: _, ...usuarioSemSenha } = usuario

    return {
      usuario: usuarioSemSenha,
      token,
    }
  }

  /**
   * Busca usuário pelo ID do token JWT
   * @param userId - ID do usuário
   * @returns Usuário (sem senha)
   */
  async getAuthenticatedUser(userId: string) {
    const usuario = await this.usuarioRepository.findById(userId)
    if (!usuario) {
      throw HttpError.notFound('Usuário não encontrado')
    }

    // Remove senha do retorno
    const { senha: _senha2, ...usuarioSemSenha } = usuario

    return usuarioSemSenha
  }
}
