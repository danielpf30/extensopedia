package com.extensopedia.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;

public record DemandaRequest(
  @NotNull(message = "O id da escola é obrigatório")
  Long escolaId,

  @NotBlank(message = "O título da demanda é obrigatório")
  String titulo,

  @NotBlank(message = "A descrição da demanda é obrigatória")
  String descricao,

  @NotNull(message = "A área temática é obrigatória")
  Short areaId,

  @NotNull(message = "O tipo de atividade é obrigatório")
  Short tipoAtividadeId,

  String recursos,

  Integer cidadeId,

  String publicoAlvo,

  @Positive(message = "A quantidade de público deve ser maior que zero")
  Integer quantidadePublico,

  @NotNull(message = "A prioridade é obrigatória")
  Short prioridadeId,

  LocalDate dataLimite,

  String contatoNome,

  @Email(message = "O e-mail de contato informado é inválido")
  String contatoEmail,

  String contatoTelefone
) {
}
