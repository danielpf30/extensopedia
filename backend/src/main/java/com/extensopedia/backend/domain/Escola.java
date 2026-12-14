package com.extensopedia.backend.domain;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "escolas")
public class Escola {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private String nome;

  @Column(length = 8, nullable = false, unique = true)
  private String inep;

  private String endereco;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "cidade_id", nullable = false)
  private Cidade cidade;

  @Column(name = "url_google_maps")
  private String urlGoogleMaps;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "tipo_escola_id", nullable = false)
  private TipoEscola tipoEscola;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "dependencia_id", nullable = false)
  private DependenciaAdministrativa dependencia;

  @Column(name = "numero_alunos")
  private Integer numeroAlunos;

  private String site;

  @Column(name = "contato_email")
  private String contatoEmail;

  @Column(name = "contato_telefone")
  private String contatoTelefone;

  @Column(name = "criado_em", nullable = false, updatable = false)
  private OffsetDateTime criadoEm;

  @Column(name = "atualizado_em", nullable = false)
  private OffsetDateTime atualizadoEm;

  public Long getId() { return id; }
  public String getNome() { return nome; }
  public String getInep() { return inep; }
  public String getEndereco() { return endereco; }
  public Cidade getCidade() { return cidade; }
  public String getUrlGoogleMaps() { return urlGoogleMaps; }
  public TipoEscola getTipoEscola() { return tipoEscola; }
  public DependenciaAdministrativa getDependencia() { return dependencia; }
  public Integer getNumeroAlunos() { return numeroAlunos; }
  public String getSite() { return site; }
  public String getContatoEmail() { return contatoEmail; }
  public String getContatoTelefone() { return contatoTelefone; }
  public OffsetDateTime getCriadoEm() { return criadoEm; }
  public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
