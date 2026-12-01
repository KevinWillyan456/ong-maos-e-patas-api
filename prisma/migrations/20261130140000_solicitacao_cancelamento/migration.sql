-- AlterEnum
ALTER TYPE "SolicitacaoAdocaoStatus" ADD VALUE IF NOT EXISTS 'CANCELADA';

-- AlterTable
ALTER TABLE "solicitacoes_adocao" ADD COLUMN "cancelado_em" TIMESTAMP(3);
