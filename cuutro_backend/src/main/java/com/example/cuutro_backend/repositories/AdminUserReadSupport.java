package com.example.cuutro_backend.repositories;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

final class AdminUserReadSupport {
    private AdminUserReadSupport() {
    }

    static QueryParts buildFilterSql(String role, String status, String verify, String q) {
        List<String> clauses = new ArrayList<>();
        List<Object> args = new ArrayList<>();
        if (!role.isBlank()) {
            clauses.add("coalesce(uar.role::text, 'USER') = ?");
            args.add(role);
        }
        if (!status.isBlank()) {
            clauses.add("u.status::text = ?");
            args.add(status);
        }
        if (!verify.isBlank()) {
            if ("NONE".equals(verify)) {
                clauses.add("vp.user_id is null");
            } else {
                clauses.add("upper(coalesce(vp.verified_status, '')) = ?");
                args.add(verify);
            }
        }
        if (!q.isBlank()) {
            clauses.add("""
                    (
                      u.full_name ilike ('%%' || ? || '%%')
                      or coalesce(u.email::text, '') ilike ('%%' || ? || '%%')
                      or coalesce(u.phone, '') ilike ('%%' || ? || '%%')
                      or u.id::text ilike ('%%' || ? || '%%')
                    )
                    """);
            args.add(q);
            args.add(q);
            args.add(q);
            args.add(q);
        }
        // Keep a trailing space so callers can safely append ORDER/LIMIT clauses.
        String where = clauses.isEmpty() ? "" : " where " + String.join(" and ", clauses) + " ";
        return new QueryParts(where, args);
    }

    static String buildCode(UUID id, String role) {
        String prefix = "USER".equalsIgnoreCase(role) ? "USR" : ("VOLUNTEER".equalsIgnoreCase(role) ? "VOL" : "ADM");
        return prefix + "-" + compact(id).substring(28);
    }

    static String compact(UUID id) {
        return id.toString().replace("-", "").toUpperCase();
    }

    record QueryParts(String whereSql, List<Object> args) {
    }
}
