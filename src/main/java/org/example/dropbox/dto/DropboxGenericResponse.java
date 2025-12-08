package org.example.dropbox.dto;

import lombok.Data;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

@Data
public class DropboxGenericResponse {

    public static ResponseEntity<Object> rateLimited() {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).header("Try after sometime").body(null);
    }
 }
