-- CreateEnum
CREATE TYPE "SolicitacaoAdocaoStatus" AS ENUM ('PENDENTE', 'APROVADA', 'RECUSADA');

-- CreateTable
CREATE TABLE "solicitacoes_adocao" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "endereco" TEXT NOT NULL,
    "experiencia_com_animais" TEXT,
    "status" "SolicitacaoAdocaoStatus" NOT NULL DEFAULT 'PENDENTE',
    "animal_id" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "solicitacoes_adocao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "solicitacoes_adocao_animal_id_idx" ON "solicitacoes_adocao"("animal_id");

-- CreateIndex
CREATE INDEX "solicitacoes_adocao_email_idx" ON "solicitacoes_adocao"("email");

-- AddForeignKey
ALTER TABLE "solicitacoes_adocao" ADD CONSTRAINT "solicitacoes_adocao_animal_id_fkey" FOREIGN KEY ("animal_id") REFERENCES "animais"("id") ON DELETE CASCADE ON UPDATE CASCADE;
