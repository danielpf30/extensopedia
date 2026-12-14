package com.extensopedia.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;

public record ProjetoExtensaoRequest(
  @NotNull(message = "O id da IES é obrigatório")
  Long iesId,

  @NotBlank(message = "O título do projeto é obrigatório")
  String titulo,

  @NotBlank(message = "A descrição do projeto é obrigatória")
  String descricao,

  @NotNull(message = "A área temática é obrigatória")
  Short areaId,

  @NotNull(message = "O tipo de atividade é obrigatório")
  Short tipoAtividadeId,

  String objetivos,

  String publicoAlvo,

  @Positive(message = "A quantidade de vagas para escolas deve ser maior que zero")
  Integer vagasEscolas,

  Integer cidadeId,

  LocalDate dataInicio,

  LocalDate dataFim,

  @NotBlank(message = "O nome do coordenador é obrigatório")
  String coordenadorNome,

  @Email(message = "O e-mail do coordenador informado é inválido")
  String coordenadorEmail,

  String coordenadorTelefone
) {
}
