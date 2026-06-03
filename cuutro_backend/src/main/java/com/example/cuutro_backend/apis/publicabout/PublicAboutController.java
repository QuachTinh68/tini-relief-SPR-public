package com.example.cuutro_backend.apis.publicabout;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.cuutro_backend.dtos.publicabout.PublicAboutOverviewResponse;
import com.example.cuutro_backend.services.publicabout.PublicAboutService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/public/about")
@CrossOrigin(origins = { "http://localhost:5173", "http://127.0.0.1:5173" })
@RequiredArgsConstructor
public class PublicAboutController {
    private final PublicAboutService publicAboutService;

    @GetMapping("/overview")
    public PublicAboutOverviewResponse getOverview() {
        return publicAboutService.getOverview();
    }
}
