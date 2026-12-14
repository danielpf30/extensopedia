package com.extensopedia.backend.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "dependencias_administrativas")
public class DependenciaAdministrativa {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Short id;

  @Column(nullable = false, unique = true)
  private String codigo;

  @Column(nullable = false)
  private String nome;

  @Column(nullable = false)
  private Boolean ativo;

  public Short getId() { return id; }
  public String getCodigo() { return codigo; }
  public String getNome() { return nome; }
  public Boolean getAtivo() { return ativo; }
}
