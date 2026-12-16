package com.extensopedia.backend.service;

import com.extensopedia.backend.domain.Escola;
import com.extensopedia.backend.domain.InteresseProjeto;
import com.extensopedia.backend.domain.ProjetoExtensao;
import com.extensopedia.backend.dto.InteresseProjetoResponse;
import com.extensopedia.backend.repository.EscolaRepository;
import com.extensopedia.backend.repository.InteresseProjetoRepository;
import com.extensopedia.backend.repository.ProjetoExtensaoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
public class InteresseProjetoService {

  private final InteresseProjetoRepository interesseRepository;
  private final ProjetoExtensaoRepository projetoRepository;
  private final EscolaRepository escolaRepository;

  public InteresseProjetoService(
    InteresseProjetoRepository interesseRepository,
    ProjetoExtensaoRepository projetoRepository,
    EscolaRepository escolaRepository
  ) {
    this.interesseRepository = interesseRepository;
    this.projetoRepository = projetoRepository;
    this.escolaRepository = escolaRepository;
  }

  @Transactional(readOnly = true)
  public List<InteresseProjetoResponse> listar(Long projetoId, Long escolaId) {
    verificarProjeto(projetoId);
    List<InteresseProjeto> interesses = escolaId == null
      ? interesseRepository.findAllByProjetoIdOrderByCriadoEmDesc(projetoId)
      : interesseRepository.findAllByProjetoIdAndEscolaIdOrderByCriadoEmDesc(projetoId, escolaId);
    return interesses.stream().map(InteresseProjetoResponse::fromEntity).toList();
  }

  @Transactional
  public InteresseProjetoResponse criar(Long projetoId, Long escolaId) {
    ProjetoExtensao projeto = verificarProjeto(projetoId);
    Escola escola = escolaRepository.findById(escolaId)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Escola não encontrada com id: " + escolaId
      ));
    if (interesseRepository.existsByProjetoIdAndEscolaId(projetoId, escolaId)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Esta escola já manifestou interesse neste projeto.");
    }

    InteresseProjeto interesse = new InteresseProjeto();
    interesse.setProjeto(projeto);
    interesse.setEscola(escola);
    interesse.setStatusCodigo("PENDENTE");
    return InteresseProjetoResponse.fromEntity(interesseRepository.saveAndFlush(interesse));
  }

  @Transactional
  public InteresseProjetoResponse responder(Long projetoId, Long interesseId, String statusCodigo) {
    InteresseProjeto interesse = interesseRepository.findByIdAndProjetoId(interesseId, projetoId)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Manifestação de interesse não encontrada."
      ));
    if (!"PENDENTE".equals(interesse.getStatusCodigo())) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Esta manifestação já foi respondida.");
    }

    interesse.setStatusCodigo(statusCodigo);
    interesse.setRespondidaEm(OffsetDateTime.now(ZoneOffset.UTC));
    return InteresseProjetoResponse.fromEntity(interesse);
  }

  private ProjetoExtensao verificarProjeto(Long projetoId) {
    return projetoRepository.findById(projetoId)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Projeto de extensão não encontrado com id: " + projetoId
      ));
  }
}
