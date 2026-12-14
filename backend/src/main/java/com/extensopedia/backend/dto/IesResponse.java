package com.extensopedia.backend.dto;

import com.extensopedia.backend.domain.Ies;

public record IesResponse(
  Long id,
  String nome,
  String sigla,
  String cidade,
  String uf,
  String endereco,
  String site,
  String contatoEmail,
  String contatoTelefone
) {
  public static IesResponse fromEntity(Ies ies) {
    return new IesResponse(
      ies.getId(),
      ies.getNome(),
      ies.getSigla(),
      ies.getCidade().getNome(),
      ies.getCidade().getEstado().getSigla(),
      ies.getEndereco(),
      ies.getSite(),
      ies.getContatoEmail(),
      ies.getContatoTelefone()
    );
  }
}
