package com.extensopedia.backend.controller;

import com.extensopedia.backend.dto.IesResponse;
import com.extensopedia.backend.service.IesService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ies")
public class IesController {

  private final IesService iesService;

  public IesController(IesService iesService) {
    this.iesService = iesService;
  }

  @GetMapping
  public List<IesResponse> listarTodas() {
    return iesService.listarTodas();
  }

  @GetMapping("/{id}")
  public IesResponse buscarPorId(@PathVariable Long id) {
    return iesService.buscarPorId(id);
  }
}
