package com.extensopedia.backend;

import com.extensopedia.backend.domain.Escola;
import com.extensopedia.backend.domain.InteresseProjeto;
import com.extensopedia.backend.domain.ProjetoExtensao;
import com.extensopedia.backend.repository.EscolaRepository;
import com.extensopedia.backend.repository.InteresseProjetoRepository;
import com.extensopedia.backend.repository.ProjetoExtensaoRepository;
import com.extensopedia.backend.service.InteresseProjetoService;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class InteresseProjetoServiceTest {

  @Test
  void registraInteresseDaEscolaComoPendente() {
    InteresseProjetoRepository interests = mock(InteresseProjetoRepository.class);
    ProjetoExtensaoRepository projects = mock(ProjetoExtensaoRepository.class);
    EscolaRepository schools = mock(EscolaRepository.class);
    ProjetoExtensao project = project();
    Escola school = school();
    when(projects.findById(1L)).thenReturn(Optional.of(project));
    when(schools.findById(2L)).thenReturn(Optional.of(school));
    when(interests.saveAndFlush(any(InteresseProjeto.class))).thenAnswer(invocation -> {
      InteresseProjeto saved = invocation.getArgument(0);
      saved.prePersist();
      return saved;
    });

    var response = new InteresseProjetoService(interests, projects, schools).criar(1L, 2L);

    assertEquals("PENDENTE", response.statusCodigo());
    assertEquals(1L, response.projetoId());
    assertEquals(2L, response.escolaId());
    verify(interests).saveAndFlush(any(InteresseProjeto.class));
  }

  @Test
  void rejeitaInteresseDuplicado() {
    InteresseProjetoRepository interests = mock(InteresseProjetoRepository.class);
    ProjetoExtensaoRepository projects = mock(ProjetoExtensaoRepository.class);
    EscolaRepository schools = mock(EscolaRepository.class);
    ProjetoExtensao project = project();
    Escola school = school();
    when(projects.findById(1L)).thenReturn(Optional.of(project));
    when(schools.findById(2L)).thenReturn(Optional.of(school));
    when(interests.existsByProjetoIdAndEscolaId(1L, 2L)).thenReturn(true);

    ResponseStatusException error = assertThrows(ResponseStatusException.class, () ->
      new InteresseProjetoService(interests, projects, schools).criar(1L, 2L)
    );

    assertEquals(409, error.getStatusCode().value());
    verify(interests, never()).saveAndFlush(any(InteresseProjeto.class));
  }

  @Test
  void respondeInteressePendente() {
    InteresseProjetoRepository interests = mock(InteresseProjetoRepository.class);
    ProjetoExtensao project = project();
    InteresseProjeto interest = new InteresseProjeto();
    interest.setProjeto(project);
    interest.setEscola(school());
    interest.setStatusCodigo("PENDENTE");
    interest.prePersist();
    when(interests.findByIdAndProjetoId(3L, 1L)).thenReturn(Optional.of(interest));

    var response = new InteresseProjetoService(
      interests, mock(ProjetoExtensaoRepository.class), mock(EscolaRepository.class)
    ).responder(1L, 3L, "ACEITA");

    assertEquals("ACEITA", response.statusCodigo());
    assertNotNull(response.respondidaEm());
  }

  private ProjetoExtensao project() {
    ProjetoExtensao project = mock(ProjetoExtensao.class);
    when(project.getId()).thenReturn(1L);
    when(project.getTitulo()).thenReturn("Projeto de demonstração");
    return project;
  }

  private Escola school() {
    Escola school = mock(Escola.class);
    when(school.getId()).thenReturn(2L);
    when(school.getNome()).thenReturn("Escola de demonstração");
    return school;
  }
}
