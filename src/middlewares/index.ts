/**
 * Barrel export para todos os middlewares
 * Facilita imports centralizados
 *
 * Não existe mais um módulo de middlewares "compostos": plugins usados com
 * `.use()` não aplicam seus hooks às rotas do pai, então os guards são
 * registrados diretamente em `beforeHandle` de cada rota.
 */

export * from './authMiddleware'
export * from './authorizationMiddleware'
