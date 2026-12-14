package com.extensopedia.backend.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "cidades")
public class Cidade {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "estado_id", nullable = false)
  private Estado estado;

  @Column(nullable = false)
  private String nome;

  @Column(name = "codigo_ibge", length = 7, unique = true)
  private String codigoIbge;

  public Integer getId() { return id; }
  public Estado getEstado() { return estado; }
  public String getNome() { return nome; }
  public String getCodigoIbge() { return codigoIbge; }
}
