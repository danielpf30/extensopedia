package com.extensopedia.backend.domain;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

@Entity
@Table(name = "projetos_extensao")
public class ProjetoExtensao {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "ies_id", nullable = false)
  private Ies ies;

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
  private String objetivos;

  @Column(columnDefinition = "TEXT")
  private String metodologia;

  @Column(name = "equipe_responsavel", columnDefinition = "TEXT")
  private String equipeResponsavel;

  @Column(name = "recursos_disponiveis", columnDefinition = "TEXT")
  private String recursosDisponiveis;

  @Column(name = "publico_alvo")
  private String publicoAlvo;

  @Column(name = "vagas_escolas")
  private Integer vagasEscolas;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "cidade_id")
  private Cidade cidade;

  @Column(name = "data_inicio")
  private LocalDate dataInicio;

  @Column(name = "data_fim")
  private LocalDate dataFim;

  @Column(name = "coordenador_nome", nullable = false)
  private String coordenadorNome;

  @Column(name = "coordenador_email")
  private String coordenadorEmail;

  @Column(name = "coordenador_telefone")
  private String coordenadorTelefone;

  @Column(name = "imagem_capa_id", unique = true)
  private UUID imagemCapaId;

  @Column(name = "imagem_capa_tipo", length = 32)
  private String imagemCapaTipo;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "status_id", nullable = false)
  private StatusProjeto status;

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
  public Ies getIes() { return ies; }
  public void setIes(Ies ies) { this.ies = ies; }
  public String getTitulo() { return titulo; }
  public void setTitulo(String titulo) { this.titulo = titulo; }
  public String getDescricao() { return descricao; }
  public void setDescricao(String descricao) { this.descricao = descricao; }
  public AreaTematica getArea() { return area; }
  public void setArea(AreaTematica area) { this.area = area; }
  public TipoAtividade getTipoAtividade() { return tipoAtividade; }
  public void setTipoAtividade(TipoAtividade tipoAtividade) { this.tipoAtividade = tipoAtividade; }
  public String getObjetivos() { return objetivos; }
  public void setObjetivos(String objetivos) { this.objetivos = objetivos; }
  public String getMetodologia() { return metodologia; }
  public void setMetodologia(String metodologia) { this.metodologia = metodologia; }
  public String getEquipeResponsavel() { return equipeResponsavel; }
  public void setEquipeResponsavel(String equipeResponsavel) { this.equipeResponsavel = equipeResponsavel; }
  public String getRecursosDisponiveis() { return recursosDisponiveis; }
  public void setRecursosDisponiveis(String recursosDisponiveis) { this.recursosDisponiveis = recursosDisponiveis; }
  public String getPublicoAlvo() { return publicoAlvo; }
  public void setPublicoAlvo(String publicoAlvo) { this.publicoAlvo = publicoAlvo; }
  public Integer getVagasEscolas() { return vagasEscolas; }
  public void setVagasEscolas(Integer vagasEscolas) { this.vagasEscolas = vagasEscolas; }
  public Cidade getCidade() { return cidade; }
  public void setCidade(Cidade cidade) { this.cidade = cidade; }
  public LocalDate getDataInicio() { return dataInicio; }
  public void setDataInicio(LocalDate dataInicio) { this.dataInicio = dataInicio; }
  public LocalDate getDataFim() { return dataFim; }
  public void setDataFim(LocalDate dataFim) { this.dataFim = dataFim; }
  public String getCoordenadorNome() { return coordenadorNome; }
  public void setCoordenadorNome(String coordenadorNome) { this.coordenadorNome = coordenadorNome; }
  public String getCoordenadorEmail() { return coordenadorEmail; }
  public void setCoordenadorEmail(String coordenadorEmail) { this.coordenadorEmail = coordenadorEmail; }
  public String getCoordenadorTelefone() { return coordenadorTelefone; }
  public void setCoordenadorTelefone(String coordenadorTelefone) { this.coordenadorTelefone = coordenadorTelefone; }
  public UUID getImagemCapaId() { return imagemCapaId; }
  public void setImagemCapaId(UUID imagemCapaId) { this.imagemCapaId = imagemCapaId; }
  public String getImagemCapaTipo() { return imagemCapaTipo; }
  public void setImagemCapaTipo(String imagemCapaTipo) { this.imagemCapaTipo = imagemCapaTipo; }
  public StatusProjeto getStatus() { return status; }
  public void setStatus(StatusProjeto status) { this.status = status; }
  public OffsetDateTime getCriadoEm() { return criadoEm; }
  public OffsetDateTime getAtualizadoEm() { return atualizadoEm; }
}
