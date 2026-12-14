package com.extensopedia.backend.service;

import com.extensopedia.backend.dto.IesResponse;
import com.extensopedia.backend.repository.IesRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class IesService {

  private final IesRepository iesRepository;

  public IesService(IesRepository iesRepository) {
    this.iesRepository = iesRepository;
  }

  @Transactional(readOnly = true)
  public List<IesResponse> listarTodas() {
    return iesRepository.findAll()
      .stream()
      .map(IesResponse::fromEntity)
      .toList();
  }

  @Transactional(readOnly = true)
  public IesResponse buscarPorId(Long id) {
    return iesRepository.findById(id)
      .map(IesResponse::fromEntity)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "IES não encontrada com id: " + id
      ));
  }
}
