-- =============================================================================
-- XÓA CHIẾN DỊCH: "Cứu trợ đồ án tốt nghiệp" (PostgreSQL schema v26)
-- =============================================================================
-- ID chiến dịch : 7b932b14-6bfc-4620-bd4d-15cc16ae16eb
-- ID yêu cầu     : 988a00ff-e703-4218-bbc8-c9ad02ed1baa (khối cuối file = tùy chọn)
-- Điểm tập kết   : 62000000-0000-0000-0000-000000000009 (bị tiep_nhan chặn nếu xóa sai thứ tự)
--
-- CÁCH CHẠY (pgAdmin / DBeaver):
--   1) Nếu vừa lỗi 25P02 hoặc 23001 → chạy MỘT DÒNG:  ROLLBACK;
--   2) Bật Auto-commit HOẶC chọn TOÀN BỘ khối từ BEGIN đến COMMIT → Execute (F5).
--   3) KHÔNG chạy từng dòng lẻ sau khi đã lỗi trong cùng transaction.
--   4) Khối "XÓA yeu_cau" ở cuối — CHẠY RIÊNG, sau khi xóa chiến dịch thành công.
-- =============================================================================

-- Bước 0: thoát transaction lỗi (chạy riêng nếu cần)
-- ROLLBACK;

BEGIN;

-- 1) Kiểm tra
SELECT id, yeu_cau_id, name, public_slug, status
FROM chien_dich
WHERE id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;

SELECT tn.id, tn.chien_dich_id, tn.diem_tap_ket_id
FROM tiep_nhan tn
WHERE tn.chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid
   OR tn.diem_tap_ket_id IN (
        SELECT dtk.id FROM diem_tap_ket dtk
        WHERE dtk.chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid
   );

-- 2) QUAN TRỌNG: tiep_nhan → diem_tap_ket = ON DELETE RESTRICT
--    Xóa hết tiếp nhận trước (tiep_nhan_item tự CASCADE)
DELETE FROM tiep_nhan
WHERE chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid
   OR diem_tap_ket_id IN (
        SELECT dtk.id FROM diem_tap_ket dtk
        WHERE dtk.chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid
   );

-- 3) Kho + tài sản
DELETE FROM kho
WHERE chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;

DELETE FROM tai_san_di_chuyen
WHERE tai_san_id IN (
    SELECT ts.id
    FROM tai_san ts
    JOIN dong_gop_item dgi ON dgi.id = ts.dong_gop_item_id
    JOIN dong_gop dg ON dg.id = dgi.dong_gop_id
    WHERE dg.chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid
);

DELETE FROM tai_san
WHERE id IN (
    SELECT ts.id
    FROM tai_san ts
    JOIN dong_gop_item dgi ON dgi.id = ts.dong_gop_item_id
    JOIN dong_gop dg ON dg.id = dgi.dong_gop_id
    WHERE dg.chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid
);

DELETE FROM su_co_tai_san
WHERE chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;

-- 4) Nhật ký / file (không CASCADE theo chien_dich)
DELETE FROM audit_log
WHERE (entity_type = 'chien_dich' AND entity_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid)
   OR (entity_type = 'dong_gop' AND entity_id IN (
        SELECT id FROM dong_gop
        WHERE chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid
   ));

DELETE FROM dieu_phoi_nhat_ky
WHERE entity_type = 'chien_dich'
  AND entity_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;

DELETE FROM entity_attachment
WHERE entity_type = 'chien_dich'
  AND entity_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;

DELETE FROM attachment a
WHERE a.id IN (
    '004cfa48-4144-4032-bcac-9f067e89eba9'::uuid,
    '04c5b91a-0a78-43d2-ab5b-bf757a24b376'::uuid
)
AND NOT EXISTS (
    SELECT 1 FROM entity_attachment ea WHERE ea.attachment_id = a.id
);

-- 5) Điểm tập kết / liên kết (sau khi không còn tiep_nhan)
DELETE FROM chien_dich_diem_tap_ket
WHERE chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;

DELETE FROM diem_cuu_tro
WHERE chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;

DELETE FROM diem_tap_ket
WHERE chien_dich_id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;

-- 6) Xóa chiến dịch (phần còn lại CASCADE: dong_gop, nhu_cau, thông báo mở CD, ...)
DELETE FROM chien_dich
WHERE id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;

-- 7) Kiểm tra
SELECT COUNT(*) AS con_lai FROM chien_dich
WHERE id = '7b932b14-6bfc-4620-bd4d-15cc16ae16eb'::uuid;
-- Phải = 0

COMMIT;

-- =============================================================================
-- TÙY CHỌN — XÓA YÊU CẦU GỐC (chạy file/transaction MỚI, sau khi bước trên OK)
-- =============================================================================
-- BEGIN;
-- DELETE FROM audit_log
-- WHERE entity_type = 'yeu_cau'
--   AND entity_id = '988a00ff-e703-4218-bbc8-c9ad02ed1baa'::uuid;
-- DELETE FROM dieu_phoi_nhat_ky
-- WHERE entity_type = 'yeu_cau'
--   AND entity_id = '988a00ff-e703-4218-bbc8-c9ad02ed1baa'::uuid;
-- DELETE FROM entity_attachment
-- WHERE entity_type = 'yeu_cau'
--   AND entity_id = '988a00ff-e703-4218-bbc8-c9ad02ed1baa'::uuid;
-- DELETE FROM yeu_cau
-- WHERE id = '988a00ff-e703-4218-bbc8-c9ad02ed1baa'::uuid;
-- COMMIT;
