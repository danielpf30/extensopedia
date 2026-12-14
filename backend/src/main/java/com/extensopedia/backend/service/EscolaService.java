package com.extensopedia.backend.service;

import com.extensopedia.backend.dto.EscolaResponse;
import com.extensopedia.backend.repository.EscolaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EscolaService {

  private final EscolaRepository escolaRepository;

  public EscolaService(EscolaRepository escolaRepository) {
    this.escolaRepository = escolaRepository;
  }

  @Transactional(readOnly = true)
  public List<EscolaResponse> listarTodas() {
    return escolaRepository.findAll()
      .stream()
      .map(EscolaResponse::fromEntity)
      .toList();
  }

  @Transactional(readOnly = true)
  public EscolaResponse buscarPorId(Long id) {
    return escolaRepository.findById(id)
      .map(EscolaResponse::fromEntity)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Escola não encontrada com id: " + id
      ));
  }
}
