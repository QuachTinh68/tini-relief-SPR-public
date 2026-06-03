package com.example.cuutro_backend.services.ai;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Đọc YAML front matter đơn giản ở đầu file .md (--- ... ---).
 */
public final class AiMarkdownFrontMatter {

    private static final Pattern FRONT_MATTER = Pattern.compile(
            "^---\\s*\\n(.*?)\\n---\\s*\\n?",
            Pattern.DOTALL
    );

    private AiMarkdownFrontMatter() {
    }

    public record ParsedFrontMatter(
            Map<String, String> fields,
            String bodyMarkdown
    ) {}

    public static ParsedFrontMatter parse(String rawMarkdown) {
        if (rawMarkdown == null || rawMarkdown.isBlank()) {
            return new ParsedFrontMatter(Map.of(), "");
        }
        Matcher matcher = FRONT_MATTER.matcher(rawMarkdown);
        if (!matcher.find()) {
            return new ParsedFrontMatter(Map.of(), rawMarkdown.trim());
        }
        String yamlBlock = matcher.group(1);
        String body = rawMarkdown.substring(matcher.end()).trim();
        return new ParsedFrontMatter(parseSimpleYaml(yamlBlock), body);
    }

    private static Map<String, String> parseSimpleYaml(String yaml) {
        Map<String, String> map = new LinkedHashMap<>();
        if (yaml == null || yaml.isBlank()) {
            return map;
        }
        for (String line : yaml.split("\n")) {
            String trimmed = line.trim();
            if (trimmed.isEmpty() || trimmed.startsWith("#")) {
                continue;
            }
            int colon = trimmed.indexOf(':');
            if (colon <= 0) {
                continue;
            }
            String key = trimmed.substring(0, colon).trim();
            String value = trimmed.substring(colon + 1).trim();
            if (value.startsWith("\"") && value.endsWith("\"") && value.length() >= 2) {
                value = value.substring(1, value.length() - 1);
            } else if (value.startsWith("'") && value.endsWith("'") && value.length() >= 2) {
                value = value.substring(1, value.length() - 1);
            }
            map.put(key, value);
        }
        return map;
    }

    public static List<String> parseTags(String tagsValue) {
        if (tagsValue == null || tagsValue.isBlank()) {
            return List.of();
        }
        String normalized = tagsValue.trim();
        if (normalized.startsWith("[") && normalized.endsWith("]")) {
            normalized = normalized.substring(1, normalized.length() - 1);
        }
        List<String> tags = new ArrayList<>();
        for (String part : normalized.split(",")) {
            String tag = part.trim().replaceAll("^[\"']|[\"']$", "");
            if (!tag.isBlank()) {
                tags.add(tag);
            }
        }
        return tags;
    }

    public static int parseVersion(String versionValue, int fallback) {
        if (versionValue == null || versionValue.isBlank()) {
            return fallback;
        }
        try {
            return Integer.parseInt(versionValue.trim());
        } catch (NumberFormatException ex) {
            return fallback;
        }
    }
}
