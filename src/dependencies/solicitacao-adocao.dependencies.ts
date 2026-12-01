/**
 * Dependencies Container para o módulo SolicitacaoAdocao
 *
 * Centraliza as instâncias relacionadas às solicitações de adoção.
 */

import { SolicitacaoAdocaoController } from '../controllers/solicitacao-adocao.controller'
import { SolicitacaoAdocaoService } from '../services/solicitacao-adocao.service'

const solicitacaoAdocaoService = new SolicitacaoAdocaoService()
const solicitacaoAdocaoController = new SolicitacaoAdocaoController(
  solicitacaoAdocaoService,
)

export const SolicitacaoAdocaoDependencies = {
  /** Controlador responsável pelo tratamento das requisições HTTP */
  controller: solicitacaoAdocaoController,
  /** Serviço responsável pelas regras de negócio */
  service: solicitacaoAdocaoService,
} as const
