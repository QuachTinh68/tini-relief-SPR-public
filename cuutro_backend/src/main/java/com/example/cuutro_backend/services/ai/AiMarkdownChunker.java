package com.example.cuutro_backend.services.ai;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

@Component
public class AiMarkdownChunker {

    private static final Pattern HEADING = Pattern.compile("^(#{1,3})\\s+(.+)$", Pattern.MULTILINE);

    public record TextChunk(int index, String heading, String content) {}

    public List<TextChunk> chunk(String markdown, int maxChars) {
        if (markdown == null || markdown.isBlank()) {
            return List.of();
        }

        String normalized = markdown.replace("\r\n", "\n").trim();
        List<Section> sections = splitSections(normalized);
        List<TextChunk> result = new ArrayList<>();
        int index = 0;

        for (Section section : sections) {
            String body = section.body().isBlank() ? section.heading() : section.body();
            for (String part : splitBySize(body, maxChars)) {
                String content = section.heading().isBlank()
                        ? part
                        : section.heading() + "\n\n" + part;
                result.add(new TextChunk(index++, section.heading(), content.trim()));
            }
        }

        if (result.isEmpty()) {
            result.add(new TextChunk(0, "", normalized));
        }
        return result;
    }

    public String extractTitle(String markdown, String fallbackFileName) {
        if (markdown == null) {
            return fallbackFileName;
        }
        Matcher matcher = Pattern.compile("^#\\s+(.+)$", Pattern.MULTILINE).matcher(markdown);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }
        return fallbackFileName;
    }

    private List<Section> splitSections(String markdown) {
        Matcher matcher = HEADING.matcher(markdown);
        List<Integer> starts = new ArrayList<>();
        List<String> headings = new ArrayList<>();

        while (matcher.find()) {
            starts.add(matcher.start());
            headings.add(matcher.group(2).trim());
        }

        if (starts.isEmpty()) {
            return List.of(new Section("", markdown));
        }

        List<Section> sections = new ArrayList<>();
        if (starts.get(0) > 0) {
            String intro = markdown.substring(0, starts.get(0)).trim();
            if (!intro.isBlank()) {
                sections.add(new Section("Giới thiệu", intro));
            }
        }

        for (int i = 0; i < starts.size(); i++) {
            int start = starts.get(i);
            int end = i + 1 < starts.size() ? starts.get(i + 1) : markdown.length();
            String block = markdown.substring(start, end).trim();
            String heading = headings.get(i);
            String body = block.replaceFirst("^#{1,3}\\s+.+\\n?", "").trim();
            sections.add(new Section(heading, body));
        }
        return sections;
    }

    private List<String> splitBySize(String text, int maxChars) {
        if (text.length() <= maxChars) {
            return List.of(text);
        }
        List<String> parts = new ArrayList<>();
        String[] paragraphs = text.split("\n\n+");
        StringBuilder current = new StringBuilder();

        for (String paragraph : paragraphs) {
            if (paragraph.length() > maxChars) {
                flush(parts, current);
                for (int i = 0; i < paragraph.length(); i += maxChars) {
                    int end = Math.min(i + maxChars, paragraph.length());
                    parts.add(paragraph.substring(i, end).trim());
                }
                continue;
            }
            if (current.length() + paragraph.length() + 2 > maxChars) {
                flush(parts, current);
            }
            if (!current.isEmpty()) {
                current.append("\n\n");
            }
            current.append(paragraph);
        }
        flush(parts, current);
        return parts;
    }

    private static void flush(List<String> parts, StringBuilder current) {
        if (!current.isEmpty()) {
            parts.add(current.toString().trim());
            current.setLength(0);
        }
    }

    private record Section(String heading, String body) {}
}
