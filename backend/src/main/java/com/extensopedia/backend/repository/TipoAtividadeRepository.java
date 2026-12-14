package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.TipoAtividade;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TipoAtividadeRepository extends JpaRepository<TipoAtividade, Short> {
}
