package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.StatusDemanda;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StatusDemandaRepository extends JpaRepository<StatusDemanda, Short> {
  Optional<StatusDemanda> findByCodigoIgnoreCase(String codigo);
}
