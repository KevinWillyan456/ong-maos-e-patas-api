-- Correção de dados: pedidos que ficaram abertos para animais que já foram
-- adotados (antes da regra de indisponibilidade) passam a CANCELADA
UPDATE "solicitacoes_adocao" AS s
SET
  "status" = 'CANCELADA',
  "cancelado_em" = COALESCE(s."cancelado_em", CURRENT_TIMESTAMP),
  "motivo" = COALESCE(
    s."motivo",
    'Animal adotado por outro adotante; a solicitação foi encerrada automaticamente.'
  ),
  "decidido_em" = COALESCE(s."decidido_em", CURRENT_TIMESTAMP)
FROM "animais" AS a
WHERE s."animal_id" = a."id"
  AND a."adotado_em" IS NOT NULL
  AND s."status" = 'PENDENTE';
