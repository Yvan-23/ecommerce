package com.shop.shop.controller;

import com.shop.shop.service.UploadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/images")
public class UploadController {

    @Autowired
    private UploadService uploadService;

    // POST /images  (admin only)  with a form field called "file"
    @PostMapping
    public ResponseEntity<Map<String, String>> upload(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(Map.of("url", uploadService.saveImage(file)));
    }
}