package com.extensopedia.backend.service;

import com.extensopedia.backend.domain.Demanda;
import com.extensopedia.backend.domain.ProjetoExtensao;
import com.extensopedia.backend.domain.SolicitacaoParceria;
import com.extensopedia.backend.domain.StatusSolicitacao;
import com.extensopedia.backend.dto.SolicitacaoParceriaRequest;
import com.extensopedia.backend.dto.SolicitacaoParceriaResponse;
import com.extensopedia.backend.dto.SolicitacaoStatusRequest;
import com.extensopedia.backend.repository.DemandaRepository;
import com.extensopedia.backend.repository.ProjetoExtensaoRepository;
import com.extensopedia.backend.repository.SolicitacaoParceriaRepository;
import com.extensopedia.backend.repository.StatusSolicitacaoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
public class SolicitacaoParceriaService {

  private final SolicitacaoParceriaRepository solicitacaoRepository;
  private final ProjetoExtensaoRepository projetoRepository;
  private final DemandaRepository demandaRepository;
  private final StatusSolicitacaoRepository statusSolicitacaoRepository;

  public SolicitacaoParceriaService(
    SolicitacaoParceriaRepository solicitacaoRepository,
    ProjetoExtensaoRepository projetoRepository,
    DemandaRepository demandaRepository,
    StatusSolicitacaoRepository statusSolicitacaoRepository
  ) {
    this.solicitacaoRepository = solicitacaoRepository;
    this.projetoRepository = projetoRepository;
    this.demandaRepository = demandaRepository;
    this.statusSolicitacaoRepository = statusSolicitacaoRepository;
  }

  @Transactional(readOnly = true)
  public List<SolicitacaoParceriaResponse> listar(Long escolaId) {
    List<SolicitacaoParceria> solicitacoes = (escolaId != null)
      ? solicitacaoRepository.findByDemandaEscolaIdOrderByCriadoEmDesc(escolaId)
      : solicitacaoRepository.findAllByOrderByCriadoEmDesc();

    return solicitacoes.stream()
      .map(SolicitacaoParceriaResponse::fromEntity)
      .toList();
  }

  @Transactional(readOnly = true)
  public SolicitacaoParceriaResponse buscarPorId(Long id) {
    return solicitacaoRepository.findById(id)
      .map(SolicitacaoParceriaResponse::fromEntity)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Solicitação de parceria não encontrada com id: " + id
      ));
  }

  @Transactional
  public SolicitacaoParceriaResponse criar(SolicitacaoParceriaRequest request) {
    if (solicitacaoRepository.existsByProjetoIdAndDemandaId(request.projetoId(), request.demandaId())) {
      throw new ResponseStatusException(
        HttpStatus.CONFLICT, "Já existe uma solicitação de parceria entre este projeto e esta demanda"
      );
    }

    ProjetoExtensao projeto = projetoRepository.findById(request.projetoId())
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Projeto de extensão não encontrado com id: " + request.projetoId()
      ));

    Demanda demanda = demandaRepository.findById(request.demandaId())
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Demanda não encontrada com id: " + request.demandaId()
      ));

    StatusSolicitacao statusInicial = statusSolicitacaoRepository.findByCodigoIgnoreCase("PENDENTE")
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.INTERNAL_SERVER_ERROR, "Status inicial PENDENTE não cadastrado no banco"
      ));

    SolicitacaoParceria solicitacao = new SolicitacaoParceria();
    solicitacao.setProjeto(projeto);
    solicitacao.setDemanda(demanda);
    solicitacao.setMensagem(request.mensagem());
    solicitacao.setStatus(statusInicial);

    SolicitacaoParceria salva = solicitacaoRepository.save(solicitacao);
    return SolicitacaoParceriaResponse.fromEntity(salva);
  }

  @Transactional
  public SolicitacaoParceriaResponse responder(Long id, SolicitacaoStatusRequest request) {
    String codigoNormalizado = request.statusCodigo().trim().toUpperCase();

    if (!codigoNormalizado.equals("ACEITA") && !codigoNormalizado.equals("RECUSADA")) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Status inválido. Informe ACEITA ou RECUSADA"
      );
    }

    SolicitacaoParceria solicitacao = solicitacaoRepository.findById(id)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Solicitação de parceria não encontrada com id: " + id
      ));

    if (!solicitacao.getStatus().getCodigo().equalsIgnoreCase("PENDENTE")) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST, "Esta solicitação já foi respondida anteriormente"
      );
    }

    StatusSolicitacao novoStatus = statusSolicitacaoRepository.findByCodigoIgnoreCase(codigoNormalizado)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.INTERNAL_SERVER_ERROR, "Status " + codigoNormalizado + " não cadastrado no banco"
      ));

    solicitacao.setStatus(novoStatus);
    solicitacao.setRespondidaEm(OffsetDateTime.now(ZoneOffset.UTC));

    SolicitacaoParceria atualizada = solicitacaoRepository.save(solicitacao);
    return SolicitacaoParceriaResponse.fromEntity(atualizada);
  }
}
