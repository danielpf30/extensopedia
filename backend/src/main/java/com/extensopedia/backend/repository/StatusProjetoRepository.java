package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.StatusProjeto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StatusProjetoRepository extends JpaRepository<StatusProjeto, Short> {
  Optional<StatusProjeto> findByCodigoIgnoreCase(String codigo);
}
