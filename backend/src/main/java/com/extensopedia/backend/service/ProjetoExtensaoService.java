package com.extensopedia.backend.service;

import com.extensopedia.backend.domain.*;
import com.extensopedia.backend.dto.ProjetoExtensaoRequest;
import com.extensopedia.backend.dto.ProjetoExtensaoResponse;
import com.extensopedia.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProjetoExtensaoService {

  private final ProjetoExtensaoRepository projetoExtensaoRepository;
  private final IesRepository iesRepository;
  private final AreaTematicaRepository areaTematicaRepository;
  private final TipoAtividadeRepository tipoAtividadeRepository;
  private final StatusProjetoRepository statusProjetoRepository;
  private final CidadeRepository cidadeRepository;

  public ProjetoExtensaoService(
    ProjetoExtensaoRepository projetoExtensaoRepository,
    IesRepository iesRepository,
    AreaTematicaRepository areaTematicaRepository,
    TipoAtividadeRepository tipoAtividadeRepository,
    StatusProjetoRepository statusProjetoRepository,
    CidadeRepository cidadeRepository
  ) {
    this.projetoExtensaoRepository = projetoExtensaoRepository;
    this.iesRepository = iesRepository;
    this.areaTematicaRepository = areaTematicaRepository;
    this.tipoAtividadeRepository = tipoAtividadeRepository;
    this.statusProjetoRepository = statusProjetoRepository;
    this.cidadeRepository = cidadeRepository;
  }

  @Transactional(readOnly = true)
  public List<ProjetoExtensaoResponse> listarTodos() {
    return projetoExtensaoRepository.findAllByOrderByCriadoEmDesc()
      .stream()
      .map(ProjetoExtensaoResponse::fromEntity)
      .toList();
  }

  @Transactional(readOnly = true)
  public ProjetoExtensaoResponse buscarPorId(Long id) {
    return projetoExtensaoRepository.findById(id)
      .map(ProjetoExtensaoResponse::fromEntity)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Projeto de extensão não encontrado com id: " + id
      ));
  }

  @Transactional
  public ProjetoExtensaoResponse criar(ProjetoExtensaoRequest request) {
    if (request.dataInicio() != null && request.dataFim() != null
      && request.dataFim().isBefore(request.dataInicio())) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "A data de término não pode ser anterior à data de início"
      );
    }

    Ies ies = iesRepository.findById(request.iesId())
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "IES não encontrada com id: " + request.iesId()
      ));

    AreaTematica area = areaTematicaRepository.findById(request.areaId())
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Área temática não encontrada com id: " + request.areaId()
      ));

    TipoAtividade tipoAtividade = tipoAtividadeRepository.findById(request.tipoAtividadeId())
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Tipo de atividade não encontrado com id: " + request.tipoAtividadeId()
      ));

    StatusProjeto statusInicial = statusProjetoRepository.findByCodigoIgnoreCase("ABERTO")
      .or(() -> statusProjetoRepository.findByCodigoIgnoreCase("ATIVO"))
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.INTERNAL_SERVER_ERROR, "Status inicial de projeto não cadastrado no banco"
      ));

    Cidade cidade = null;
    if (request.cidadeId() != null) {
      cidade = cidadeRepository.findById(request.cidadeId())
        .orElseThrow(() -> new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Cidade não encontrada com id: " + request.cidadeId()
        ));
    }

    ProjetoExtensao projeto = new ProjetoExtensao();
    projeto.setIes(ies);
    projeto.setTitulo(request.titulo().trim());
    projeto.setDescricao(request.descricao().trim());
    projeto.setArea(area);
    projeto.setTipoAtividade(tipoAtividade);
    projeto.setObjetivos(request.objetivos());
    projeto.setPublicoAlvo(request.publicoAlvo());
    projeto.setVagasEscolas(request.vagasEscolas());
    projeto.setCidade(cidade);
    projeto.setDataInicio(request.dataInicio());
    projeto.setDataFim(request.dataFim());
    projeto.setCoordenadorNome(request.coordenadorNome().trim());
    projeto.setCoordenadorEmail(request.coordenadorEmail());
    projeto.setCoordenadorTelefone(request.coordenadorTelefone());
    projeto.setStatus(statusInicial);

    ProjetoExtensao salvo = projetoExtensaoRepository.save(projeto);
    return ProjetoExtensaoResponse.fromEntity(salvo);
  }
}
