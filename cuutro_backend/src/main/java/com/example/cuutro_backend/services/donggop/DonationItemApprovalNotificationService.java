package com.example.cuutro_backend.services.donggop;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.example.cuutro_backend.dtos.admin.donations.AdminDonationDtos;
import com.example.cuutro_backend.repositories.AdminDonationJdbcRepository;
import com.example.cuutro_backend.services.auth.MailService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DonationItemApprovalNotificationService {
    private static final Logger log = LoggerFactory.getLogger(DonationItemApprovalNotificationService.class);

    private final AdminDonationJdbcRepository adminDonationJdbcRepository;
    private final MailService mailService;

    @Value("${app.public-base-url:http://localhost:5173}")
    private String publicBaseUrl;

    public void notifyDonorItemApproved(UUID donationId, UUID itemId) {
        try {
            adminDonationJdbcRepository.findItemApprovalMailContext(donationId, itemId)
                    .ifPresent(this::sendIfApplicable);
        } catch (Exception ex) {
            log.warn("Không gửi được email duyệt hạng mục donationId={} itemId={}: {}",
                    donationId, itemId, ex.getMessage());
        }
    }

    private void sendIfApplicable(AdminDonationDtos.DonationItemApprovalMailContext ctx) {
        if (ctx.anonymous()) {
            return;
        }
        String kind = String.valueOf(ctx.kindCode() == null ? "" : ctx.kindCode()).trim().toUpperCase(Locale.ROOT);
        if ("CASH".equals(kind)) {
            return;
        }
        String email = String.valueOf(ctx.donorEmail() == null ? "" : ctx.donorEmail()).trim();
        if (email.isBlank()) {
            return;
        }

        String confirmUrl = buildConfirmShipUrl(ctx.campaignId(), ctx.itemId());
        String donorName = blankTo(ctx.donorName(), "bạn");
        String campaignName = blankTo(ctx.campaignName(), "chiến dịch");
        String itemName = blankTo(ctx.itemName(), "hạng mục");
        String subject = "TiNi Relief — Đăng ký ủng hộ đã được duyệt";

        String textBody = """
                Kính gửi %s,

                Đăng ký hỗ trợ "%s" cho chiến dịch "%s" đã được duyệt.

                Khi đã gửi hàng, vui lòng bấm liên kết sau để xác nhận:
                %s

                Trân trọng,
                Ban vận hành TiNi Relief
                """.formatted(donorName, itemName, campaignName, confirmUrl);

        String htmlBody = """
                <div style="font-family:Arial,sans-serif;line-height:1.55;color:#1f2937;max-width:560px">
                  <p>Kính gửi <strong>%s</strong>,</p>
                  <p>Đăng ký hỗ trợ <strong>%s</strong> cho chiến dịch <strong>%s</strong> đã được duyệt.</p>
                  <p>Khi đã gửi hàng, vui lòng xác nhận để ban vận hành theo dõi tiến độ:</p>
                  <p style="margin:22px 0">
                    <a href="%s" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#166534;color:#fff;text-decoration:none;font-weight:700">
                      Xác nhận gửi hàng
                    </a>
                  </p>
                  <p style="font-size:12px;color:#64748b">Nếu nút không hoạt động, mở liên kết: <a href="%s">%s</a></p>
                  <p>Trân trọng,<br/>Ban vận hành TiNi Relief</p>
                </div>
                """.formatted(donorName, escapeHtml(itemName), escapeHtml(campaignName), confirmUrl, confirmUrl, confirmUrl);

        mailService.sendHtml(email, subject, htmlBody, textBody);
    }

    private String buildConfirmShipUrl(UUID campaignId, UUID itemId) {
        String base = String.valueOf(publicBaseUrl == null ? "" : publicBaseUrl).trim();
        if (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        if (base.isBlank()) {
            base = "http://localhost:5173";
        }
        String path = "/my-donations/campaigns/" + campaignId;
        String query = "itemId=" + URLEncoder.encode(String.valueOf(itemId), StandardCharsets.UTF_8)
                + "&action=confirm-sent";
        return base + path + "?" + query;
    }

    private String blankTo(String value, String fallback) {
        String v = String.valueOf(value == null ? "" : value).trim();
        return v.isBlank() ? fallback : v;
    }

    private String escapeHtml(String raw) {
        return String.valueOf(raw == null ? "" : raw)
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}
