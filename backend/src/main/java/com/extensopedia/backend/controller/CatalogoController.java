package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.CatalogosResponse;
import com.extensopedia.backend.service.CatalogoService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/catalogos")
public class CatalogoController {

  private final CatalogoService catalogoService;

  public CatalogoController(CatalogoService catalogoService) {
    this.catalogoService = catalogoService;
  }

  @GetMapping
  public CatalogosResponse listar() {
    return catalogoService.listar();
  }
}
