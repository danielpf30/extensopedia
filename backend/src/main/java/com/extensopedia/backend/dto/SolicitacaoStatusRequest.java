package com.extensopedia.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record SolicitacaoStatusRequest(
  @NotBlank(message = "O novo status é obrigatório (ACEITA ou RECUSADA)")
  String statusCodigo
) {
}
