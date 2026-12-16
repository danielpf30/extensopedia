package com.extensopedia.backend.dto;

import com.extensopedia.backend.domain.Cidade;
import com.extensopedia.backend.domain.ProjetoExtensao;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ProjetoExtensaoResponse(
  Long id,
  Long iesId,
  String iesNome,
  String iesSigla,
  String titulo,
  String descricao,
  Short areaId,
  String areaNome,
  Short tipoAtividadeId,
  String tipoAtividadeNome,
  String objetivos,
  String metodologia,
  String equipeResponsavel,
  String recursosDisponiveis,
  String publicoAlvo,
  Integer vagasEscolas,
  Integer cidadeId,
  String cidadeNome,
  String uf,
  LocalDate dataInicio,
  LocalDate dataFim,
  String coordenadorNome,
  String coordenadorEmail,
  String coordenadorTelefone,
  UUID imagemCapaId,
  String statusCodigo,
  String statusNome,
  OffsetDateTime criadoEm,
  OffsetDateTime atualizadoEm
) {
  public static ProjetoExtensaoResponse fromEntity(ProjetoExtensao projeto) {
    Cidade cidadeAtuacao = projeto.getCidade() != null
      ? projeto.getCidade()
      : projeto.getIes().getCidade();

    return new ProjetoExtensaoResponse(
      projeto.getId(),
      projeto.getIes().getId(),
      projeto.getIes().getNome(),
      projeto.getIes().getSigla(),
      projeto.getTitulo(),
      projeto.getDescricao(),
      projeto.getArea().getId(),
      projeto.getArea().getNome(),
      projeto.getTipoAtividade().getId(),
      projeto.getTipoAtividade().getNome(),
      projeto.getObjetivos(),
      projeto.getMetodologia(),
      projeto.getEquipeResponsavel(),
      projeto.getRecursosDisponiveis(),
      projeto.getPublicoAlvo(),
      projeto.getVagasEscolas(),
      cidadeAtuacao.getId(),
      cidadeAtuacao.getNome(),
      cidadeAtuacao.getEstado().getSigla(),
      projeto.getDataInicio(),
      projeto.getDataFim(),
      projeto.getCoordenadorNome(),
      projeto.getCoordenadorEmail(),
      projeto.getCoordenadorTelefone(),
      projeto.getImagemCapaId(),
      projeto.getStatus().getCodigo(),
      projeto.getStatus().getNome(),
      projeto.getCriadoEm(),
      projeto.getAtualizadoEm()
    );
  }
}
