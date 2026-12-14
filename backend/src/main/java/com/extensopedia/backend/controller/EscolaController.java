package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.EscolaResponse;
import com.extensopedia.backend.service.EscolaService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/escolas")
public class EscolaController {

  private final EscolaService escolaService;

  public EscolaController(EscolaService escolaService) {
    this.escolaService = escolaService;
  }

  @GetMapping
  public List<EscolaResponse> listarTodas() {
    return escolaService.listarTodas();
  }

  @GetMapping("/{id}")
  public EscolaResponse buscarPorId(@PathVariable Long id) {
    return escolaService.buscarPorId(id);
  }
}
