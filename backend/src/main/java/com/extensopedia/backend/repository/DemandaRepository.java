package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.Demanda;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DemandaRepository extends JpaRepository<Demanda, Long> {

  @Query("""
            SELECT d FROM Demanda d
            WHERE (:areaId IS NULL OR d.area.id = :areaId)
              AND (:cidadeId IS NULL OR COALESCE(d.cidade.id, d.escola.cidade.id) = :cidadeId)
            ORDER BY d.criadoEm DESC
            """)
  List<Demanda> buscarComFiltros(
    @Param("areaId") Short areaId,
    @Param("cidadeId") Integer cidadeId
  );
}
