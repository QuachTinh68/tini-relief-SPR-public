-- Mục tiêu: dọn gọn DB nhưng KHÔNG ảnh hưởng code hiện tại.
-- Chính sách an toàn: chỉ xóa đối tượng có độ tin cậy cao là không còn dùng trong source hiện tại.
--
-- PHƯƠNG PHÁP RÀ SOÁT (đã làm cho từng đối tượng):
--   (1) Không có entity Java (JPA) map tới cột/bảng này.
--   (2) Không có camelCase tương ứng trong backend (Java/DTO) và frontend (JS/JSX).
--   (3) Không có truy vấn SQL (native/JDBC) trong backend tham chiếu.
--   (4) Không có frontend nào sử dụng/đọc/ghi.
--   (5) Không tham chiếu bởi VIEW v_map_items.
--   (6) Không tham gia UNIQUE/CHECK/FK còn dùng.
--   (7) Không có index riêng cho cột (nếu có index, đã được đánh giá - chỉ xóa khi cột thực sự không dùng).
--
-- Lưu ý vận hành:
-- - Không dùng CASCADE để tránh xóa dây chuyền ngoài ý muốn.
-- - DROP COLUMN sẽ tự bỏ index/constraint nội tại của cột (không phải FK của bảng khác).
-- - Chạy bằng user có quyền DDL (postgres/owner).
-- - Backup DB trước khi chạy production.

BEGIN;

-- =============================================================================
-- 1) NHÓM "EMAIL/THÔNG BÁO MỞ CHIẾN DỊCH" - không còn dùng
-- =============================================================================

-- 1.1) Bảng template không còn dùng (flow đang ghi trực tiếp vào campaign_open_notification).
DROP TABLE IF EXISTS public.campaign_open_notification_template;

-- 1.2) Cột thuộc luồng webhook nhà cung cấp email - hiện không có code nào ghi/đọc.
ALTER TABLE public.campaign_open_notification
    DROP COLUMN IF EXISTS error_summary;

ALTER TABLE public.campaign_open_notification_recipient
    DROP COLUMN IF EXISTS provider_message_id;

ALTER TABLE public.campaign_open_notification_recipient
    DROP COLUMN IF EXISTS provider_response;

ALTER TABLE public.campaign_open_notification_recipient
    DROP COLUMN IF EXISTS delivered_at;

-- =============================================================================
-- 2) NHÓM "PUBLIC SHARE" - cột không còn dùng
-- =============================================================================
-- Trong AdminCampaignCloseoutReportJdbcRepository chỉ truy vấn:
--     EXISTS (SELECT 1 FROM public_share ps WHERE ps.chien_dich_id=? AND ps.revoked_at IS NULL)
-- Hai cột content_type và expires_at KHÔNG được tham chiếu ở bất kỳ chỗ nào trong backend/frontend.

ALTER TABLE public.public_share
    DROP COLUMN IF EXISTS content_type;

ALTER TABLE public.public_share
    DROP COLUMN IF EXISTS expires_at;

-- =============================================================================
-- 3) NHÓM "MERGE YEU_CAU" - cột không còn dùng
-- =============================================================================
-- yeu_cau.merge_note và yeu_cau.merged_at: không có code Java/JS nào đọc/ghi.
-- Việc gộp yêu cầu hiện chỉ dùng cột duplicate_of_id (vẫn được dùng trong AdminYeuCauJdbcRepository).
-- merge_note/merged_at là tàn dư của thiết kế cũ.

ALTER TABLE public.yeu_cau
    DROP COLUMN IF EXISTS merge_note;

ALTER TABLE public.yeu_cau
    DROP COLUMN IF EXISTS merged_at;

COMMIT;

-- =============================================================================
-- KHÔNG XÓA (đã cân nhắc nhưng giữ lại):
-- =============================================================================
-- chien_dich.support_status_updated_at:
--   - Code hiện không đọc/ghi trực tiếp cột này cho bảng chien_dich.
--   - NHƯNG cột này có 2 INDEX dành riêng:
--       * idx_chien_dich_is_sos        (support_status_updated_at DESC) WHERE is_sos = true
--       * idx_chien_dich_support_status (support_status, support_status_updated_at DESC)
--   - Cột đối xứng với yeu_cau.support_status_updated_at (đang được dùng).
--   - Trigger trg_chien_dich_support_status_log dựa trên thay đổi của support_status.
--   - Khuyến nghị: GIỮ LẠI, đây là cột audit/sort dành cho dashboard tương lai.
--
-- volunteer_profile.consent_safety / consent_privacy / consent_contact:
--   - Được GHI khi đăng ký tình nguyện viên (VolunteerJdbcRepository).
--   - Hiện chưa được đọc lại trong API profile (chỉ trả về consent_truth).
--   - Khuyến nghị: GIỮ LẠI vì đây là dữ liệu pháp lý/đồng thuận, có thể cần cho audit.
--
-- dieu_phoi_nhat_ky.from_status / to_status / note:
--   - Được điền tự động bởi trigger log_support_status_change().
--   - Code Java không trực tiếp insert/select các cột này, nhưng đây là bảng log.
--   - Khuyến nghị: GIỮ LẠI.
--
-- su_co_tai_san: bảng còn nguyên schema, code có thể đang lên kế hoạch sử dụng.
--   - Khuyến nghị: GIỮ LẠI cho đến khi có quyết định kinh doanh rõ ràng.
