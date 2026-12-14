package com.extensopedia.backend.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "estados")
public class Estado {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Short id;

  @Column(length = 2, nullable = false, unique = true)
  private String sigla;

  @Column(nullable = false)
  private String nome;

  public Short getId() { return id; }
  public String getSigla() { return sigla; }
  public String getNome() { return nome; }
}
