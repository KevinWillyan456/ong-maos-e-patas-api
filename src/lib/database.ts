/**
 * Database Connection - Instância única do Prisma Client
 * Usa padrão Singleton para evitar múltiplas conexões
 */

import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../generated/prisma/client'

// Declara a variável global para usar em desenvolvimento (hot reload)
declare global {
  var prisma: PrismaClient | undefined
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
})

// Cria Prisma Client
export const prisma = global.prisma || new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma
}
