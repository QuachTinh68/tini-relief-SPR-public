package com.example.cuutro_backend.services.ai;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.example.cuutro_backend.constants.Roles;

@Service
public class AiAccessScopeService {

    public List<String> allowedScopes(Set<String> roles) {
        List<String> scopes = new ArrayList<>();
        scopes.add("PUBLIC");

        if (roles == null || roles.isEmpty()) {
            return scopes;
        }

        if (roles.contains(Roles.USER)) {
            scopes.add("USER");
        }
        if (roles.contains(Roles.VOLUNTEER)) {
            scopes.add("USER");
            scopes.add("VOLUNTEER");
        }
        if (roles.contains(Roles.ADMIN)) {
            scopes.add("USER");
            scopes.add("VOLUNTEER");
            scopes.add("ADMIN");
        }

        return scopes.stream().distinct().toList();
    }
}
