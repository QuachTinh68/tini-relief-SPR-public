package com.example.cuutro_backend.configs;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import jakarta.annotation.PostConstruct;

@Configuration
public class MediaResourceConfig implements WebMvcConfigurer {

    @Value("${app.media.upload-root:uploads}")
    private String uploadRoot;

    @PostConstruct
    void ensureMediaDirectory() throws IOException {
        Path mediaRoot = resolveUploadRoot();
        Files.createDirectories(mediaRoot);
        Files.createDirectories(mediaRoot.resolve("campaigns"));
        Files.createDirectories(mediaRoot.resolve("requests"));
        Files.createDirectories(mediaRoot.resolve("avatars"));
        Files.createDirectories(mediaRoot.resolve("volunteer"));
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = resolveUploadRoot().toUri().toString();
        registry.addResourceHandler("/media/**")
                .addResourceLocations(location);
    }

    private Path resolveUploadRoot() {
        Path path = Paths.get(uploadRoot);
        if (!path.isAbsolute()) {
            path = Paths.get(System.getProperty("user.dir")).resolve(path);
        }
        return path.normalize();
    }
}

