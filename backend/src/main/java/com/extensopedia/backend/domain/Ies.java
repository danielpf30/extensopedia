package com.extensopedia.backend.domain;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "ies")
public class Ies {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private String nome;

  private String sigla;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "cidade_id", nullable = false)
  private Cidade cidade;

  private String endereco;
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
  public String getSigla() { return sigla; }
  public Cidade getCidade() { return cidade; }
  public String getEndereco() { return endereco; }
  public String getSite() { return site; }
  public String getContatoEmail() { return contatoEmail; }
  public String getContatoTelefone() { return contatoTelefone; }
  public OffsetDateTime getCriadoEm() { return criadoEm; }
  public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
