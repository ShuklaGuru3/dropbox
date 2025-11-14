package org.example.dropbox.controller;

import org.example.dropbox.model.FileMeta;
import org.example.dropbox.service.FileService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // allow React during dev
@Slf4j
public class FileController {

    private final FileService fileService;
    
    private static final List<String> ALLOWED_EXTENSIONS = List.of(".txt", ".png", ".jpg", ".jpeg", ".json", ".pdf");
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    @PostMapping
    public ResponseEntity<FileMeta> upload(@RequestParam("file") MultipartFile file) {
        // Validate file is not empty
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File cannot be empty");
        }

        // Validate file name
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || originalFilename.trim().isEmpty()) {
            throw new IllegalArgumentException("File name cannot be empty");
        }

        // Validate file extension
        String ext = getFileExtension(originalFilename);
        if (ext.isEmpty()) {
            throw new IllegalArgumentException("File must have an extension");
        }
        
        if (!ALLOWED_EXTENSIONS.contains(ext.toLowerCase())) {
            throw new IllegalArgumentException(
                String.format("File type '%s' is not allowed. Allowed types: %s", 
                    ext, String.join(", ", ALLOWED_EXTENSIONS))
            );
        }

        // Validate file size
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                String.format("File size exceeds maximum allowed size of %d MB", MAX_FILE_SIZE / (1024 * 1024))
            );
        }

        if (file.getSize() == 0) {
            throw new IllegalArgumentException("File cannot be empty");
        }

        log.info("Uploading file: {} (size: {} bytes)", originalFilename, file.getSize());
        FileMeta saved = fileService.upload(file);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    public ResponseEntity<List<FileMeta>> list() {
        try {
            List<FileMeta> files = fileService.list();
            log.info("Retrieved {} files", files.size());
            return ResponseEntity.ok(files);
        } catch (Exception e) {
            log.error("Error retrieving file list", e);
            throw e;
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<FileMeta> getMeta(@PathVariable Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("Invalid file ID");
        }
        
        log.info("Retrieving file metadata for ID: {}", id);
        FileMeta fileMeta = fileService.get(id);
        return ResponseEntity.ok(fileMeta);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<ByteArrayResource> download(@PathVariable Long id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("Invalid file ID");
        }

        log.info("Downloading file with ID: {}", id);
        FileMeta meta = fileService.get(id);
        byte[] data = fileService.getFileBytes(id);
        ByteArrayResource resource = new ByteArrayResource(data);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(meta.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, 
                    "attachment; filename=\"" + meta.getOriginalName() + "\"")
                .body(resource);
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
