package com.example.cuutro_backend.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Set;

import org.junit.jupiter.api.Test;

import com.example.cuutro_backend.constants.Roles;
import com.example.cuutro_backend.services.ai.AiAccessScopeService;

class AiAccessScopeServiceTest {

    private final AiAccessScopeService service = new AiAccessScopeService();

    @Test
    void anonymousOnlyPublic() {
        List<String> scopes = service.allowedScopes(Set.of());
        assertEquals(List.of("PUBLIC"), scopes);
    }

    @Test
    void userGetsPublicAndUser() {
        List<String> scopes = service.allowedScopes(Set.of(Roles.USER));
        assertTrue(scopes.contains("PUBLIC"));
        assertTrue(scopes.contains("USER"));
        assertEquals(2, scopes.size());
    }

    @Test
    void volunteerGetsUserAndVolunteerLayers() {
        List<String> scopes = service.allowedScopes(Set.of(Roles.VOLUNTEER));
        assertTrue(scopes.containsAll(List.of("PUBLIC", "USER", "VOLUNTEER")));
    }

    @Test
    void adminGetsAllScopes() {
        List<String> scopes = service.allowedScopes(Set.of(Roles.ADMIN));
        assertTrue(scopes.containsAll(List.of("PUBLIC", "USER", "VOLUNTEER", "ADMIN")));
        assertEquals(4, scopes.size());
    }
}
