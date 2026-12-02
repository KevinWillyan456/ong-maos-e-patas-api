-- DropForeignKey
ALTER TABLE "enderecos" DROP CONSTRAINT "enderecos_usuario_id_fkey";

-- AddForeignKey
ALTER TABLE "enderecos" ADD CONSTRAINT "enderecos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
