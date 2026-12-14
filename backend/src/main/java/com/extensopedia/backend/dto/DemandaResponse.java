package com.extensopedia.backend.dto;

import com.extensopedia.backend.domain.Cidade;
import com.extensopedia.backend.domain.Demanda;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record DemandaResponse(
  Long id,
  Long escolaId,
  String escolaNome,
  String titulo,
  String descricao,
  Short areaId,
  String areaNome,
  Short tipoAtividadeId,
  String tipoAtividadeNome,
  String recursos,
  Integer cidadeId,
  String cidadeNome,
  String uf,
  String publicoAlvo,
  Integer quantidadePublico,
  Short prioridadeId,
  String prioridadeNome,
  LocalDate dataLimite,
  String contatoNome,
  String contatoEmail,
  String contatoTelefone,
  String statusCodigo,
  String statusNome,
  OffsetDateTime criadoEm,
  OffsetDateTime atualizadoEm
) {
  public static DemandaResponse fromEntity(Demanda demanda) {
    Cidade cidadeExecucao = demanda.getCidade() != null
      ? demanda.getCidade()
      : demanda.getEscola().getCidade();

    return new DemandaResponse(
      demanda.getId(),
      demanda.getEscola().getId(),
      demanda.getEscola().getNome(),
      demanda.getTitulo(),
      demanda.getDescricao(),
      demanda.getArea().getId(),
      demanda.getArea().getNome(),
      demanda.getTipoAtividade().getId(),
      demanda.getTipoAtividade().getNome(),
      demanda.getRecursos(),
      cidadeExecucao.getId(),
      cidadeExecucao.getNome(),
      cidadeExecucao.getEstado().getSigla(),
      demanda.getPublicoAlvo(),
      demanda.getQuantidadePublico(),
      demanda.getPrioridade().getId(),
      demanda.getPrioridade().getNome(),
      demanda.getDataLimite(),
      demanda.getContatoNome(),
      demanda.getContatoEmail(),
      demanda.getContatoTelefone(),
      demanda.getStatus().getCodigo(),
      demanda.getStatus().getNome(),
      demanda.getCriadoEm(),
      demanda.getAtualizadoEm()
    );
  }
}
