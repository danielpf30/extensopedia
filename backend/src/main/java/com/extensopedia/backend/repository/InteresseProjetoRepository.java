package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.InteresseProjeto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InteresseProjetoRepository extends JpaRepository<InteresseProjeto, Long> {
  List<InteresseProjeto> findAllByProjetoIdOrderByCriadoEmDesc(Long projetoId);
  List<InteresseProjeto> findAllByProjetoIdAndEscolaIdOrderByCriadoEmDesc(Long projetoId, Long escolaId);
  Optional<InteresseProjeto> findByIdAndProjetoId(Long id, Long projetoId);
  boolean existsByProjetoIdAndEscolaId(Long projetoId, Long escolaId);
}
