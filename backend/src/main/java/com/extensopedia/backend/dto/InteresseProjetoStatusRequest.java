package com.extensopedia.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record InteresseProjetoStatusRequest(
  @NotBlank(message = "O status é obrigatório")
  @Pattern(regexp = "ACEITA|RECUSADA", message = "O status deve ser ACEITA ou RECUSADA")
  String statusCodigo
) { }
