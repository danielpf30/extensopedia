package com.extensopedia.backend.dto;

import com.extensopedia.backend.domain.AtualizacaoProjeto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record AtualizacaoProjetoResponse(
  Long id,
  Long projetoId,
  String projetoTitulo,
  UUID projetoImagemCapaId,
  Long iesId,
  String iesNome,
  String autorNome,
  String texto,
  UUID imagemId,
  OffsetDateTime criadoEm
) {
  public static AtualizacaoProjetoResponse fromEntity(AtualizacaoProjeto atualizacao) {
    return new AtualizacaoProjetoResponse(
      atualizacao.getId(),
      atualizacao.getProjeto().getId(),
      atualizacao.getProjeto().getTitulo(),
      atualizacao.getProjeto().getImagemCapaId(),
      atualizacao.getProjeto().getIes().getId(),
      atualizacao.getProjeto().getIes().getNome(),
      atualizacao.getAutorNome(),
      atualizacao.getTexto(),
      atualizacao.getImagemId(),
      atualizacao.getCriadoEm()
    );
  }
}
