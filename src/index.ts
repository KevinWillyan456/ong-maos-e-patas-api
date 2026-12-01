import { cors } from '@elysiajs/cors'
import openapi from '@elysiajs/openapi'
import chalk from 'chalk'
import { Elysia } from 'elysia'
// import { validationErrorPlugin } from './middlewares/validationErrorMiddleware'
import {
  adoptRoutes,
  adoptSolicitacaoRoutes,
  animalRoutes,
  authRoutes,
  caracteristicaAnimalRoutes,
  enderecoRoutes,
  imagemRoutes,
  usuarioRoutes,
} from './routes'
import { HandleError, HttpError } from './utils/HandleError'

const PORT = process.env.PORT ? Number(process.env.PORT) : 5555

/**
 * Cria e configura a aplicação Elysia
 */
const app = new Elysia({
  // Configura normalização de erros
  normalize: true,
})
  // Habilita CORS para permitir requisições do frontend
  .use(
    cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    }),
  )
  // // Plugin de validação deve vir PRIMEIRO
  // .use(validationErrorPlugin)

  .use(
    openapi({
      documentation: {
        info: {
          title: 'ONG Mãos e Patas API',
          description: 'API para gerenciamento de adoção de animais',
          version: '1.0.0',
        },
      },
    }),
  )

  // Registra error customizado para type safety
  .error({
    HTTP_ERROR: HttpError,
    VALIDATION: Error,
  })

  // Middleware para log de requisições
  .onRequest(({ request }) => {
    const url = new URL(request.url)
    console.log(
      chalk.blue('📨'),
      chalk.bold(request.method),
      chalk.gray(url.pathname),
    )
  })

  // Middleware de tratamento de erros global
  .onError(({ code, error, set }) => {
    // Trata erro customizado HttpError
    if (code === 'HTTP_ERROR') {
      return error.toResponse()
    }

    // Trata erro de rota não encontrada (built-in do Elysia)
    if (code === 'NOT_FOUND') {
      set.status = 404
      return {
        success: false,
        error: 'Rota não encontrada',
      }
    }

    // Trata erros de parsing de JSON
    if (code === 'PARSE') {
      console.error(
        chalk.yellow.bold('⚠️  PARSE:'),
        chalk.red('Erro ao processar requisição'),
      )

      set.status = 400
      return {
        success: false,
        error: 'JSON inválido',
        details: 'O corpo da requisição não está em um formato JSON válido',
      }
    }

    // Trata erros de validação do Elysia/Zod
    if (code === 'VALIDATION') {
      console.error(
        chalk.yellow.bold('⚠️  VALIDAÇÃO:'),
        chalk.red('Erro de validação'),
      )

      interface ValidationIssue {
        path?: string | string[]
        message?: string
        code?: string
        received?: string
        expected?: string
        type?: string
        minimum?: number
        maximum?: number
        validation?: string
        options?: string[]
      }

      interface ValidationError {
        all?: ValidationIssue[]
      }

      // Elysia coloca os problemas em error.all
      const validationError = error as ValidationError
      const formatted = (validationError.all || []).map(
        (issue: ValidationIssue) => {
          const campo = Array.isArray(issue.path)
            ? issue.path.join('.')
            : String(issue.path || 'body')

          let mensagem = issue.message || 'Erro de validação'

          // Verifica se é erro de body vazio ou não-JSON (root level)
          if (campo === 'root' || campo === 'body') {
            if (
              issue.message?.includes('expected object, received undefined')
            ) {
              mensagem =
                'Corpo da requisição obrigatório. Envie um JSON válido com Content-Type: application/json'
            } else if (issue.message?.includes('Invalid input')) {
              mensagem =
                'Formato inválido. Envie um JSON válido com Content-Type: application/json'
            }
          }

          // Traduz mensagens específicas do Zod
          if (issue.code === 'invalid_type') {
            if (issue.received === 'undefined') {
              mensagem = 'Campo obrigatório'
            } else if (issue.expected && issue.received) {
              mensagem = `Esperado ${issue.expected}, recebeu ${issue.received}`
            }
          } else if (issue.code === 'too_small') {
            if (issue.type === 'string') {
              mensagem = `Mínimo ${issue.minimum} caracteres`
            } else if (issue.type === 'number') {
              mensagem = `Valor mínimo: ${issue.minimum}`
            } else if (issue.type === 'array') {
              mensagem = `Mínimo ${issue.minimum} itens`
            }
          } else if (issue.code === 'too_big') {
            if (issue.type === 'string') {
              mensagem = `Máximo ${issue.maximum} caracteres`
            } else if (issue.type === 'number') {
              mensagem = `Valor máximo: ${issue.maximum}`
            } else if (issue.type === 'array') {
              mensagem = `Máximo ${issue.maximum} itens`
            }
          } else if (issue.code === 'invalid_string') {
            if (issue.validation === 'email') {
              mensagem = 'E-mail inválido'
            } else if (issue.validation === 'url') {
              mensagem = 'URL inválida'
            } else if (issue.validation === 'uuid') {
              mensagem = 'UUID inválido'
            }
          } else if (issue.code === 'invalid_enum_value') {
            const opcoes = issue.options?.join(', ') || ''
            mensagem = `Valor inválido${opcoes ? `. Opções: ${opcoes}` : ''}`
          }

          console.error(
            chalk.gray('  └─'),
            chalk.cyan(campo + ':'),
            chalk.yellow(mensagem),
          )

          return {
            campo,
            mensagem,
          }
        },
      )

      set.status = 422
      return {
        success: false,
        error: 'Erro de validação',
        details: formatted,
        fields: formatted.map((e) => e.campo),
      }
    }

    // Usa o HandleError para tratar todos os outros erros
    const errorResponse = HandleError.handle(error)
    set.status = errorResponse.status
    return errorResponse.body
  })

  // Rota de health check
  .get('/health', () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  }))

  // Registra todas as rotas da aplicação
  .use(adoptRoutes) // Rotas públicas
  .use(adoptSolicitacaoRoutes) // Rotas autenticadas do adotante
  .use(authRoutes)
  .use(usuarioRoutes)
  .use(animalRoutes)
  .use(caracteristicaAnimalRoutes)
  .use(enderecoRoutes)
  .use(imagemRoutes)

  // Inicia o servidor
  .listen(PORT)

// Log de inicialização
console.log(
  chalk.green(
    '🦊 Servidor rodando em: ' +
      chalk.underline(`http://${app.server?.hostname}:${app.server?.port}`),
  ),
)
console.log(
  '📝 Documentação disponível em: ' +
    chalk.underline(
      `http://${app.server?.hostname}:${app.server?.port}/openapi`,
    ),
)
console.log(chalk.gray('Pressione Ctrl+C para parar o servidor'))

console.log('')
console.log('💡 Dica: Execute "bun run migrate" para criar o banco')
