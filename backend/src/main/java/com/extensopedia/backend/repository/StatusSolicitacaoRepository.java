package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.StatusSolicitacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StatusSolicitacaoRepository extends JpaRepository<StatusSolicitacao, Short> {
  Optional<StatusSolicitacao> findByCodigoIgnoreCase(String codigo);
}
