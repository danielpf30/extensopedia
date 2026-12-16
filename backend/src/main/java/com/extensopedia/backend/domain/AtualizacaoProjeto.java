package com.extensopedia.backend.domain;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

@Entity
@Table(name = "atualizacoes_projeto")
public class AtualizacaoProjeto {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "projeto_id", nullable = false)
  private ProjetoExtensao projeto;

  @Column(name = "autor_nome", nullable = false, length = 120)
  private String autorNome;

  @Column(columnDefinition = "TEXT", nullable = false)
  private String texto;

  @Column(name = "imagem_id", unique = true)
  private UUID imagemId;

  @Column(name = "imagem_tipo", length = 32)
  private String imagemTipo;

  @Column(name = "criado_em", nullable = false, updatable = false)
  private OffsetDateTime criadoEm;

  @PrePersist
  public void prePersist() {
    this.criadoEm = OffsetDateTime.now(ZoneOffset.UTC);
  }

  public Long getId() { return id; }
  public ProjetoExtensao getProjeto() { return projeto; }
  public void setProjeto(ProjetoExtensao projeto) { this.projeto = projeto; }
  public String getAutorNome() { return autorNome; }
  public void setAutorNome(String autorNome) { this.autorNome = autorNome; }
  public String getTexto() { return texto; }
  public void setTexto(String texto) { this.texto = texto; }
  public UUID getImagemId() { return imagemId; }
  public void setImagemId(UUID imagemId) { this.imagemId = imagemId; }
  public String getImagemTipo() { return imagemTipo; }
  public void setImagemTipo(String imagemTipo) { this.imagemTipo = imagemTipo; }
  public OffsetDateTime getCriadoEm() { return criadoEm; }
}
