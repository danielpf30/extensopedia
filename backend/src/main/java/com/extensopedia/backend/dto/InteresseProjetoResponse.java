package com.extensopedia.backend.dto;

import com.extensopedia.backend.domain.InteresseProjeto;

import java.time.OffsetDateTime;

public record InteresseProjetoResponse(
  Long id,
  Long projetoId,
  String projetoTitulo,
  Long escolaId,
  String escolaNome,
  String statusCodigo,
  OffsetDateTime criadoEm,
  OffsetDateTime atualizadoEm,
  OffsetDateTime respondidaEm
) {
  public static InteresseProjetoResponse fromEntity(InteresseProjeto interesse) {
    return new InteresseProjetoResponse(
      interesse.getId(),
      interesse.getProjeto().getId(),
      interesse.getProjeto().getTitulo(),
      interesse.getEscola().getId(),
      interesse.getEscola().getNome(),
      interesse.getStatusCodigo(),
      interesse.getCriadoEm(),
      interesse.getAtualizadoEm(),
      interesse.getRespondidaEm()
    );
  }
}
