package com.extensopedia.backend.domain;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

@Entity
@Table(
  name = "solicitacoes_parceria",
  uniqueConstraints = @UniqueConstraint(columnNames = {"projeto_id", "demanda_id"})
)
public class SolicitacaoParceria {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "projeto_id", nullable = false)
  private ProjetoExtensao projeto;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "demanda_id", nullable = false)
  private Demanda demanda;

  @Column(columnDefinition = "TEXT")
  private String mensagem;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "status_id", nullable = false)
  private StatusSolicitacao status;

  @Column(name = "respondida_em")
  private OffsetDateTime respondidaEm;

  @Column(name = "criado_em", nullable = false, updatable = false)
  private OffsetDateTime criadoEm;

  @Column(name = "atualizado_em", nullable = false)
  private OffsetDateTime atualizadoEm;

  @PrePersist
  public void prePersist() {
    OffsetDateTime agora = OffsetDateTime.now(ZoneOffset.UTC);
    this.criadoEm = agora;
    this.atualizadoEm = agora;
  }

  @PreUpdate
  public void preUpdate() {
    this.atualizadoEm = OffsetDateTime.now(ZoneOffset.UTC);
  }

  public Long getId() { return id; }
  public ProjetoExtensao getProjeto() { return projeto; }
  public void setProjeto(ProjetoExtensao projeto) { this.projeto = projeto; }
  public Demanda getDemanda() { return demanda; }
  public void setDemanda(Demanda demanda) { this.demanda = demanda; }
  public String getMensagem() { return mensagem; }
  public void setMensagem(String mensagem) { this.mensagem = mensagem; }
  public StatusSolicitacao getStatus() { return status; }
  public void setStatus(StatusSolicitacao status) { this.status = status; }
  public OffsetDateTime getRespondidaEm() { return respondidaEm; }
  public void setRespondidaEm(OffsetDateTime respondidaEm) { this.respondidaEm = respondidaEm; }
  public OffsetDateTime getCriadoEm() { return criadoEm; }
  public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
