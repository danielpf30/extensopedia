package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.SolicitacaoParceriaResponse;
import com.extensopedia.backend.service.SolicitacaoParceriaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(SolicitacaoParceriaController.class)
class SolicitacaoParceriaControllerTests {

  @Autowired
  private MockMvc mockMvc;

  @MockBean
  private SolicitacaoParceriaService service;

  @Test
  void criarRetorna201ParaDadosValidos() throws Exception {
    SolicitacaoParceriaResponse response = new SolicitacaoParceriaResponse(
      30L, 10L, "Projeto", 40L, "IES", 20L, "Demanda", 50L, "Escola",
      "Mensagem", "PENDENTE", "Pendente", null,
      OffsetDateTime.parse("2026-01-01T12:00:00Z"),
      OffsetDateTime.parse("2026-01-01T12:00:00Z")
    );
    when(service.criar(any())).thenReturn(response);

    mockMvc.perform(post("/api/solicitacoes-parceria")
        .contentType(MediaType.APPLICATION_JSON)
        .content("""
          {"projetoId":10,"demandaId":20,"mensagem":"Mensagem"}
          """))
      .andExpect(status().isCreated())
      .andExpect(jsonPath("$.id").value(30))
      .andExpect(jsonPath("$.statusCodigo").value("PENDENTE"));
  }

  @Test
  void criarRetorna400QuandoIdsNaoSaoInformados() throws Exception {
    mockMvc.perform(post("/api/solicitacoes-parceria")
        .contentType(MediaType.APPLICATION_JSON)
        .content("{}"))
      .andExpect(status().isBadRequest());
  }

  @Test
  void responderRetorna400ParaStatusEmBranco() throws Exception {
    mockMvc.perform(patch("/api/solicitacoes-parceria/30/status")
        .contentType(MediaType.APPLICATION_JSON)
        .content("{\"statusCodigo\":\"  \"}"))
      .andExpect(status().isBadRequest());
  }

  @Test
  void responderPropagaSolicitacaoNaoEncontrada() throws Exception {
    when(service.responder(eq(999L), any()))
      .thenThrow(new ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND,
        "Solicitação de parceria não encontrada"));

    mockMvc.perform(patch("/api/solicitacoes-parceria/999/status")
        .contentType(MediaType.APPLICATION_JSON)
        .content("{\"statusCodigo\":\"ACEITA\"}"))
      .andExpect(status().isNotFound());
  }
}
