package com.extensopedia.backend.dto;

import com.extensopedia.backend.domain.Escola;

public record EscolaResponse(
  Long id,
  String nome,
  String inep,
  String endereco,
  String cidade,
  String uf,
  String urlGoogleMaps,
  String tipoEscola,
  String dependenciaAdministrativa,
  Integer numeroAlunos,
  String site,
  String contatoEmail,
  String contatoTelefone
) {
  public static EscolaResponse fromEntity(Escola escola) {
    return new EscolaResponse(
      escola.getId(),
      escola.getNome(),
      escola.getInep(),
      escola.getEndereco(),
      escola.getCidade().getNome(),
      escola.getCidade().getEstado().getSigla(),
      escola.getUrlGoogleMaps(),
      escola.getTipoEscola().getNome(),
      escola.getDependencia().getNome(),
      escola.getNumeroAlunos(),
      escola.getSite(),
      escola.getContatoEmail(),
      escola.getContatoTelefone()
    );
  }
}
