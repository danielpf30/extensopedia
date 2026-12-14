package com.extensopedia.backend.service;

import com.extensopedia.backend.dto.CatalogosResponse;
import com.extensopedia.backend.repository.AreaTematicaRepository;
import com.extensopedia.backend.repository.CidadeRepository;
import com.extensopedia.backend.repository.PrioridadeRepository;
import com.extensopedia.backend.repository.TipoAtividadeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogoService {

  private final AreaTematicaRepository areaTematicaRepository;
  private final TipoAtividadeRepository tipoAtividadeRepository;
  private final PrioridadeRepository prioridadeRepository;
  private final CidadeRepository cidadeRepository;

  public CatalogoService(
    AreaTematicaRepository areaTematicaRepository,
    TipoAtividadeRepository tipoAtividadeRepository,
    PrioridadeRepository prioridadeRepository,
    CidadeRepository cidadeRepository
  ) {
    this.areaTematicaRepository = areaTematicaRepository;
    this.tipoAtividadeRepository = tipoAtividadeRepository;
    this.prioridadeRepository = prioridadeRepository;
    this.cidadeRepository = cidadeRepository;
  }

  @Transactional(readOnly = true)
  public CatalogosResponse listar() {
    return CatalogosResponse.fromEntities(
      areaTematicaRepository.findAll().stream().filter(area -> Boolean.TRUE.equals(area.getAtivo())).toList(),
      tipoAtividadeRepository.findAll().stream().filter(tipo -> Boolean.TRUE.equals(tipo.getAtivo())).toList(),
      prioridadeRepository.findAll().stream().filter(prioridade -> Boolean.TRUE.equals(prioridade.getAtivo())).toList(),
      cidadeRepository.findAll()
    );
  }
}
