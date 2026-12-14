package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.SolicitacaoParceria;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SolicitacaoParceriaRepository extends JpaRepository<SolicitacaoParceria, Long> {

  boolean existsByProjetoIdAndDemandaId(Long projetoId, Long demandaId);

  List<SolicitacaoParceria> findByDemandaEscolaIdOrderByCriadoEmDesc(Long escolaId);

  List<SolicitacaoParceria> findAllByOrderByCriadoEmDesc();
}
