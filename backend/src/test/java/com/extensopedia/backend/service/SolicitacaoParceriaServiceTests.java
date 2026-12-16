package com.extensopedia.backend.service;

import com.extensopedia.backend.domain.*;
import com.extensopedia.backend.dto.SolicitacaoParceriaRequest;
import com.extensopedia.backend.dto.SolicitacaoStatusRequest;
import com.extensopedia.backend.repository.DemandaRepository;
import com.extensopedia.backend.repository.ProjetoExtensaoRepository;
import com.extensopedia.backend.repository.SolicitacaoParceriaRepository;
import com.extensopedia.backend.repository.StatusSolicitacaoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SolicitacaoParceriaServiceTests {

  @Mock
  private SolicitacaoParceriaRepository solicitacaoRepository;
  @Mock
  private ProjetoExtensaoRepository projetoRepository;
  @Mock
  private DemandaRepository demandaRepository;
  @Mock
  private StatusSolicitacaoRepository statusSolicitacaoRepository;

  @InjectMocks
  private SolicitacaoParceriaService service;

  @Test
  void criarRejeitaSolicitacaoDuplicada() {
    when(solicitacaoRepository.existsByProjetoIdAndDemandaId(10L, 20L)).thenReturn(true);

    ResponseStatusException exception = assertThrows(ResponseStatusException.class,
      () -> service.criar(new SolicitacaoParceriaRequest(10L, 20L, "Mensagem")));

    assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
    verifyNoInteractions(projetoRepository, demandaRepository, statusSolicitacaoRepository);
  }

  @Test
  void criarRejeitaProjetoInexistente() {
    when(solicitacaoRepository.existsByProjetoIdAndDemandaId(10L, 20L)).thenReturn(false);
    when(projetoRepository.findById(10L)).thenReturn(Optional.empty());

    ResponseStatusException exception = assertThrows(ResponseStatusException.class,
      () -> service.criar(new SolicitacaoParceriaRequest(10L, 20L, "Mensagem")));

    assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
  }

  @Test
  void criarRegistraSolicitacaoPendente() {
    ProjetoExtensao projeto = mock(ProjetoExtensao.class);
    Demanda demanda = mock(Demanda.class);
    Ies ies = mock(Ies.class);
    Escola escola = mock(Escola.class);
    StatusSolicitacao status = mock(StatusSolicitacao.class);
    SolicitacaoParceria solicitacao = mock(SolicitacaoParceria.class);

    when(solicitacaoRepository.existsByProjetoIdAndDemandaId(10L, 20L)).thenReturn(false);
    when(projetoRepository.findById(10L)).thenReturn(Optional.of(projeto));
    when(demandaRepository.findById(20L)).thenReturn(Optional.of(demanda));
    when(statusSolicitacaoRepository.findByCodigoIgnoreCase("PENDENTE")).thenReturn(Optional.of(status));
    when(solicitacaoRepository.save(any(SolicitacaoParceria.class))).thenReturn(solicitacao);
    when(solicitacao.getId()).thenReturn(30L);
    when(solicitacao.getProjeto()).thenReturn(projeto);
    when(solicitacao.getDemanda()).thenReturn(demanda);
    when(solicitacao.getStatus()).thenReturn(status);
    when(projeto.getId()).thenReturn(10L);
    when(projeto.getTitulo()).thenReturn("Projeto de teste");
    when(projeto.getIes()).thenReturn(ies);
    when(ies.getId()).thenReturn(40L);
    when(ies.getNome()).thenReturn("IES teste");
    when(demanda.getId()).thenReturn(20L);
    when(demanda.getTitulo()).thenReturn("Demanda de teste");
    when(demanda.getEscola()).thenReturn(escola);
    when(escola.getId()).thenReturn(50L);
    when(escola.getNome()).thenReturn("Escola teste");
    when(status.getCodigo()).thenReturn("PENDENTE");
    when(status.getNome()).thenReturn("Pendente");
    when(solicitacao.getCriadoEm()).thenReturn(OffsetDateTime.parse("2026-01-01T12:00:00Z"));
    when(solicitacao.getAtualizadoEm()).thenReturn(OffsetDateTime.parse("2026-01-01T12:00:00Z"));

    var response = service.criar(new SolicitacaoParceriaRequest(10L, 20L, "Mensagem"));

    assertEquals(30L, response.id());
    assertEquals("Pendente", response.statusNome());
  }

  @Test
  void responderRejeitaStatusForaDaListaPermitida() {
    ResponseStatusException exception = assertThrows(ResponseStatusException.class,
      () -> service.responder(30L, new SolicitacaoStatusRequest("CANCELADA")));

    assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    verifyNoInteractions(solicitacaoRepository);
  }

  @Test
  void responderAceitaSolicitacaoPendente() {
    SolicitacaoParceria solicitacao = mock(SolicitacaoParceria.class);
    StatusSolicitacao pendente = mock(StatusSolicitacao.class);
    StatusSolicitacao aceita = mock(StatusSolicitacao.class);

    when(pendente.getCodigo()).thenReturn("PENDENTE");
    when(aceita.getCodigo()).thenReturn("ACEITA");
    when(aceita.getNome()).thenReturn("Aceita");
    when(solicitacao.getStatus()).thenReturn(pendente, aceita);
    when(solicitacaoRepository.findById(30L)).thenReturn(Optional.of(solicitacao));
    when(statusSolicitacaoRepository.findByCodigoIgnoreCase("ACEITA")).thenReturn(Optional.of(aceita));
    when(solicitacaoRepository.save(solicitacao)).thenReturn(solicitacao);

    ProjetoExtensao projeto = mock(ProjetoExtensao.class);
    Demanda demanda = mock(Demanda.class);
    Ies ies = mock(Ies.class);
    Escola escola = mock(Escola.class);
    when(solicitacao.getProjeto()).thenReturn(projeto);
    when(solicitacao.getDemanda()).thenReturn(demanda);
    when(solicitacao.getId()).thenReturn(30L);
    when(projeto.getId()).thenReturn(10L);
    when(projeto.getTitulo()).thenReturn("Projeto");
    when(projeto.getIes()).thenReturn(ies);
    when(ies.getId()).thenReturn(40L);
    when(ies.getNome()).thenReturn("IES");
    when(demanda.getId()).thenReturn(20L);
    when(demanda.getTitulo()).thenReturn("Demanda");
    when(demanda.getEscola()).thenReturn(escola);
    when(escola.getId()).thenReturn(50L);
    when(escola.getNome()).thenReturn("Escola");

    var response = service.responder(30L, new SolicitacaoStatusRequest(" aceita "));

    assertEquals("ACEITA", response.statusCodigo());
    verify(solicitacao).setStatus(aceita);
    verify(solicitacao).setRespondidaEm(any(OffsetDateTime.class));
  }
}
