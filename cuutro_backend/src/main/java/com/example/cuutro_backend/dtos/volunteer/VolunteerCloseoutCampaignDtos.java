package com.example.cuutro_backend.dtos.volunteer;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public class VolunteerCloseoutCampaignDtos {

    /** Chiến dịch đã đóng / lưu trữ mà volunteer khớp điểm tập kết — dữ liệu hiển thị giống bảng quản trị. */
    public record CloseoutListItem(
            UUID campaignId,
            String code,
            String name,
            OffsetDateTime fundraisingStartAt,
            OffsetDateTime fundraisingEndAt,
            String status,
            String location,
            String categoryName,
            BigDecimal requestedAmount,
            BigDecimal receivedAmount,
            long donorCount,
            String imageUrl,
            boolean reportReady
    ) {
    }
}
