package org.example.dropbox.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.dropbox.model.FileMeta;
import org.example.dropbox.service.FileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // allow React during dev
@Slf4j
public class FileControllerV2 {

    @Autowired
    private FileService fileService;

    @GetMapping("/v2")
    public ResponseEntity<List<FileMeta>> search(@RequestParam(name = "prefix", required = false) String query) {
        try {
            // If query is null (because it wasn't provided), the service method should handle it
            // (e.g., by fetching all files, as implemented in your searchByComplexQuery method).
            List<FileMeta> files = fileService.listByOriginalNamePrefix(query);

            log.info("Retrieved {} files for complex query: {}", files.size(), query);
            return ResponseEntity.ok(files);

        } catch (Exception e) {
            log.error("Error retrieving file list for query: {}", query, e);
            throw e;
        }
    }
}
