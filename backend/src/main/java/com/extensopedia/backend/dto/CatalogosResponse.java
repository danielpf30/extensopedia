package com.extensopedia.backend.dto;

import com.extensopedia.backend.domain.AreaTematica;
import com.extensopedia.backend.domain.Cidade;
import com.extensopedia.backend.domain.Prioridade;
import com.extensopedia.backend.domain.TipoAtividade;

import java.util.List;

public record CatalogosResponse(
  List<Item> areas,
  List<Item> tiposAtividade,
  List<Item> prioridades,
  List<CidadeItem> cidades
) {
  public record Item(Short id, String codigo, String nome) {}

  public record CidadeItem(Integer id, String nome, String uf) {}

  public static CatalogosResponse fromEntities(
    List<AreaTematica> areas,
    List<TipoAtividade> tiposAtividade,
    List<Prioridade> prioridades,
    List<Cidade> cidades
  ) {
    return new CatalogosResponse(
      areas.stream().map(area -> new Item(area.getId(), area.getCodigo(), area.getNome())).toList(),
      tiposAtividade.stream().map(tipo -> new Item(tipo.getId(), tipo.getCodigo(), tipo.getNome())).toList(),
      prioridades.stream().map(prioridade -> new Item(prioridade.getId(), prioridade.getCodigo(), prioridade.getNome())).toList(),
      cidades.stream().map(cidade -> new CidadeItem(cidade.getId(), cidade.getNome(), cidade.getEstado().getSigla())).toList()
    );
  }
}
