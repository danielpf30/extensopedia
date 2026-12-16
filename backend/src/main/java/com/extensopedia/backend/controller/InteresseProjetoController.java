package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.InteresseProjetoRequest;
import com.extensopedia.backend.dto.InteresseProjetoResponse;
import com.extensopedia.backend.dto.InteresseProjetoStatusRequest;
import com.extensopedia.backend.service.InteresseProjetoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class InteresseProjetoController {

  private final InteresseProjetoService interesseService;

  public InteresseProjetoController(InteresseProjetoService interesseService) {
    this.interesseService = interesseService;
  }

  @GetMapping("/api/projetos/{projetoId}/interesses")
  public List<InteresseProjetoResponse> listar(
    @PathVariable Long projetoId,
    @RequestParam(required = false) Long escolaId
  ) {
    return interesseService.listar(projetoId, escolaId);
  }

  @PostMapping("/api/projetos/{projetoId}/interesses")
  @ResponseStatus(HttpStatus.CREATED)
  public InteresseProjetoResponse criar(
    @PathVariable Long projetoId,
    @Valid @RequestBody InteresseProjetoRequest request
  ) {
    return interesseService.criar(projetoId, request.escolaId());
  }

  @PatchMapping("/api/projetos/{projetoId}/interesses/{interesseId}")
  public InteresseProjetoResponse responder(
    @PathVariable Long projetoId,
    @PathVariable Long interesseId,
    @Valid @RequestBody InteresseProjetoStatusRequest request
  ) {
    return interesseService.responder(projetoId, interesseId, request.statusCodigo());
  }
}
