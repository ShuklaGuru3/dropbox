package org.example.dropbox.service;

import lombok.extern.slf4j.Slf4j;
import org.example.dropbox.exception.FileNotFoundException;
import org.example.dropbox.exception.FileUploadException;
import org.example.dropbox.model.FileMeta;
import org.example.dropbox.repository.FileMetaRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
public class FileService {

    private final FileMetaRepository repo;

    @Value("${storage.location:storage}")
    private String storageRoot;

    public FileService(FileMetaRepository repo) {
        this.repo = repo;
    }

    @Transactional
    public FileMeta upload(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File cannot be null or empty");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.trim().isEmpty()) {
            throw new IllegalArgumentException("File name cannot be empty");
        }

        try {
            // Create storage directory if it doesn't exist
            Path root = Paths.get(storageRoot);
            if (!Files.exists(root)) {
                Files.createDirectories(root);
                log.info("Created storage directory: {}", root.toAbsolutePath());
            }

            // Get file extension
            String ext = getFileExtension(originalFilename);
            if (ext.isEmpty()) {
                throw new IllegalArgumentException("File must have a valid extension");
            }

            // Generate unique filename
            String storedName = UUID.randomUUID() + ext;
            Path target = root.resolve(storedName);

            // Validate we can write to the target location
            if (Files.exists(target) && !Files.isWritable(target)) {
                throw new FileUploadException("Cannot write to storage location: " + target);
            }

            // Copy file to storage
            try {
                Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
                log.info("File saved to: {}", target.toAbsolutePath());
            } catch (IOException e) {
                log.error("Failed to save file to storage: {}", target, e);
                throw new FileUploadException("Failed to save file to storage: " + e.getMessage(), e);
            }

            // Create and save metadata
            try {
                FileMeta meta = FileMeta.builder()
                        .originalName(originalFilename)
                        .storedName(storedName)
                        .contentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream")
                        .size(file.getSize())
                        .storagePath(target.toAbsolutePath().toString())
                        .build();

                FileMeta saved = repo.save(meta);
                log.info("File metadata saved with ID: {}", saved.getId());
                return saved;
            } catch (DataAccessException e) {
                // If database save fails, try to clean up the file
                try {
                    Files.deleteIfExists(target);
                    log.warn("Cleaned up file after database save failure: {}", target);
                } catch (IOException ioException) {
                    log.error("Failed to clean up file after database error: {}", target, ioException);
                }
                log.error("Failed to save file metadata to database", e);
                throw new FileUploadException("Failed to save file metadata: " + e.getMessage(), e);
            }
        } catch (IllegalArgumentException e) {
            throw e; // Re-throw validation errors
        } catch (Exception e) {
            log.error("Unexpected error during file upload: {}", originalFilename, e);
            throw new FileUploadException("An unexpected error occurred during file upload: " + e.getMessage(), e);
        }
    }

    public List<FileMeta> list() {
        try {
            List<FileMeta> files = repo.findAll();
            log.debug("Retrieved {} files from database", files.size());
            return files;
        } catch (DataAccessException e) {
            log.error("Failed to retrieve file list from database", e);
            throw new FileUploadException("Failed to retrieve file list: " + e.getMessage(), e);
        }
    }

    public FileMeta get(Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("Invalid file ID: " + id);
        }

        try {
            return repo.findById(id)
                    .orElseThrow(() -> new FileNotFoundException("File with ID " + id + " not found"));
        } catch (FileNotFoundException e) {
            throw e; // Re-throw our custom exception
        } catch (DataAccessException e) {
            log.error("Database error while retrieving file with ID: {}", id, e);
            throw new FileUploadException("Failed to retrieve file: " + e.getMessage(), e);
        }
    }

    public byte[] getFileBytes(Long id) {
        FileMeta meta = get(id); // This will throw FileNotFoundException if not found

        try {
            Path filePath = Path.of(meta.getStoragePath());
            
            // Validate file exists
            if (!Files.exists(filePath)) {
                log.error("File not found at storage path: {}", filePath);
                throw new FileNotFoundException("File not found at storage location: " + filePath);
            }

            // Validate file is readable
            if (!Files.isReadable(filePath)) {
                log.error("File is not readable: {}", filePath);
                throw new FileUploadException("File is not readable: " + filePath);
            }

            byte[] data = Files.readAllBytes(filePath);
            log.debug("Read {} bytes from file: {}", data.length, filePath);
            return data;
        } catch (FileNotFoundException | FileUploadException e) {
            throw e; // Re-throw our custom exceptions
        } catch (IOException e) {
            log.error("Failed to read file bytes for ID: {}", id, e);
            throw new FileUploadException("Failed to read file: " + e.getMessage(), e);
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || filename.isEmpty()) {
            return "";
        }
        int lastDotIndex = filename.lastIndexOf(".");
        if (lastDotIndex == -1 || lastDotIndex == filename.length() - 1) {
            return "";
        }
        return filename.substring(lastDotIndex).toLowerCase();
    }
}
