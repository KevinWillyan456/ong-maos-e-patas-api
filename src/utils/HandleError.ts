import chalk from 'chalk'
import type { ZodError } from 'zod'
import { HttpStatusCode } from '../enums/HttpStatusCode'

/**
 * Interface para issues do Zod
 */
interface ZodIssue {
  path: PropertyKey[]
  code: string
  message: string
  expected?: string
  received?: string
  type?: string
  minimum?: number | bigint
  maximum?: number | bigint
  validation?: string
  format?: string
  options?: unknown[]
}

/**
 * Interface que define a estrutura de resposta para erros da API
 */
export interface ErrorResponse {
  /** Sempre false para indicar falha na operação */
  success: false
  /** Mensagem de erro principal */
  error: string
  /** Detalhes adicionais sobre o erro (opcional) */
  details?: string | Record<string, unknown> | Array<Record<string, unknown>>
  /** Campo(s) que causaram o erro */
  fields?: string[]
}

/**
 * Interface para erros específicos do Prisma ORM
 * Estende Error com propriedades específicas do Prisma
 */
interface PrismaError extends Error {
  /** Código de erro do Prisma (ex: P2002, P2025) */
  code?: string
  /** Metadados adicionais sobre o erro */
  meta?: {
    /** Campos que causaram o erro */
    target?: string[]
    /** Causa raiz do erro */
    cause?: string
    /** Nome do campo específico */
    field_name?: string
    /** Nome da tabela/modelo */
    model_name?: string
  }
}

/**
 * Classe de erro HTTP customizada para Elysia
 * Permite lançar erros com status code e mensagem específicos
 *
 * Implementa o padrão recomendado do Elysia:
 * - `status`: status code HTTP que será usado automaticamente
 * - `toResponse()`: método que define a resposta enviada ao cliente
 */
export class HttpError extends Error {
  /** Status code HTTP que será usado pelo Elysia */
  public status: number

  constructor(statusCode: number, message: string, public details?: unknown) {
    super(message)
    this.name = 'HttpError'
    this.status = statusCode
  }

  /**
   * Método usado pelo Elysia para converter o erro em resposta HTTP
   * Este método é chamado automaticamente quando o erro é lançado
   */
  toResponse(): ErrorResponse {
    const response: ErrorResponse = {
      success: false,
      error: this.message
    }

    if (this.details !== undefined) {
      response.details = this.details as
        | string
        | Record<string, unknown>
        | Array<Record<string, unknown>>
    }

    return response
  }

  /** Erro 400 - Bad Request */
  static badRequest(message: string, details?: unknown) {
    return new HttpError(HttpStatusCode.BAD_REQUEST, message, details)
  }

  /** Erro 401 - Unauthorized */
  static unauthorized(message = 'Não autorizado') {
    return new HttpError(HttpStatusCode.UNAUTHORIZED, message)
  }

  /** Erro 403 - Forbidden */
  static forbidden(message = 'Acesso negado') {
    return new HttpError(HttpStatusCode.FORBIDDEN, message)
  }

  /** Erro 404 - Not Found */
  static notFound(message = 'Recurso não encontrado') {
    return new HttpError(HttpStatusCode.NOT_FOUND, message)
  }

  /** Erro 409 - Conflict */
  static conflict(message: string, details?: unknown) {
    return new HttpError(HttpStatusCode.CONFLICT, message, details)
  }

  /** Erro 422 - Unprocessable Entity */
  static unprocessableEntity(message: string, details?: unknown) {
    return new HttpError(HttpStatusCode.UNPROCESSABLE_ENTITY, message, details)
  }

  /** Erro 500 - Internal Server Error */
  static internal(message = 'Erro interno do servidor') {
    return new HttpError(HttpStatusCode.INTERNAL_SERVER_ERROR, message)
  }
}

/**
 * Classe utilitária para tratamento centralizado de erros da aplicação
 * Compatível com Elysia - retorna objetos de erro com status code
 * Fornece métodos especializados para diferentes tipos de erro
 * Inclui logging colorido e respostas padronizadas
 */
export class HandleError {
  /**
   * Método principal para tratamento de erros compatível com Elysia
   * Identifica o tipo de erro e retorna resposta formatada com status
   * @param {unknown} err - Erro a ser tratado
   * @returns {{ status: number; body: ErrorResponse }} Resposta formatada com status code
   */
  public static handle(err: unknown): {
    status: number
    body: ErrorResponse
  } {
    if (!err) {
      console.error(
        chalk.red.bold('❌ ERRO INESPERADO:'),
        chalk.gray('Nenhum erro fornecido')
      )
      return {
        status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        body: {
          success: false,
          error: 'Erro interno do servidor'
        }
      }
    }

    if (this.isZodError(err)) {
      return this.handleZodError(err)
    }

    if (this.isPrismaError(err)) {
      return this.handlePrismaError(err)
    }

    if (err instanceof HttpError) {
      return this.handleHttpError(err)
    }

    return this.handleGenericError(err)
  }

  /**
   * Verifica se o erro é um erro de validação Zod
   * @param {unknown} err - Erro a ser verificado
   * @returns {boolean} True se for erro Zod
   */
  private static isZodError(err: unknown): err is ZodError {
    return (
      typeof err === 'object' &&
      err !== null &&
      'name' in err &&
      err.name === 'ZodError' &&
      'issues' in err
    )
  }

  /**
   * Verifica se o erro é um erro específico do Prisma ORM
   * @param {unknown} err - Erro a ser verificado
   * @returns {boolean} True se for erro Prisma
   */
  private static isPrismaError(err: unknown): err is PrismaError {
    return (
      err instanceof Error &&
      'code' in err &&
      typeof (err as PrismaError).code === 'string' &&
      ((err as PrismaError).code?.startsWith('P') ?? false)
    )
  }

  /**
   * Traduz mensagens de erro do Zod para português
   */
  private static translateZodMessage(code: string, message: string): string {
    const translations: Record<string, string> = {
      invalid_type: 'Tipo de dado inválido',
      invalid_string: 'Texto inválido',
      too_small: 'Valor muito pequeno ou curto',
      too_big: 'Valor muito grande ou longo',
      invalid_enum_value: 'Valor não permitido',
      invalid_date: 'Data inválida',
      invalid_literal: 'Valor literal inválido',
      unrecognized_keys: 'Chaves não reconhecidas',
      invalid_union: 'Valor não corresponde a nenhuma opção válida',
      invalid_arguments: 'Argumentos inválidos',
      invalid_return_type: 'Tipo de retorno inválido',
      invalid_email: 'E-mail inválido',
      invalid_url: 'URL inválida',
      invalid_uuid: 'UUID inválido'
    }

    return translations[code] || message
  }

  /**
   * Formata mensagem de erro do Zod de forma legível
   */
  private static formatZodIssue(issue: ZodIssue): {
    campo: string
    mensagem: string
    valor_recebido?: unknown
  } {
    const campo = issue.path.length > 0 ? issue.path.join('.') : 'body'
    let mensagem = this.translateZodMessage(issue.code, issue.message)

    // Mensagens específicas por tipo de erro
    switch (issue.code) {
      case 'invalid_type':
        if (issue.expected && issue.received) {
          mensagem = `Esperado ${issue.expected}, mas recebeu ${issue.received}`
        }
        break
      case 'too_small':
        if (issue.type === 'string') {
          mensagem = `Deve ter no mínimo ${issue.minimum} caracteres`
        } else if (issue.type === 'number') {
          mensagem = `Deve ser no mínimo ${issue.minimum}`
        } else if (issue.type === 'array') {
          mensagem = `Deve ter no mínimo ${issue.minimum} itens`
        }
        break
      case 'too_big':
        if (issue.type === 'string') {
          mensagem = `Deve ter no máximo ${issue.maximum} caracteres`
        } else if (issue.type === 'number') {
          mensagem = `Deve ser no máximo ${issue.maximum}`
        } else if (issue.type === 'array') {
          mensagem = `Deve ter no máximo ${issue.maximum} itens`
        }
        break
      case 'invalid_format':
        if (issue.format === 'email') {
          mensagem = 'E-mail inválido'
        } else if (issue.format === 'url') {
          mensagem = 'URL inválida'
        } else if (issue.format === 'uuid') {
          mensagem = 'UUID inválido'
        }
        break
    }

    return {
      campo,
      mensagem,
      valor_recebido: issue.received
    }
  }

  /**
   * Trata erros de validação Zod convertendo-os em respostas legíveis
   * @param {ZodError} zodErr - Erro de validação Zod
   * @returns Resposta HTTP formatada com detalhes dos erros
   */
  private static handleZodError(zodErr: ZodError): {
    status: number
    body: ErrorResponse
  } {
    console.error(
      chalk.yellow.bold('⚠️  VALIDAÇÃO:'),
      chalk.red('Erro de validação Zod')
    )

    const errosFormatados = zodErr.issues.map((issue) =>
      this.formatZodIssue(issue)
    )

    // Log detalhado dos erros
    errosFormatados.forEach((erro) => {
      console.error(
        chalk.gray('  └─'),
        chalk.cyan(erro.campo + ':'),
        chalk.yellow(erro.mensagem)
      )
    })

    return {
      status: HttpStatusCode.BAD_REQUEST,
      body: {
        success: false,
        error: 'Erro de validação',
        details: errosFormatados,
        fields: errosFormatados.map((e) => e.campo)
      }
    }
  }

  /**
   * Trata erros específicos do Prisma ORM baseado nos códigos de erro
   * Converte códigos Prisma em mensagens de erro compreensíveis
   * @param {PrismaError} prismaErr - Erro do Prisma ORM
   * @returns Resposta HTTP formatada
   */
  private static handlePrismaError(prismaErr: PrismaError): {
    status: number
    body: ErrorResponse
  } {
    const code = prismaErr.code || 'UNKNOWN'

    switch (code) {
      case 'P2002':
        console.error(
          chalk.red.bold('🔁 DUPLICAÇÃO:'),
          chalk.cyan('P2002'),
          chalk.yellow(prismaErr.message)
        )
        const target = prismaErr.meta?.target || []
        return {
          status: HttpStatusCode.CONFLICT,
          body: {
            success: false,
            error: 'Recurso já existe',
            details: `Já existe um registro com ${
              target.length > 0 ? target.join(', ') : 'estes dados'
            }`,
            fields: target
          }
        }

      case 'P2025':
        console.error(
          chalk.red.bold('🔍 NÃO ENCONTRADO:'),
          chalk.cyan('P2025'),
          chalk.yellow(prismaErr.message)
        )
        return {
          status: HttpStatusCode.NOT_FOUND,
          body: {
            success: false,
            error: 'Registro não encontrado',
            details:
              'O registro solicitado não foi encontrado no banco de dados'
          }
        }

      case 'P2003':
        console.error(
          chalk.red.bold('🔗 RELACIONAMENTO:'),
          chalk.cyan('P2003'),
          chalk.yellow(prismaErr.message)
        )
        return {
          status: HttpStatusCode.BAD_REQUEST,
          body: {
            success: false,
            error: 'Erro de relacionamento',
            details:
              'O recurso relacionado não existe ou não pode ser vinculado'
          }
        }

      case 'P2021':
        console.error(
          chalk.red.bold('🗄️  TABELA:'),
          chalk.cyan('P2021'),
          chalk.yellow(prismaErr.message)
        )
        return {
          status: HttpStatusCode.INTERNAL_SERVER_ERROR,
          body: {
            success: false,
            error: 'Erro interno do servidor',
            details: 'Estrutura do banco de dados inválida'
          }
        }

      case 'P2000':
        console.error(
          chalk.red.bold('📏 TAMANHO:'),
          chalk.cyan('P2000'),
          chalk.yellow(prismaErr.message)
        )
        return {
          status: HttpStatusCode.BAD_REQUEST,
          body: {
            success: false,
            error: 'Dados inválidos',
            details: 'Um ou mais campos excedem o tamanho máximo permitido'
          }
        }

      case 'P2006':
        console.error(
          chalk.red.bold('❌ VALOR INVÁLIDO:'),
          chalk.cyan('P2006'),
          chalk.yellow(prismaErr.message)
        )
        return {
          status: HttpStatusCode.BAD_REQUEST,
          body: {
            success: false,
            error: 'Dados inválidos',
            details: 'Valor fornecido é inválido para o campo especificado'
          }
        }

      default:
        console.error(
          chalk.red.bold('🗃️  PRISMA ERROR:'),
          chalk.cyan(code),
          chalk.yellow(prismaErr.message)
        )
        return {
          status: HttpStatusCode.INTERNAL_SERVER_ERROR,
          body: {
            success: false,
            error: 'Erro interno do servidor',
            details: 'Erro na operação do banco de dados'
          }
        }
    }
  }

  /**
   * Trata erros HTTP customizados da aplicação
   * @param {HttpError} httpErr - Erro HTTP customizado
   * @returns Resposta HTTP formatada
   */
  private static handleHttpError(httpErr: HttpError): {
    status: number
    body: ErrorResponse
  } {
    const isClientError = httpErr.status >= 400 && httpErr.status < 500

    if (isClientError) {
      console.error(
        chalk.yellow.bold('⚠️  ERRO DO CLIENTE:'),
        chalk.red(httpErr.message),
        chalk.gray('Status:'),
        chalk.magenta(httpErr.status.toString())
      )
    } else {
      console.error(
        chalk.red.bold('💥 ERRO DO SERVIDOR:'),
        chalk.red(httpErr.message),
        chalk.gray('Status:'),
        chalk.magenta(httpErr.status.toString())
      )
    }

    const response: ErrorResponse = {
      success: false,
      error: httpErr.message || 'Erro inesperado'
    }

    if (httpErr.details) {
      response.details = httpErr.details as
        | string
        | Record<string, unknown>
        | Array<Record<string, unknown>>
    }

    return {
      status: httpErr.status || HttpStatusCode.BAD_REQUEST,
      body: response
    }
  }

  /**
   * Trata erros genéricos não identificados pelos outros handlers
   * @param {unknown} err - Erro genérico não categorizado
   * @returns Resposta HTTP formatada
   */
  private static handleGenericError(err: unknown): {
    status: number
    body: ErrorResponse
  } {
    console.error(chalk.red.bold('🚨 ERRO GENÉRICO:'))
    console.error(err)

    const message =
      err instanceof Error ? err.message : 'Erro interno do servidor'

    return {
      status: HttpStatusCode.INTERNAL_SERVER_ERROR,
      body: {
        success: false,
        error: message
      }
    }
  }
}
