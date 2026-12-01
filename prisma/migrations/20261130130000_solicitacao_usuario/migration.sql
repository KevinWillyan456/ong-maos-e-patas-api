-- Limpa as solicitações antigas, criadas antes de exigir conta para adotar
DELETE FROM "solicitacoes_adocao";

-- DropIndex
DROP INDEX "solicitacoes_adocao_email_idx";

-- AlterTable
ALTER TABLE "solicitacoes_adocao" ADD COLUMN "usuario_id" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "solicitacoes_adocao_usuario_id_idx" ON "solicitacoes_adocao"("usuario_id");

-- AddForeignKey
ALTER TABLE "solicitacoes_adocao" ADD CONSTRAINT "solicitacoes_adocao_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
