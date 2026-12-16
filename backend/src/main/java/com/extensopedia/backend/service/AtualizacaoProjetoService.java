package com.extensopedia.backend.service;

import com.extensopedia.backend.domain.AtualizacaoProjeto;
import com.extensopedia.backend.domain.ProjetoExtensao;
import com.extensopedia.backend.dto.AtualizacaoProjetoResponse;
import com.extensopedia.backend.repository.AtualizacaoProjetoRepository;
import com.extensopedia.backend.repository.ProjetoExtensaoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@Service
public class AtualizacaoProjetoService {

  private final AtualizacaoProjetoRepository atualizacaoRepository;
  private final ProjetoExtensaoRepository projetoRepository;
  private final ProjectImageStorageService imageStorage;

  public AtualizacaoProjetoService(
    AtualizacaoProjetoRepository atualizacaoRepository,
    ProjetoExtensaoRepository projetoRepository,
    ProjectImageStorageService imageStorage
  ) {
    this.atualizacaoRepository = atualizacaoRepository;
    this.projetoRepository = projetoRepository;
    this.imageStorage = imageStorage;
  }

  @Transactional(readOnly = true)
  public List<AtualizacaoProjetoResponse> listar(Long projetoId) {
    verificarProjeto(projetoId);
    return atualizacaoRepository.findAllByProjetoIdOrderByCriadoEmDesc(projetoId)
      .stream()
      .map(AtualizacaoProjetoResponse::fromEntity)
      .toList();
  }

  @Transactional(readOnly = true)
  public List<AtualizacaoProjetoResponse> listarTodas() {
    return atualizacaoRepository.findAllByOrderByCriadoEmDesc()
      .stream()
      .map(AtualizacaoProjetoResponse::fromEntity)
      .toList();
  }

  @Transactional
  public AtualizacaoProjetoResponse criar(Long projetoId, String autorNome, String texto, MultipartFile imagem) {
    ProjetoExtensao projeto = verificarProjeto(projetoId);
    String autor = autorNome == null ? "" : autorNome.trim();
    String conteudo = texto == null ? "" : texto.trim();
    if (autor.isEmpty() || autor.length() > 120) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um nome de autor com até 120 caracteres.");
    }
    if (conteudo.isEmpty() || conteudo.length() > 2000) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A atualização deve ter entre 1 e 2000 caracteres.");
    }

    ProjectImageStorageService.StoredImage storedImage = null;
    if (imagem != null && !imagem.isEmpty()) {
      storedImage = imageStorage.storeUpdateImage(imagem);
    }

    AtualizacaoProjeto atualizacao = new AtualizacaoProjeto();
    atualizacao.setProjeto(projeto);
    atualizacao.setAutorNome(autor);
    atualizacao.setTexto(conteudo);
    atualizacao.setImagemId(storedImage != null ? storedImage.id() : null);
    atualizacao.setImagemTipo(storedImage != null ? storedImage.contentType() : null);
    try {
      return AtualizacaoProjetoResponse.fromEntity(atualizacaoRepository.saveAndFlush(atualizacao));
    } catch (RuntimeException exception) {
      if (storedImage != null) imageStorage.deleteUpdateImage(storedImage.id());
      throw exception;
    }
  }

  @Transactional(readOnly = true)
  public ImageFile buscarImagem(UUID imageId) {
    AtualizacaoProjeto atualizacao = atualizacaoRepository.findByImagemId(imageId)
      .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Imagem não encontrada."));
    ProjectImageStorageService.ImageFile image = imageStorage.readUpdateImage(imageId, atualizacao.getImagemTipo());
    return new ImageFile(image.bytes(), image.contentType());
  }

  private ProjetoExtensao verificarProjeto(Long projetoId) {
    return projetoRepository.findById(projetoId)
      .orElseThrow(() -> new ResponseStatusException(
        HttpStatus.NOT_FOUND, "Projeto de extensão não encontrado com id: " + projetoId
      ));
  }

  public record ImageFile(byte[] bytes, String contentType) { }
}
