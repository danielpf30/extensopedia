package com.extensopedia.backend.domain;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

@Entity
@Table(name = "demandas")
public class Demanda {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "escola_id", nullable = false)
  private Escola escola;

  @Column(nullable = false)
  private String titulo;

  @Column(columnDefinition = "TEXT", nullable = false)
  private String descricao;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "area_id", nullable = false)
  private AreaTematica area;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "tipo_atividade_id", nullable = false)
  private TipoAtividade tipoAtividade;

  @Column(columnDefinition = "TEXT")
  private String recursos;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "cidade_id")
  private Cidade cidade;

  @Column(name = "publico_alvo")
  private String publicoAlvo;

  @Column(name = "quantidade_publico")
  private Integer quantidadePublico;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "prioridade_id", nullable = false)
  private Prioridade prioridade;

  @Column(name = "data_limite")
  private LocalDate dataLimite;

  @Column(name = "contato_nome")
  private String contatoNome;

  @Column(name = "contato_email")
  private String contatoEmail;

  @Column(name = "contato_telefone")
  private String contatoTelefone;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "status_id", nullable = false)
  private StatusDemanda status;

  @Column(name = "assumida_em")
  private OffsetDateTime assumidaEm;

  @Column(name = "concluida_em")
  private OffsetDateTime concluidaEm;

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

  public Long getId() { return id; }
  public Escola getEscola() { return escola; }
  public void setEscola(Escola escola) { this.escola = escola; }
  public String getTitulo() { return titulo; }
  public void setTitulo(String titulo) { this.titulo = titulo; }
  public String getDescricao() { return descricao; }
  public void setDescricao(String descricao) { this.descricao = descricao; }
  public AreaTematica getArea() { return area; }
  public void setArea(AreaTematica area) { this.area = area; }
  public TipoAtividade getTipoAtividade() { return tipoAtividade; }
  public void setTipoAtividade(TipoAtividade tipoAtividade) { this.tipoAtividade = tipoAtividade; }
  public String getRecursos() { return recursos; }
  public void setRecursos(String recursos) { this.recursos = recursos; }
  public Cidade getCidade() { return cidade; }
  public void setCidade(Cidade cidade) { this.cidade = cidade; }
  public String getPublicoAlvo() { return publicoAlvo; }
  public void setPublicoAlvo(String publicoAlvo) { this.publicoAlvo = publicoAlvo; }
  public Integer getQuantidadePublico() { return quantidadePublico; }
  public void setQuantidadePublico(Integer quantidadePublico) { this.quantidadePublico = quantidadePublico; }
  public Prioridade getPrioridade() { return prioridade; }
  public void setPrioridade(Prioridade prioridade) { this.prioridade = prioridade; }
  public LocalDate getDataLimite() { return dataLimite; }
  public void setDataLimite(LocalDate dataLimite) { this.dataLimite = dataLimite; }
  public String getContatoNome() { return contatoNome; }
  public void setContatoNome(String contatoNome) { this.contatoNome = contatoNome; }
  public String getContatoEmail() { return contatoEmail; }
  public void setContatoEmail(String contatoEmail) { this.contatoEmail = contatoEmail; }
  public String getContatoTelefone() { return contatoTelefone; }
  public void setContatoTelefone(String contatoTelefone) { this.contatoTelefone = contatoTelefone; }
  public StatusDemanda getStatus() { return status; }
  public void setStatus(StatusDemanda status) { this.status = status; }
  public OffsetDateTime getAssumidaEm() { return assumidaEm; }
  public OffsetDateTime getConcluidaEm() { return concluidaEm; }
  public OffsetDateTime getCriadoEm() { return criadoEm; }
  public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
