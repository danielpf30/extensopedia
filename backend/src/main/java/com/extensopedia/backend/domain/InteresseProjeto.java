package com.extensopedia.backend.domain;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

@Entity
@Table(
  name = "interesses_projeto",
  uniqueConstraints = @UniqueConstraint(columnNames = {"projeto_id", "escola_id"})
)
public class InteresseProjeto {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "projeto_id", nullable = false)
  private ProjetoExtensao projeto;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "escola_id", nullable = false)
  private Escola escola;

  @Column(name = "status_codigo", nullable = false, length = 20)
  private String statusCodigo;

  @Column(name = "criado_em", nullable = false, updatable = false)
  private OffsetDateTime criadoEm;

  @Column(name = "atualizado_em", nullable = false)
  private OffsetDateTime atualizadoEm;

  @Column(name = "respondida_em")
  private OffsetDateTime respondidaEm;

  @PrePersist
  public void prePersist() {
    OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
    this.criadoEm = now;
    this.atualizadoEm = now;
  }

  @PreUpdate
  public void preUpdate() {
    this.atualizadoEm = OffsetDateTime.now(ZoneOffset.UTC);
  }

  public Long getId() { return id; }
  public ProjetoExtensao getProjeto() { return projeto; }
  public void setProjeto(ProjetoExtensao projeto) { this.projeto = projeto; }
  public Escola getEscola() { return escola; }
  public void setEscola(Escola escola) { this.escola = escola; }
  public String getStatusCodigo() { return statusCodigo; }
  public void setStatusCodigo(String statusCodigo) { this.statusCodigo = statusCodigo; }
  public OffsetDateTime getCriadoEm() { return criadoEm; }
  public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
  public OffsetDateTime getRespondidaEm() { return respondidaEm; }
  public void setRespondidaEm(OffsetDateTime respondidaEm) { this.respondidaEm = respondidaEm; }
}
