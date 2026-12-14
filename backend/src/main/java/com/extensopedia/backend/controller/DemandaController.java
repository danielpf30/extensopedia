package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.DemandaRequest;
import com.extensopedia.backend.dto.DemandaResponse;
import com.extensopedia.backend.service.DemandaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/demandas")
public class DemandaController {

  private final DemandaService demandaService;

  public DemandaController(DemandaService demandaService) {
    this.demandaService = demandaService;
  }

  @GetMapping
  public List<DemandaResponse> listar(
    @RequestParam(required = false) Short areaId,
    @RequestParam(required = false) Integer cidadeId
  ) {
    return demandaService.listar(areaId, cidadeId);
  }

  @GetMapping("/{id}")
  public DemandaResponse buscarPorId(@PathVariable Long id) {
    return demandaService.buscarPorId(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public DemandaResponse criar(@Valid @RequestBody DemandaRequest request) {
    return demandaService.criar(request);
  }
}
