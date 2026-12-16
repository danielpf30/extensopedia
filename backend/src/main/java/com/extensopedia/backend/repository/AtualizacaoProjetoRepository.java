package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.AtualizacaoProjeto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AtualizacaoProjetoRepository extends JpaRepository<AtualizacaoProjeto, Long> {
  List<AtualizacaoProjeto> findAllByProjetoIdOrderByCriadoEmDesc(Long projetoId);
  List<AtualizacaoProjeto> findAllByOrderByCriadoEmDesc();
  Optional<AtualizacaoProjeto> findByImagemId(UUID imagemId);
}
