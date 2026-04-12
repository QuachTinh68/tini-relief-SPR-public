package com.example.cuutro_backend.dtos.chiendich;

public class CampaignMapFilterRequest {
    private String q;
    private String category;
    private String status;
    private Double minLat;
    private Double maxLat;
    private Double minLng;
    private Double maxLng;
    private Integer limit;

    public String getQ() {
        return q;
    }

    public void setQ(String q) {
        this.q = q;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getMinLat() {
        return minLat;
    }

    public void setMinLat(Double minLat) {
        this.minLat = minLat;
    }

    public Double getMaxLat() {
        return maxLat;
    }

    public void setMaxLat(Double maxLat) {
        this.maxLat = maxLat;
    }

    public Double getMinLng() {
        return minLng;
    }

    public void setMinLng(Double minLng) {
        this.minLng = minLng;
    }

    public Double getMaxLng() {
        return maxLng;
    }

    public void setMaxLng(Double maxLng) {
        this.maxLng = maxLng;
    }

    public Integer getLimit() {
        return limit;
    }

    public void setLimit(Integer limit) {
        this.limit = limit;
    }

    public String normalizedQ() {
        return normalize(q);
    }

    public String normalizedCategory() {
        return normalize(category);
    }

    public String normalizedStatus() {
        return normalize(status);
    }

    public Double normalizedMinLat() {
        return normalizeLat(minLat);
    }

    public Double normalizedMaxLat() {
        return normalizeLat(maxLat);
    }

    public Double normalizedMinLng() {
        return normalizeLng(minLng);
    }

    public Double normalizedMaxLng() {
        return normalizeLng(maxLng);
    }

    public int normalizedLimit() {
        if (limit == null || limit <= 0) return 600;
        return Math.min(limit, 2000);
    }

    private String normalize(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private Double normalizeLat(Double value) {
        if (value == null || value < -90d || value > 90d) return null;
        return value;
    }

    private Double normalizeLng(Double value) {
        if (value == null || value < -180d || value > 180d) return null;
        return value;
    }
}
