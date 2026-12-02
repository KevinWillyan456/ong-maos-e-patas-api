-- DropForeignKey
ALTER TABLE "solicitacoes_adocao" DROP CONSTRAINT "solicitacoes_adocao_usuario_id_fkey";

-- AlterTable
ALTER TABLE "solicitacoes_adocao" ALTER COLUMN "usuario_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "solicitacoes_adocao" ADD CONSTRAINT "solicitacoes_adocao_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
