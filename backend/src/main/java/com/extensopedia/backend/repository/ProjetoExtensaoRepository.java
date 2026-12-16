package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.ProjetoExtensao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProjetoExtensaoRepository extends JpaRepository<ProjetoExtensao, Long> {
  List<ProjetoExtensao> findAllByOrderByCriadoEmDesc();
  Optional<ProjetoExtensao> findByImagemCapaId(UUID imagemCapaId);
}
