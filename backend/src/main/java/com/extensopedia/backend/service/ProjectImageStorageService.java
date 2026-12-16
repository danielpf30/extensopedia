package com.extensopedia.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Iterator;
import java.util.UUID;

@Service
public class ProjectImageStorageService {

  private static final long MAX_IMAGE_BYTES = 5 * 1024 * 1024;
  private static final long MAX_IMAGE_PIXELS = 20_000_000;

  private final Path updateImageDirectory;
  private final Path coverImageDirectory;

  public ProjectImageStorageService(
    @Value("${extensopedia.upload-dir:./backend/uploads/project-updates}") String updateDirectory,
    @Value("${extensopedia.project-cover-dir:./backend/uploads/project-covers}") String coverDirectory
  ) {
    this.updateImageDirectory = Path.of(updateDirectory).toAbsolutePath().normalize();
    this.coverImageDirectory = Path.of(coverDirectory).toAbsolutePath().normalize();
  }

  public StoredImage storeUpdateImage(MultipartFile image) {
    return store(image, updateImageDirectory);
  }

  public StoredImage storeCoverImage(MultipartFile image) {
    return store(image, coverImageDirectory);
  }

  public ImageFile readUpdateImage(UUID imageId, String contentType) {
    return read(imageId, contentType, updateImageDirectory);
  }

  public ImageFile readCoverImage(UUID imageId, String contentType) {
    return read(imageId, contentType, coverImageDirectory);
  }

  public void deleteUpdateImage(UUID imageId) {
    delete(imageId, updateImageDirectory);
  }

  public void deleteCoverImage(UUID imageId) {
    delete(imageId, coverImageDirectory);
  }

  private StoredImage store(MultipartFile image, Path directory) {
    ValidatedImage validated = validate(image);
    UUID imageId = UUID.randomUUID();
    try {
      Files.createDirectories(directory);
      Files.write(directory.resolve(imageId.toString()), validated.bytes());
      return new StoredImage(imageId, validated.contentType());
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível salvar a imagem.", exception);
    }
  }

  private ValidatedImage validate(MultipartFile image) {
    if (image == null || image.isEmpty()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecione uma imagem PNG ou JPEG.");
    }
    if (image.getSize() > MAX_IMAGE_BYTES) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A imagem deve ter no máximo 5 MB.");
    }
    try {
      byte[] bytes = image.getBytes();
      String contentType = detectType(bytes);
      try (InputStream input = image.getInputStream(); ImageInputStream imageInput = ImageIO.createImageInputStream(input)) {
        if (imageInput == null) {
          throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O arquivo enviado não é uma imagem PNG ou JPEG válida.");
        }
        Iterator<ImageReader> readers = ImageIO.getImageReaders(imageInput);
        if (!readers.hasNext()) {
          throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "O arquivo enviado não é uma imagem PNG ou JPEG válida.");
        }
        ImageReader reader = readers.next();
        try {
          reader.setInput(imageInput, true, true);
          long pixels = (long) reader.getWidth(0) * reader.getHeight(0);
          if (pixels <= 0 || pixels > MAX_IMAGE_PIXELS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A imagem excede o limite de resolução permitido.");
          }
        } finally {
          reader.dispose();
        }
      }
      return new ValidatedImage(bytes, contentType);
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Não foi possível ler a imagem enviada.", exception);
    }
  }

  private String detectType(byte[] bytes) {
    if (bytes.length >= 8
      && (bytes[0] & 0xff) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4e
      && bytes[3] == 0x47 && bytes[4] == 0x0d && bytes[5] == 0x0a
      && bytes[6] == 0x1a && bytes[7] == 0x0a) {
      return "image/png";
    }
    if (bytes.length >= 3 && (bytes[0] & 0xff) == 0xff && (bytes[1] & 0xff) == 0xd8
      && (bytes[2] & 0xff) == 0xff) {
      return "image/jpeg";
    }
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie uma imagem PNG ou JPEG.");
  }

  private ImageFile read(UUID imageId, String contentType, Path directory) {
    Path imagePath = directory.resolve(imageId.toString()).normalize();
    if (!imagePath.startsWith(directory)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Imagem não encontrada.");
    }
    try {
      return new ImageFile(Files.readAllBytes(imagePath), contentType);
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível ler a imagem.", exception);
    }
  }

  private void delete(UUID imageId, Path directory) {
    if (imageId == null) return;
    try {
      Files.deleteIfExists(directory.resolve(imageId.toString()).normalize());
    } catch (IOException exception) {
      throw new IllegalStateException("Não foi possível remover a imagem.", exception);
    }
  }

  private record ValidatedImage(byte[] bytes, String contentType) { }
  public record StoredImage(UUID id, String contentType) { }
  public record ImageFile(byte[] bytes, String contentType) { }
}
