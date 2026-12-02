/**
 * Validators - Esquemas de validação usando Zod
 * Valida os dados de entrada das requisições HTTP
 */

import { z } from 'zod'
import {
  AnimalEspecie,
  AnimalGenero,
  AnimalPorte,
  SolicitacaoAdocaoStatus,
} from '../../generated/prisma/enums'

// ========================================
// Validadores de Usuario
// ========================================
export const createUsuarioSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  email: z.email('Email inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  telefone: z.string(),
})

export const updateUsuarioSchema = createUsuarioSchema.partial()

export const usuarioIdSchema = z.object({
  id: z.uuid(),
})

// ========================================
// Validadores de Animal
// ========================================
export const createAnimalSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').optional(),
  idade: z.number().int().min(0, 'Idade deve ser positiva').optional(),
  genero: z.enum(AnimalGenero, {
    message: 'Gênero inválido',
  }),
  descricao: z.string().optional(),
  especie: z.enum(AnimalEspecie, {
    message: 'Espécie inválida',
  }),
  raca: z.string().optional(),
  porte: z
    .nativeEnum(AnimalPorte, {
      message: 'Porte inválido',
    })
    .optional(),
})

/**
 * Na edição, os campos opcionais aceitam `null` para que o administrador
 * consiga apagar uma informação já gravada (idade, porte, raça, descrição).
 */
export const updateAnimalSchema = createAnimalSchema.partial().extend({
  idade: z
    .number()
    .int()
    .min(0, 'Idade deve ser positiva')
    .nullable()
    .optional(),
  descricao: z.string().nullable().optional(),
  raca: z.string().nullable().optional(),
  porte: z
    .nativeEnum(AnimalPorte, {
      message: 'Porte inválido',
    })
    .nullable()
    .optional(),
})

export const animalIdSchema = z.object({
  id: z.uuid(),
})

// ========================================
// Validadores de Endereco
// ========================================
export const createEnderecoSchema = z.object({
  logradouro: z.string().min(3, 'Logradouro deve ter no mínimo 3 caracteres'),
  numero: z.string(),
  complemento: z.string().optional(),
  bairro: z.string().min(2, 'Bairro deve ter no mínimo 2 caracteres'),
  cidade: z.string().min(2, 'Cidade deve ter no mínimo 2 caracteres'),
  estado: z.string().length(2, 'Estado deve ter 2 caracteres (UF)'),
  cep: z.string().regex(/^\d{5}-?\d{3}$/, 'CEP inválido'),
  pais: z.string().default('Brasil'),
  usuario_id: z.uuid().optional(),
})

export const updateEnderecoSchema = createEnderecoSchema.partial()

export const enderecoIdSchema = z.object({
  id: z.uuid(),
})

// ========================================
// Validadores de Imagem
// ========================================
export const createImagemSchema = z.object({
  url: z.url('URL inválida'),
  usuario_id: z.uuid().optional(),
  animal_id: z.uuid().optional(),
})

export const updateImagemSchema = createImagemSchema.partial()

export const imagemIdSchema = z.object({
  id: z.uuid(),
})

// ========================================
// Validadores de CaracteristicaAnimal
// ========================================
export const createCaracteristicaAnimalSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  animal_id: z.uuid(),
})

export const updateCaracteristicaAnimalSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').optional(),
})

export const caracteristicaAnimalIdSchema = z.object({
  id: z.uuid(),
})

// ========================================
// Validadores de Autenticação
// ========================================
export const loginSchema = z.object({
  email: z.email('Email inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

export const registerSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  email: z.email('Email inválido'),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  telefone: z.string(),
})

// ========================================
// Validadores de query params comuns
// ========================================
export const paginationSchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
  })
  .transform((data) => ({
    page: data.page ? parseInt(data.page) : 1,
    limit: data.limit ? parseInt(data.limit) : 10,
  }))

// ========================================
// Filtros da listagem pública de adoção
// ========================================

/**
 * Faixas etárias aceitas pelo filtro público (em anos):
 * CUB = até 1 ano, ADULT = 2 a 7 anos, ELDERLY = 8 anos ou mais
 */
export const adoptQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  nome: z.string().trim().max(100).optional(),
  especie: z.enum(AnimalEspecie).optional(),
  genero: z.enum(AnimalGenero).optional(),
  porte: z.enum(AnimalPorte).optional(),
  faixa_etaria: z.enum(['CUB', 'ADULT', 'ELDERLY']).optional(),
})

export type AdoptQuery = z.infer<typeof adoptQuerySchema>

// ========================================
// Filtros da listagem administrativa de solicitações
// ========================================
export const solicitacaoAdminQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(SolicitacaoAdocaoStatus).optional(),
})

// ========================================
// Decisão do administrador sobre uma solicitação
// ========================================
export const solicitacaoDecisaoSchema = z.object({
  motivo: z
    .string()
    .trim()
    .max(500, 'O motivo deve ter no máximo 500 caracteres')
    .optional(),
})

export type SolicitacaoDecisao = z.infer<typeof solicitacaoDecisaoSchema>
