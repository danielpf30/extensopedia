package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.AtualizacaoProjetoResponse;
import com.extensopedia.backend.service.AtualizacaoProjetoService;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
public class AtualizacaoProjetoController {

  private final AtualizacaoProjetoService atualizacaoService;

  public AtualizacaoProjetoController(AtualizacaoProjetoService atualizacaoService) {
    this.atualizacaoService = atualizacaoService;
  }

  @GetMapping("/api/publicacoes")
  public List<AtualizacaoProjetoResponse> listarTodas() {
    return atualizacaoService.listarTodas();
  }

  @GetMapping("/api/projetos/{projetoId}/publicacoes")
  public List<AtualizacaoProjetoResponse> listar(@PathVariable Long projetoId) {
    return atualizacaoService.listar(projetoId);
  }

  @PostMapping(value = "/api/projetos/{projetoId}/publicacoes", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ResponseEntity<AtualizacaoProjetoResponse> criar(
    @PathVariable Long projetoId,
    @RequestParam String autorNome,
    @RequestParam String texto,
    @RequestParam(required = false) MultipartFile imagem
  ) {
    return ResponseEntity.status(201).body(atualizacaoService.criar(projetoId, autorNome, texto, imagem));
  }

  @GetMapping("/api/publicacoes/{imagemId}/imagem")
  public ResponseEntity<ByteArrayResource> buscarImagem(@PathVariable UUID imagemId) {
    AtualizacaoProjetoService.ImageFile image = atualizacaoService.buscarImagem(imagemId);
    return ResponseEntity.ok()
      .contentType(MediaType.parseMediaType(image.contentType()))
      .contentLength(image.bytes().length)
      .header("X-Content-Type-Options", "nosniff")
      .cacheControl(CacheControl.noCache())
      .body(new ByteArrayResource(image.bytes()));
  }
}
