-- AlterTable
ALTER TABLE "animais" ADD COLUMN "adotado_em" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "solicitacoes_adocao" ADD COLUMN "motivo" TEXT,
ADD COLUMN "decidido_por_id" TEXT,
ADD COLUMN "decidido_em" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "solicitacoes_adocao_decidido_por_id_idx" ON "solicitacoes_adocao"("decidido_por_id");

-- AddForeignKey
ALTER TABLE "solicitacoes_adocao" ADD CONSTRAINT "solicitacoes_adocao_decidido_por_id_fkey" FOREIGN KEY ("decidido_por_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Backfill: animais que já têm adoção aprovada passam a ficar indisponíveis
UPDATE "animais" AS a
SET "adotado_em" = s."atualizado_em"
FROM "solicitacoes_adocao" AS s
WHERE s."animal_id" = a."id" AND s."status" = 'APROVADA';
