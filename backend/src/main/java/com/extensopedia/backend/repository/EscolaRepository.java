package com.extensopedia.backend.repository;

import com.extensopedia.backend.domain.Escola;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EscolaRepository extends JpaRepository<Escola, Long> {
}
