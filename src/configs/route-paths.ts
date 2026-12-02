export const ROUTES = {
  /** Rotas de autenticação */
  AUTH: '/auth',

  /** Rotas de usuários */
  USUARIOS: '/usuarios',

  /** Rotas de animais */
  ANIMAIS: '/animais',

  /** Rotas de características de animais */
  CARACTERISTICAS: '/caracteristicas',

  /** Rotas de endereços */
  ENDERECOS: '/enderecos',

  /** Rotas de imagens */
  IMAGENS: '/imagens',

  /** Rota pública de adoção */
  ADOPT: '/adopt',

  /** Health check */
  HEALTH: '/health',
} as const

/**
 * Sub-rotas para cada recurso
 * Útil para construir URLs completas
 */
export const SUB_ROUTES = {
  USUARIOS: {
    LIST: '/',
    BY_ID: '/:id',
    CHECK_EMAIL: '/check-email/:email',
  },
  ANIMAIS: {
    LIST: '/',
    BY_ID: '/:id',
  },
  CARACTERISTICAS: {
    LIST: '/',
    BY_ID: '/:id',
    BY_ANIMAL: '/animal/:animal_id',
  },
  ENDERECOS: {
    LIST: '/',
    BY_ID: '/:id',
    BY_USUARIO: '/usuario/:usuario_id',
  },
  IMAGENS: {
    LIST: '/',
    BY_ID: '/:id',
    BY_USUARIO: '/usuario/:usuario_id',
    BY_ANIMAL: '/animal/:animal_id',
  },
  ADOPT: {
    LIST: '/',
    BY_ID: '/:id',
    SOLICITACOES: '/solicitacoes',
    SOLICITACAO: '/:id/solicitacao',
    MINHAS_SOLICITACOES: '/solicitacoes/minhas',
    CANCELAR_SOLICITACAO: '/solicitacoes/:id/cancelar',
    APROVAR_SOLICITACAO: '/solicitacoes/:id/aprovar',
    RECUSAR_SOLICITACAO: '/solicitacoes/:id/recusar',
  },
} as const
