package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.ProjetoExtensaoRequest;
import com.extensopedia.backend.dto.ProjetoExtensaoResponse;
import com.extensopedia.backend.service.ProjetoExtensaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public ProjetoExtensaoResponse criar(@Valid @RequestBody ProjetoExtensaoRequest request) {
    return projetoExtensaoService.criar(request);
  }
}
