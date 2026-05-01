-- =============================================================================
-- Standalone example SQL — KHÔNG gắn vào pipeline build/deploy của project.
-- Mục đích: bổ sung cột + ví dụ INSERT cho hồ sơ TNV (form demo).
-- Chạy trên PostgreSQL (khuyến nghị: bản sao DB / môi trường dev).
-- Nếu thêm cột trên DB đang dùng bởi backend hiện tại: đảm bảo entity/SQL
-- app không bị xung đột (thường thêm cột nullable là an toàn cho code cũ).
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1) Mở rộng bảng volunteer_profile (một lần)
-- -----------------------------------------------------------------------------
ALTER TABLE public.volunteer_profile
    ADD COLUMN IF NOT EXISTS driver_license_class character varying(20),
    ADD COLUMN IF NOT EXISTS experience_note text,
    ADD COLUMN IF NOT EXISTS available_days jsonb,
    ADD COLUMN IF NOT EXISTS available_slots jsonb,
    ADD COLUMN IF NOT EXISTS preferred_shift text,
    ADD COLUMN IF NOT EXISTS skills_codes jsonb,
    ADD COLUMN IF NOT EXISTS skills_other text,
    ADD COLUMN IF NOT EXISTS area_codes jsonb,
    ADD COLUMN IF NOT EXISTS area_other text,
    ADD COLUMN IF NOT EXISTS consent_truth boolean,
    ADD COLUMN IF NOT EXISTS consent_safety boolean,
    ADD COLUMN IF NOT EXISTS consent_privacy boolean,
    ADD COLUMN IF NOT EXISTS consent_contact boolean,
    ADD COLUMN IF NOT EXISTS consents_accepted_at timestamp with time zone;

COMMENT ON COLUMN public.volunteer_profile.driver_license_class IS 'VD: NO, A1, B1, B2, C — khớp form has_driver_license';
COMMENT ON COLUMN public.volunteer_profile.available_days IS 'Mảng JSON: tên thứ trong tuần hoặc số 1-7';
COMMENT ON COLUMN public.volunteer_profile.available_slots IS 'Mảng JSON: Buổi sáng, Buổi chiều, ...';
COMMENT ON COLUMN public.volunteer_profile.skills_codes IS 'Mảng mã kỹ năng: FIELD_VERIFY, WAREHOUSE, ...';
COMMENT ON COLUMN public.volunteer_profile.area_codes IS 'Mảng khu vực: Huế, Đà Nẵng, ...';

-- -----------------------------------------------------------------------------
-- 2) Ví dụ: user_id phải tồn tại trong public.users (thay bằng UUID thật)
-- -----------------------------------------------------------------------------
-- Bỏ comment dòng UPDATE bên dưới và điền :your_volunteer_user_id

/*
UPDATE public.users SET
    email = 'minhan.volunteer@example.com',
    phone = '0905123456',
    full_name = 'Nguyễn Minh An',
    dob = DATE '1998-06-12'
WHERE id = '00000000-0000-0000-0000-000000000024'::uuid;
*/

-- -----------------------------------------------------------------------------
-- 3) UPSERT hồ sơ TNV đầy đủ (khớp cấu trúc form demo)
-- -----------------------------------------------------------------------------
-- Thay user_id bằng UUID user VOLUNTEER có sẵn trong seed (ví dụ volunteer.quynh)
INSERT INTO public.volunteer_profile (
    user_id,
    dob,
    address_text,
    cccd_number,
    driver_license_no,
    driver_license_class,
    emergency_name,
    emergency_phone,
    skills_note,
    area_note,
    experience_note,
    available_status,
    verified_status,
    available_days,
    available_slots,
    preferred_shift,
    skills_codes,
    skills_other,
    area_codes,
    area_other,
    consent_truth,
    consent_safety,
    consent_privacy,
    consent_contact,
    consents_accepted_at,
    updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000024'::uuid,
    DATE '1998-06-12',
    'Phường Thuận Hóa, TP Huế',
    '046199900123',
    'B2-4601234511',
    'B2',
    'Nguyễn Thị Lan',
    '0900000090',
    'Từng hỗ trợ kiểm đếm hàng, có xe bán tải nhỏ, biết lập biên bản hiện trường.',
    'Quen đường khu vực Thuận Hóa, Hương Long, có thể đi vùng ngập nếu đi theo đội.',
    'Đã tham gia đội thanh niên tình nguyện địa phương 2 năm.',
    'AVAILABLE',
    'PENDING',
    '["Thứ hai","Thứ ba","Thứ tư","Chủ nhật"]'::jsonb,
    '["Buổi sáng","Buổi chiều"]'::jsonb,
    'MORNING',
    '["FIELD_VERIFY","WAREHOUSE","DRIVER","REPORTING"]'::jsonb,
    NULL,
    '["Huế","Quảng Trị"]'::jsonb,
    NULL,
    true,
    true,
    true,
    true,
    now(),
    now()
)
ON CONFLICT (user_id) DO UPDATE SET
    dob = EXCLUDED.dob,
    address_text = EXCLUDED.address_text,
    cccd_number = EXCLUDED.cccd_number,
    driver_license_no = EXCLUDED.driver_license_no,
    driver_license_class = EXCLUDED.driver_license_class,
    emergency_name = EXCLUDED.emergency_name,
    emergency_phone = EXCLUDED.emergency_phone,
    skills_note = EXCLUDED.skills_note,
    area_note = EXCLUDED.area_note,
    experience_note = EXCLUDED.experience_note,
    available_status = EXCLUDED.available_status,
    verified_status = EXCLUDED.verified_status,
    available_days = EXCLUDED.available_days,
    available_slots = EXCLUDED.available_slots,
    preferred_shift = EXCLUDED.preferred_shift,
    skills_codes = EXCLUDED.skills_codes,
    skills_other = EXCLUDED.skills_other,
    area_codes = EXCLUDED.area_codes,
    area_other = EXCLUDED.area_other,
    consent_truth = EXCLUDED.consent_truth,
    consent_safety = EXCLUDED.consent_safety,
    consent_privacy = EXCLUDED.consent_privacy,
    consent_contact = EXCLUDED.consent_contact,
    consents_accepted_at = EXCLUDED.consents_accepted_at,
    updated_at = now();

-- -----------------------------------------------------------------------------
-- 4) File đính kèm: attachment + entity_attachment (một giao dịch, id rõ ràng)
-- Quy ước ví dụ: entity_type = 'VOLUNTEER_USER', entity_id = user_id
-- (Ứng dụng thật cần thống nhất chuỗi entity_type trong code.)
-- -----------------------------------------------------------------------------
WITH new_attachment AS (
    INSERT INTO public.attachment (
        id,
        uploader_user_id,
        file_url,
        mime_type,
        file_size,
        is_public,
        original_name,
        file_ext,
        storage_key,
        attachment_type,
        meta_json
    ) VALUES (
        gen_random_uuid(),
        '00000000-0000-0000-0000-000000000024'::uuid,
        '/media/uploads/volunteer/cccd_front_sample.jpg',
        'image/jpeg',
        102400,
        false,
        'cccd_front.jpg',
        'jpg',
        'volunteer/00000000-0000-0000-0000-000000000024/cccd_front_sample.jpg',
        'VOLUNTEER_CCCD_FRONT',
        '{"purpose":"identity_verification"}'::jsonb
    )
    RETURNING id
)
INSERT INTO public.entity_attachment (entity_type, entity_id, attachment_id)
SELECT
    'VOLUNTEER_USER',
    '00000000-0000-0000-0000-000000000024'::uuid,
    id
FROM new_attachment;

-- Lặp lại khối WITH…INSERT cho GPLX, chứng chỉ (đổi attachment_type, file_url, …).

COMMIT;

-- =============================================================================
-- Rollback thủ công (khi test xong trên DB clone):
-- ALTER TABLE ... DROP COLUMN IF EXISTS ... (từng cột đã thêm);
-- Xóa dòng entity_attachment / attachment liên quan.
-- =============================================================================
