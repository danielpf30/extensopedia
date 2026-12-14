package com.extensopedia.backend.dto;

import jakarta.validation.constraints.NotNull;

public record SolicitacaoParceriaRequest(
  @NotNull(message = "O id do projeto de extensão é obrigatório")
  Long projetoId,

  @NotNull(message = "O id da demanda é obrigatório")
  Long demandaId,

  String mensagem
) {
}
