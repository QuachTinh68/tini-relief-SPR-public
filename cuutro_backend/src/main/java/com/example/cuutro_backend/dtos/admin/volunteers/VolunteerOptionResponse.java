package com.example.cuutro_backend.dtos.admin.volunteers;

import java.util.UUID;

public record VolunteerOptionResponse(UUID id, String fullName, String phone, String email) {}
