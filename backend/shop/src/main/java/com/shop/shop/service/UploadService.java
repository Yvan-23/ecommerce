package com.shop.shop.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@Service
public class UploadService {

    // Only these image types are accepted, and WE choose the file ending
    private static final Map<String, String> TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/gif", ".gif");

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    @Value("${app.base-url:http://localhost:8081}")
    private String baseUrl;

    public String saveImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please choose an image");
        }

        String type = file.getContentType();
        String extension = (type == null) ? null : TYPES.get(type);
        if (extension == null) {
            throw new RuntimeException("Only JPG, PNG, WEBP or GIF images are allowed");
        }

        try {
            Path folder = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(folder);

            // A random name, so nobody can overwrite a file or sneak in a path
            String filename = UUID.randomUUID() + extension;
            Files.copy(file.getInputStream(), folder.resolve(filename));

            return baseUrl + "/uploads/" + filename;
        } catch (IOException e) {
            throw new RuntimeException("Could not save the image");
        }
    }
}