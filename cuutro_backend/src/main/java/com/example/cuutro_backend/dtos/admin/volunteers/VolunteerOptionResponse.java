package com.example.cuutro_backend.dtos.admin.volunteers;

import java.util.List;
import java.util.UUID;

public record VolunteerOptionResponse(
        UUID id,
        String fullName,
        String phone,
        String email,
        String areaNote,
        String skillsNote,
        List<String> areaCodes,
        List<String> skillsCodes
) {}
