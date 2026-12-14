package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.SolicitacaoParceriaRequest;
import com.extensopedia.backend.dto.SolicitacaoParceriaResponse;
import com.extensopedia.backend.dto.SolicitacaoStatusRequest;
import com.extensopedia.backend.service.SolicitacaoParceriaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/solicitacoes-parceria")
public class SolicitacaoParceriaController {

  private final SolicitacaoParceriaService solicitacaoService;

  public SolicitacaoParceriaController(SolicitacaoParceriaService solicitacaoService) {
    this.solicitacaoService = solicitacaoService;
  }

  @GetMapping
  public List<SolicitacaoParceriaResponse> listar(
    @RequestParam(required = false) Long escolaId
  ) {
    return solicitacaoService.listar(escolaId);
  }

  @GetMapping("/{id}")
  public SolicitacaoParceriaResponse buscarPorId(@PathVariable Long id) {
    return solicitacaoService.buscarPorId(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public SolicitacaoParceriaResponse criar(@Valid @RequestBody SolicitacaoParceriaRequest request) {
    return solicitacaoService.criar(request);
  }

  @PatchMapping("/{id}/status")
  public SolicitacaoParceriaResponse responder(
    @PathVariable Long id,
    @Valid @RequestBody SolicitacaoStatusRequest request
  ) {
    return solicitacaoService.responder(id, request);
  }
}
