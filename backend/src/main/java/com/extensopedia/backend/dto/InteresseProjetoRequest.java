package com.extensopedia.backend.dto;

import jakarta.validation.constraints.NotNull;

public record InteresseProjetoRequest(
  @NotNull(message = "O id da escola é obrigatório")
  Long escolaId
) { }
