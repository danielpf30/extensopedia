package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.ProjetoExtensaoRequest;
import com.extensopedia.backend.dto.ProjetoExtensaoResponse;
import com.extensopedia.backend.service.ProjetoExtensaoService;
import jakarta.validation.Valid;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/projetos")
public class ProjetoExtensaoController {

  private final ProjetoExtensaoService projetoExtensaoService;

  public ProjetoExtensaoController(ProjetoExtensaoService projetoExtensaoService) {
    this.projetoExtensaoService = projetoExtensaoService;
  }

  @GetMapping
  public List<ProjetoExtensaoResponse> listarTodos() {
    return projetoExtensaoService.listarTodos();
  }

  @GetMapping("/{id}")
  public ProjetoExtensaoResponse buscarPorId(@PathVariable Long id) {
    return projetoExtensaoService.buscarPorId(id);
  }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  @ResponseStatus(HttpStatus.CREATED)
  public ProjetoExtensaoResponse criar(@Valid @RequestBody ProjetoExtensaoRequest request) {
    return projetoExtensaoService.criar(request);
  }

  @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  @ResponseStatus(HttpStatus.CREATED)
  public ProjetoExtensaoResponse criarComCapa(
    @RequestPart("projeto") @Valid ProjetoExtensaoRequest request,
    @RequestPart(value = "imagemCapa", required = false) MultipartFile imagemCapa
  ) {
    return projetoExtensaoService.criar(request, imagemCapa);
  }

  @PatchMapping(value = "/{id}/capa", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public ProjetoExtensaoResponse atualizarCapa(
    @PathVariable Long id,
    @RequestPart("imagemCapa") MultipartFile imagemCapa
  ) {
    return projetoExtensaoService.atualizarCapa(id, imagemCapa);
  }

  @GetMapping("/capas/{imagemId}")
  public ResponseEntity<ByteArrayResource> buscarCapa(@PathVariable UUID imagemId) {
    var image = projetoExtensaoService.buscarCapa(imagemId);
    return ResponseEntity.ok()
      .contentType(MediaType.parseMediaType(image.contentType()))
      .contentLength(image.bytes().length)
      .header("X-Content-Type-Options", "nosniff")
      .cacheControl(CacheControl.noCache())
      .body(new ByteArrayResource(image.bytes()));
  }
}
