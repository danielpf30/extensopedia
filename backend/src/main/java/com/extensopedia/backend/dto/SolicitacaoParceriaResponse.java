package com.extensopedia.backend.dto;

import com.extensopedia.backend.domain.SolicitacaoParceria;

import java.time.OffsetDateTime;

public record SolicitacaoParceriaResponse(
  Long id,
  Long projetoId,
  String projetoTitulo,
  Long iesId,
  String iesNome,
  Long demandaId,
  String demandaTitulo,
  Long escolaId,
  String escolaNome,
  String mensagem,
  String statusCodigo,
  String statusNome,
  OffsetDateTime respondidaEm,
  OffsetDateTime criadoEm,
  OffsetDateTime atualizadoEm
) {
  public static SolicitacaoParceriaResponse fromEntity(SolicitacaoParceria solicitacao) {
    return new SolicitacaoParceriaResponse(
      solicitacao.getId(),
      solicitacao.getProjeto().getId(),
      solicitacao.getProjeto().getTitulo(),
      solicitacao.getProjeto().getIes().getId(),
      solicitacao.getProjeto().getIes().getNome(),
      solicitacao.getDemanda().getId(),
      solicitacao.getDemanda().getTitulo(),
      solicitacao.getDemanda().getEscola().getId(),
      solicitacao.getDemanda().getEscola().getNome(),
      solicitacao.getMensagem(),
      solicitacao.getStatus().getCodigo(),
      solicitacao.getStatus().getNome(),
      solicitacao.getRespondidaEm(),
      solicitacao.getCriadoEm(),
      solicitacao.getAtualizadoEm()
    );
  }
}
