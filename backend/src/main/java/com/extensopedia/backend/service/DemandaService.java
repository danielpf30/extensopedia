package com.extensopedia.backend.service;

import com.extensopedia.backend.domain.*;
import com.extensopedia.backend.dto.DemandaRequest;
import com.extensopedia.backend.dto.DemandaResponse;
import com.extensopedia.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DemandaService {

  private final DemandaRepository demandaRepository;
  private final EscolaRepository escolaRepository;
  private final AreaTematicaRepository areaTematicaRepository;
  private final TipoAtividadeRepository tipoAtividadeRepository;
  private final PrioridadeRepository prioridadeRepository;
  private final StatusDemandaRepository statusDemandaRepository;
  private final CidadeRepository cidadeRepository;

  public DemandaService(
    DemandaRepository demandaRepository,
    EscolaRepository escolaRepository,
    AreaTematicaRepository areaTematicaRepository,
    TipoAtividadeRepository tipoAtividadeRepository,
    PrioridadeRepository prioridadeRepository,
    StatusDemandaRepository statusDemandaRepository,
    CidadeRepository cidadeRepository
  ) {
    this.demandaRepository = demandaRepository;
    this.escolaRepository = escolaRepository;
    this.areaTematicaRepository = areaTematicaRepository;
    this.tipoAtividadeRepository = tipoAtividadeRepository;
    this.prioridadeRepository = prioridadeRepository;
    this.statusDemandaRepository = statusDemandaRepository;
    this.cidadeRepository = cidadeRepository;
  }

  @Transactional(readOnly = true)
  public List<DemandaResponse> listar(Short areaId, Integer cidadeId) {
    return demandaRepository.buscarComFiltros(areaId, cidadeId)
      .stream()
      .map(DemandaResponse::fromEntity)
      .toList();
  }

  @Transactional(readOnly = true)
  public DemandaResponse buscarPorId(Long id) {
    return demandaRepository.findById(id)
      .map(DemandaResponse::fromEntity)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Demanda não encontrada com id: " + id
      ));
  }

  @Transactional
  public DemandaResponse criar(DemandaRequest request) {
    Escola escola = escolaRepository.findById(request.escolaId())
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Escola não encontrada com id: " + request.escolaId()
      ));

    AreaTematica area = areaTematicaRepository.findById(request.areaId())
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Área temática não encontrada com id: " + request.areaId()
      ));

    TipoAtividade tipoAtividade = tipoAtividadeRepository.findById(request.tipoAtividadeId())
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Tipo de atividade não encontrado com id: " + request.tipoAtividadeId()
      ));

    Prioridade prioridade = prioridadeRepository.findById(request.prioridadeId())
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Prioridade não encontrada com id: " + request.prioridadeId()
      ));

    StatusDemanda statusInicial = statusDemandaRepository.findByCodigoIgnoreCase("PENDENTE")
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.INTERNAL_SERVER_ERROR, "Status inicial PENDENTE não cadastrado no banco"
      ));

    Cidade cidade = null;
    if (request.cidadeId() != null) {
      cidade = cidadeRepository.findById(request.cidadeId())
        .orElseThrow(() -> new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Cidade não encontrada com id: " + request.cidadeId()
        ));
    }

    Demanda demanda = new Demanda();
    demanda.setEscola(escola);
    demanda.setTitulo(request.titulo().trim());
    demanda.setDescricao(request.descricao().trim());
    demanda.setArea(area);
    demanda.setTipoAtividade(tipoAtividade);
    demanda.setRecursos(request.recursos());
    demanda.setCidade(cidade);
    demanda.setPublicoAlvo(request.publicoAlvo());
    demanda.setQuantidadePublico(request.quantidadePublico());
    demanda.setPrioridade(prioridade);
    demanda.setDataLimite(request.dataLimite());
    demanda.setContatoNome(request.contatoNome());
    demanda.setContatoEmail(request.contatoEmail());
    demanda.setContatoTelefone(request.contatoTelefone());
    demanda.setStatus(statusInicial);

    Demanda salva = demandaRepository.save(demanda);
    return DemandaResponse.fromEntity(salva);
  }
}
