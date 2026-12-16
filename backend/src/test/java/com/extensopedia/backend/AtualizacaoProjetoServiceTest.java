package com.extensopedia.backend;

import com.extensopedia.backend.domain.AtualizacaoProjeto;
import com.extensopedia.backend.domain.Ies;
import com.extensopedia.backend.domain.ProjetoExtensao;
import com.extensopedia.backend.repository.AtualizacaoProjetoRepository;
import com.extensopedia.backend.repository.ProjetoExtensaoRepository;
import com.extensopedia.backend.service.AtualizacaoProjetoService;
import com.extensopedia.backend.service.ProjectImageStorageService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AtualizacaoProjetoServiceTest {

  @TempDir
  Path temporaryDirectory;

  @Test
  void criaPublicacaoComImagemPngValida() {
    AtualizacaoProjetoRepository updates = mock(AtualizacaoProjetoRepository.class);
    ProjetoExtensaoRepository projects = mock(ProjetoExtensaoRepository.class);
    ProjetoExtensao project = new ProjetoExtensao();
    Ies institution = mock(Ies.class);
    when(institution.getId()).thenReturn(1L);
    when(institution.getNome()).thenReturn("Instituto de Demonstração");
    project.setIes(institution);
    project.setTitulo("Projeto de Demonstração");
    when(projects.findById(1L)).thenReturn(Optional.of(project));
    when(updates.saveAndFlush(any(AtualizacaoProjeto.class))).thenAnswer(invocation -> {
      AtualizacaoProjeto saved = invocation.getArgument(0);
      saved.prePersist();
      return saved;
    });
    AtualizacaoProjetoService service = new AtualizacaoProjetoService(
      updates, projects, new ProjectImageStorageService(
        temporaryDirectory.toString(), temporaryDirectory.resolve("covers").toString()
      )
    );
    MockMultipartFile image = new MockMultipartFile(
      "imagem", "foto.png", "image/png",
      Base64.getDecoder().decode(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pZsAAAAASUVORK5CYII="
      )
    );

    var result = service.criar(1L, "  Ana Silva  ", "  Primeira oficina concluída  ", image);

    assertEquals("Ana Silva", result.autorNome());
    assertEquals("Primeira oficina concluída", result.texto());
    assertNotNull(result.imagemId());
    assertTrue(Files.exists(temporaryDirectory.resolve(result.imagemId().toString())));
  }

  @Test
  void rejeitaArquivoQueNaoSejaImagemPermitida() {
    AtualizacaoProjetoRepository updates = mock(AtualizacaoProjetoRepository.class);
    ProjetoExtensaoRepository projects = mock(ProjetoExtensaoRepository.class);
    when(projects.findById(1L)).thenReturn(Optional.of(new ProjetoExtensao()));
    AtualizacaoProjetoService service = new AtualizacaoProjetoService(
      updates, projects, new ProjectImageStorageService(
        temporaryDirectory.toString(), temporaryDirectory.resolve("covers").toString()
      )
    );
    MockMultipartFile image = new MockMultipartFile(
      "imagem", "arquivo.txt", "text/plain", "não é imagem".getBytes()
    );

    assertThrows(ResponseStatusException.class, () ->
      service.criar(1L, "Ana Silva", "Atualização do projeto", image)
    );
    verify(updates, never()).saveAndFlush(any(AtualizacaoProjeto.class));
  }
}
