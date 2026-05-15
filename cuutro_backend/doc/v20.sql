--
-- PostgreSQL database dump
--

\restrict Yv28fmYDovnk3KPbgmbWndahfrNdTgWFeiUxU0pqqhTrrMqv7cY1HvqhhfcXLCo

-- Dumped from database version 18.0
-- Dumped by pg_dump version 18.0

-- Started on 2026-05-15 20:49:00

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 3 (class 3079 OID 29915)
-- Name: citext; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS citext WITH SCHEMA public;


--
-- TOC entry 6709 (class 0 OID 0)
-- Dependencies: 3
-- Name: EXTENSION citext; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION citext IS 'data type for case-insensitive character strings';


--
-- TOC entry 2 (class 3079 OID 29877)
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- TOC entry 6710 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- TOC entry 4 (class 3079 OID 31591)
-- Name: postgis; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public;


--
-- TOC entry 6711 (class 0 OID 0)
-- Dependencies: 4
-- Name: EXTENSION postgis; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION postgis IS 'PostGIS geometry and geography spatial types and functions';


--
-- TOC entry 1752 (class 1247 OID 30028)
-- Name: account_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.account_role AS ENUM (
    'ADMIN',
    'USER',
    'VOLUNTEER'
);


ALTER TYPE public.account_role OWNER TO postgres;

--
-- TOC entry 1791 (class 1247 OID 30170)
-- Name: asset_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.asset_status AS ENUM (
    'ACTIVE_LOAN',
    'RETURN_PENDING',
    'RETURNED',
    'DAMAGED',
    'LOST'
);


ALTER TYPE public.asset_status OWNER TO postgres;

--
-- TOC entry 1950 (class 1247 OID 41023)
-- Name: campaign_open_notify_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.campaign_open_notify_status AS ENUM (
    'DRAFT',
    'PENDING',
    'PROCESSING',
    'SENT',
    'PARTIAL_FAILED',
    'FAILED',
    'CANCELLED'
);


ALTER TYPE public.campaign_open_notify_status OWNER TO postgres;

--
-- TOC entry 1980 (class 1247 OID 49424)
-- Name: campaign_report_source_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.campaign_report_source_role AS ENUM (
    'ADMIN',
    'VOLUNTEER'
);


ALTER TYPE public.campaign_report_source_role OWNER TO postgres;

--
-- TOC entry 1974 (class 1247 OID 49401)
-- Name: campaign_report_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.campaign_report_status AS ENUM (
    'DRAFT',
    'SUBMITTED',
    'NEED_MORE_INFO',
    'APPROVED',
    'PUBLISHED',
    'UNPUBLISHED',
    'REJECTED',
    'ARCHIVED'
);


ALTER TYPE public.campaign_report_status OWNER TO postgres;

--
-- TOC entry 1983 (class 1247 OID 49430)
-- Name: campaign_report_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.campaign_report_type AS ENUM (
    'FINAL_REPORT',
    'VOLUNTEER_REPORT',
    'FINANCIAL_REPORT',
    'DISTRIBUTION_REPORT'
);


ALTER TYPE public.campaign_report_type OWNER TO postgres;

--
-- TOC entry 1977 (class 1247 OID 49418)
-- Name: campaign_report_visibility; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.campaign_report_visibility AS ENUM (
    'INTERNAL',
    'PUBLIC'
);


ALTER TYPE public.campaign_report_visibility OWNER TO postgres;

--
-- TOC entry 1761 (class 1247 OID 30066)
-- Name: chien_dich_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.chien_dich_status AS ENUM (
    'DRAFT',
    'READY',
    'FUNDRAISING_OPEN',
    'FUNDRAISING_CLOSED',
    'OPERATING',
    'CLOSED',
    'ARCHIVED'
);


ALTER TYPE public.chien_dich_status OWNER TO postgres;

--
-- TOC entry 1776 (class 1247 OID 30128)
-- Name: donation_mode; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.donation_mode AS ENUM (
    'DONATE',
    'LOAN'
);


ALTER TYPE public.donation_mode OWNER TO postgres;

--
-- TOC entry 1773 (class 1247 OID 30110)
-- Name: dong_gop_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.dong_gop_status AS ENUM (
    'PLEDGED',
    'SCHEDULED',
    'PAID_PENDING_CONFIRM',
    'RECEIVED_PENDING_CONFIRM',
    'CONFIRMED',
    'NEED_MORE_INFO',
    'REJECTED',
    'CANCELLED'
);


ALTER TYPE public.dong_gop_status OWNER TO postgres;

--
-- TOC entry 1953 (class 1247 OID 41038)
-- Name: email_delivery_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.email_delivery_status AS ENUM (
    'PENDING',
    'SENT',
    'DELIVERED',
    'OPENED',
    'FAILED',
    'BOUNCED',
    'SKIPPED'
);


ALTER TYPE public.email_delivery_status OWNER TO postgres;

--
-- TOC entry 1803 (class 1247 OID 30218)
-- Name: issue_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.issue_status AS ENUM (
    'OPEN',
    'RESOLVED'
);


ALTER TYPE public.issue_status OWNER TO postgres;

--
-- TOC entry 1800 (class 1247 OID 30206)
-- Name: issue_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.issue_type AS ENUM (
    'DAMAGED',
    'LOST',
    'MISSING_PART',
    'LATE_RETURN',
    'OTHER',
    'CHECKED_OK'
);


ALTER TYPE public.issue_type OWNER TO postgres;

--
-- TOC entry 1788 (class 1247 OID 30154)
-- Name: kho_tx_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.kho_tx_type AS ENUM (
    'IN',
    'OUT',
    'TRANSFER_IN',
    'TRANSFER_OUT',
    'DISTRIBUTE',
    'RETURN',
    'ADJUST'
);


ALTER TYPE public.kho_tx_type OWNER TO postgres;

--
-- TOC entry 1785 (class 1247 OID 30148)
-- Name: kho_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.kho_type AS ENUM (
    'TAP_KET',
    'CUU_TRO'
);


ALTER TYPE public.kho_type OWNER TO postgres;

--
-- TOC entry 1764 (class 1247 OID 30082)
-- Name: need_kind; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.need_kind AS ENUM (
    'CASH',
    'ITEM',
    'SERVICE',
    'ASSET',
    'HUMAN'
);


ALTER TYPE public.need_kind OWNER TO postgres;

--
-- TOC entry 1767 (class 1247 OID 30094)
-- Name: need_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.need_status AS ENUM (
    'OPEN',
    'PARTIAL',
    'FULFILLED',
    'CLOSED'
);


ALTER TYPE public.need_status OWNER TO postgres;

--
-- TOC entry 1779 (class 1247 OID 30134)
-- Name: payment_method; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.payment_method AS ENUM (
    'BANK_TRANSFER',
    'CASH'
);


ALTER TYPE public.payment_method OWNER TO postgres;

--
-- TOC entry 1782 (class 1247 OID 30140)
-- Name: payment_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.payment_status AS ENUM (
    'PENDING',
    'VERIFIED',
    'REJECTED'
);


ALTER TYPE public.payment_status OWNER TO postgres;

--
-- TOC entry 1797 (class 1247 OID 30198)
-- Name: return_method; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.return_method AS ENUM (
    'DROPOFF',
    'PICKUP',
    'SHIP'
);


ALTER TYPE public.return_method OWNER TO postgres;

--
-- TOC entry 1794 (class 1247 OID 30182)
-- Name: return_request_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.return_request_status AS ENUM (
    'REQUESTED',
    'APPROVED',
    'SCHEDULED',
    'RETURNED_PENDING_CONFIRM',
    'CLOSED',
    'REJECTED',
    'ISSUE_OPEN'
);


ALTER TYPE public.return_request_status OWNER TO postgres;

--
-- TOC entry 1758 (class 1247 OID 30056)
-- Name: severity_level; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.severity_level AS ENUM (
    'LOW',
    'MEDIUM',
    'HIGH',
    'CRITICAL'
);


ALTER TYPE public.severity_level OWNER TO postgres;

--
-- TOC entry 1956 (class 1247 OID 41054)
-- Name: signature_mode; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.signature_mode AS ENUM (
    'NONE',
    'VISUAL',
    'VISUAL_QR'
);


ALTER TYPE public.signature_mode OWNER TO postgres;

--
-- TOC entry 1932 (class 1247 OID 32680)
-- Name: support_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.support_status AS ENUM (
    'UNASSIGNED',
    'TEAM_EN_ROUTE',
    'PARTIAL',
    'SUFFICIENT',
    'COMPLETED'
);


ALTER TYPE public.support_status OWNER TO postgres;

--
-- TOC entry 1770 (class 1247 OID 30104)
-- Name: tracking_method; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.tracking_method AS ENUM (
    'BULK',
    'SERIAL'
);


ALTER TYPE public.tracking_method OWNER TO postgres;

--
-- TOC entry 1749 (class 1247 OID 30021)
-- Name: user_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.user_status AS ENUM (
    'ACTIVE',
    'SUSPENDED',
    'DELETED'
);


ALTER TYPE public.user_status OWNER TO postgres;

--
-- TOC entry 1755 (class 1247 OID 30036)
-- Name: yeu_cau_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.yeu_cau_status AS ENUM (
    'DRAFT',
    'SUBMITTED',
    'NEED_MORE_INFO',
    'TRIAGE_PENDING',
    'FIELD_VERIFYING',
    'VERIFIED',
    'REJECTED',
    'CONVERTED_TO_CAMPAIGN',
    'CLOSED'
);


ALTER TYPE public.yeu_cau_status OWNER TO postgres;

--
-- TOC entry 521 (class 1255 OID 32694)
-- Name: log_support_status_change(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.log_support_status_change() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_actor uuid;
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.support_status IS DISTINCT FROM NEW.support_status THEN
    BEGIN
      v_actor := NULLIF(current_setting('app.user_id', true), '')::uuid;
    EXCEPTION
      WHEN others THEN
        v_actor := NULL;
    END;

    INSERT INTO public.dieu_phoi_nhat_ky (
      entity_type,
      entity_id,
      from_status,
      to_status,
      actor_user_id,
      note
    ) VALUES (
      TG_ARGV[0],
      NEW.id,
      OLD.support_status,
      NEW.support_status,
      v_actor,
      'Auto log from trigger'
    );
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION public.log_support_status_change() OWNER TO postgres;

--
-- TOC entry 438 (class 1255 OID 32691)
-- Name: normalize_map_address(text); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.normalize_map_address(input_text text) RETURNS text
    LANGUAGE sql IMMUTABLE
    AS $$
  SELECT NULLIF(
    trim(regexp_replace(lower(coalesce(input_text, '')), '\s+', ' ', 'g')),
    ''
  );
$$;


ALTER FUNCTION public.normalize_map_address(input_text text) OWNER TO postgres;

--
-- TOC entry 1059 (class 1255 OID 32692)
-- Name: sync_point_cols(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.sync_point_cols() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.lat IS NULL OR NEW.lng IS NULL THEN
    NEW.geom := NULL;
    NEW.geo := NULL;
  ELSE
    NEW.geom := ST_SetSRID(
      ST_MakePoint(NEW.lng::double precision, NEW.lat::double precision),
      4326
    );
    NEW.geo := NEW.geom::geography;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION public.sync_point_cols() OWNER TO postgres;

--
-- TOC entry 538 (class 1255 OID 32693)
-- Name: sync_yeu_cau_map_fields(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.sync_yeu_cau_map_fields() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.lat IS NULL OR NEW.lng IS NULL THEN
    NEW.geom := NULL;
    NEW.geo := NULL;
  ELSE
    NEW.geom := ST_SetSRID(
      ST_MakePoint(NEW.lng::double precision, NEW.lat::double precision),
      4326
    );
    NEW.geo := NEW.geom::geography;
  END IF;

  NEW.normalized_address := public.normalize_map_address(NEW.address_text);

  IF NEW.normalized_address IS NULL AND NEW.lat IS NULL AND NEW.lng IS NULL THEN
    NEW.location_hash := NULL;
  ELSE
    NEW.location_hash := encode(
      digest(
        coalesce(NEW.normalized_address, '') || '|' ||
        coalesce(round(NEW.lat::numeric, 4)::text, '') || '|' ||
        coalesce(round(NEW.lng::numeric, 4)::text, ''),
        'sha256'
      ),
      'hex'
    );
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION public.sync_yeu_cau_map_fields() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 227 (class 1259 OID 30273)
-- Name: attachment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attachment (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    uploader_user_id uuid,
    file_url text NOT NULL,
    mime_type text,
    file_size bigint,
    checksum text,
    is_public boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    original_name text,
    file_ext character varying(20),
    storage_key text,
    attachment_type character varying(50),
    meta_json jsonb
);


ALTER TABLE public.attachment OWNER TO postgres;

--
-- TOC entry 255 (class 1259 OID 31030)
-- Name: audit_log; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    action text NOT NULL,
    actor_user_id uuid,
    at_time timestamp with time zone DEFAULT now() NOT NULL,
    before_json jsonb,
    after_json jsonb
);


ALTER TABLE public.audit_log OWNER TO postgres;

--
-- TOC entry 254 (class 1259 OID 31000)
-- Name: bao_cao_hien_truong; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bao_cao_hien_truong (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    hoat_dong_id uuid NOT NULL,
    submitted_by uuid,
    submitted_at timestamp with time zone DEFAULT now() NOT NULL,
    lat numeric(10,7),
    lng numeric(10,7),
    content text,
    status text DEFAULT 'SUBMITTED'::text NOT NULL,
    approved_by_admin uuid,
    approved_at timestamp with time zone
);


ALTER TABLE public.bao_cao_hien_truong OWNER TO postgres;

--
-- TOC entry 268 (class 1259 OID 41068)
-- Name: campaign_open_notification; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campaign_open_notification (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid NOT NULL,
    triggered_by_admin uuid,
    triggered_at timestamp with time zone DEFAULT now() NOT NULL,
    event_type text DEFAULT 'CAMPAIGN_OPENED'::text NOT NULL,
    status public.campaign_open_notify_status DEFAULT 'DRAFT'::public.campaign_open_notify_status NOT NULL,
    subject text NOT NULL,
    body_html text,
    body_text text,
    custom_message text,
    recipient_count integer DEFAULT 0 NOT NULL,
    success_count integer DEFAULT 0 NOT NULL,
    failed_count integer DEFAULT 0 NOT NULL,
    send_test_to_self boolean DEFAULT false NOT NULL,
    include_signed_pdf boolean DEFAULT true NOT NULL,
    signature_mode public.signature_mode DEFAULT 'VISUAL'::public.signature_mode NOT NULL,
    signer_user_id uuid,
    signer_name text,
    signer_role text,
    signed_at timestamp with time zone,
    signed_attachment_id uuid,
    verify_token character varying(120),
    document_hash character varying(128),
    payload_snapshot jsonb,
    error_summary text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.campaign_open_notification OWNER TO postgres;

--
-- TOC entry 269 (class 1259 OID 41129)
-- Name: campaign_open_notification_recipient; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campaign_open_notification_recipient (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    notification_id uuid NOT NULL,
    user_id uuid,
    email public.citext NOT NULL,
    full_name text,
    recipient_type text DEFAULT 'USER'::text NOT NULL,
    is_to boolean DEFAULT true NOT NULL,
    delivery_status public.email_delivery_status DEFAULT 'PENDING'::public.email_delivery_status NOT NULL,
    provider_message_id text,
    provider_response jsonb,
    sent_at timestamp with time zone,
    delivered_at timestamp with time zone,
    opened_at timestamp with time zone,
    failed_at timestamp with time zone,
    error_message text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_con_recipient_has_target CHECK (((user_id IS NOT NULL) OR (email IS NOT NULL)))
);


ALTER TABLE public.campaign_open_notification_recipient OWNER TO postgres;

--
-- TOC entry 270 (class 1259 OID 41163)
-- Name: campaign_open_notification_template; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campaign_open_notification_template (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code character varying(50) NOT NULL,
    name text NOT NULL,
    subject_template text NOT NULL,
    body_html_template text,
    body_text_template text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.campaign_open_notification_template OWNER TO postgres;

--
-- TOC entry 273 (class 1259 OID 49439)
-- Name: campaign_report; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campaign_report (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    campaign_id uuid NOT NULL,
    title text NOT NULL,
    summary text,
    public_title text,
    public_summary text,
    report_type public.campaign_report_type DEFAULT 'FINAL_REPORT'::public.campaign_report_type NOT NULL,
    source_role public.campaign_report_source_role NOT NULL,
    created_by uuid,
    pdf_attachment_id uuid,
    status public.campaign_report_status DEFAULT 'DRAFT'::public.campaign_report_status NOT NULL,
    visibility public.campaign_report_visibility DEFAULT 'INTERNAL'::public.campaign_report_visibility NOT NULL,
    version_no integer DEFAULT 1 NOT NULL,
    is_featured boolean DEFAULT false NOT NULL,
    is_public_safe boolean DEFAULT false NOT NULL,
    closeout_snapshot_json jsonb,
    reviewed_by uuid,
    reviewed_at timestamp with time zone,
    review_note text,
    published_by uuid,
    published_at timestamp with time zone,
    unpublished_by uuid,
    unpublished_at timestamp with time zone,
    unpublished_reason text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.campaign_report OWNER TO postgres;

--
-- TOC entry 236 (class 1259 OID 30477)
-- Name: campaign_role; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campaign_role (
    code character varying(50) NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.campaign_role OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 30414)
-- Name: chien_dich; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chien_dich (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    yeu_cau_id uuid,
    name text NOT NULL,
    description text,
    public_slug character varying(120),
    fundraising_start_at timestamp with time zone,
    fundraising_end_at timestamp with time zone,
    status public.chien_dich_status DEFAULT 'DRAFT'::public.chien_dich_status NOT NULL,
    created_by_admin uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    verified_by_admin uuid,
    verified_at timestamp with time zone,
    support_status public.support_status DEFAULT 'UNASSIGNED'::public.support_status NOT NULL,
    support_status_updated_at timestamp with time zone DEFAULT now() NOT NULL,
    is_sos boolean DEFAULT false NOT NULL,
    opened_by_admin uuid,
    opened_at timestamp with time zone,
    open_notification_sent_at timestamp with time zone,
    last_open_notification_id uuid,
    last_open_notification_status public.campaign_open_notify_status
);


ALTER TABLE public.chien_dich OWNER TO postgres;

--
-- TOC entry 265 (class 1259 OID 32762)
-- Name: chien_dich_danh_muc; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chien_dich_danh_muc (
    chien_dich_id uuid NOT NULL,
    danh_muc_id uuid NOT NULL,
    is_primary boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.chien_dich_danh_muc OWNER TO postgres;

--
-- TOC entry 271 (class 1259 OID 41185)
-- Name: chien_dich_diem_tap_ket; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chien_dich_diem_tap_ket (
    chien_dich_id uuid NOT NULL,
    diem_tap_ket_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    created_by_admin uuid
);


ALTER TABLE public.chien_dich_diem_tap_ket OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 30486)
-- Name: chien_dich_user_role; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chien_dich_user_role (
    chien_dich_id uuid NOT NULL,
    user_id uuid NOT NULL,
    role_code character varying(50) NOT NULL,
    assigned_by uuid,
    assigned_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.chien_dich_user_role OWNER TO postgres;

--
-- TOC entry 263 (class 1259 OID 32722)
-- Name: danh_muc; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.danh_muc (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code character varying(50) NOT NULL,
    name text NOT NULL,
    description text,
    icon_key character varying(50),
    sort_order integer DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.danh_muc OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 30443)
-- Name: diem_cuu_tro; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.diem_cuu_tro (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid NOT NULL,
    name text NOT NULL,
    address_text text,
    lat numeric(10,7),
    lng numeric(10,7),
    contact_name text,
    contact_phone character varying(20),
    geom public.geometry(Point,4326),
    geo public.geography(Point,4326)
);


ALTER TABLE public.diem_cuu_tro OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 30460)
-- Name: diem_tap_ket; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.diem_tap_ket (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid,
    name text NOT NULL,
    address_text text,
    lat numeric(10,7),
    lng numeric(10,7),
    contact_name text,
    contact_phone character varying(20),
    capacity_json jsonb,
    geom public.geometry(Point,4326),
    geo public.geography(Point,4326)
);


ALTER TABLE public.diem_tap_ket OWNER TO postgres;

--
-- TOC entry 266 (class 1259 OID 32783)
-- Name: dieu_phoi_nhat_ky; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dieu_phoi_nhat_ky (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    from_status public.support_status,
    to_status public.support_status NOT NULL,
    actor_user_id uuid,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT dieu_phoi_nhat_ky_entity_type_check CHECK ((entity_type = ANY (ARRAY['yeu_cau'::text, 'chien_dich'::text])))
);


ALTER TABLE public.dieu_phoi_nhat_ky OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 30555)
-- Name: dong_gop; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dong_gop (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid NOT NULL,
    user_id uuid,
    is_anonymous boolean DEFAULT false NOT NULL,
    message text,
    status public.dong_gop_status DEFAULT 'PLEDGED'::public.dong_gop_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    donor_display_name text
);


ALTER TABLE public.dong_gop OWNER TO postgres;

--
-- TOC entry 6728 (class 0 OID 0)
-- Dependencies: 239
-- Name: COLUMN dong_gop.donor_display_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dong_gop.donor_display_name IS 'Họ tên do người ủng hộ nhập (khách), khi không ẩn danh';


--
-- TOC entry 240 (class 1259 OID 30583)
-- Name: dong_gop_item; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.dong_gop_item (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    dong_gop_id uuid NOT NULL,
    nhu_cau_id uuid,
    kind public.need_kind NOT NULL,
    vat_pham_id uuid,
    ten_tu_do text,
    unit text,
    mode public.donation_mode DEFAULT 'DONATE'::public.donation_mode NOT NULL,
    pledged_qty numeric(18,3),
    pledged_amount numeric(18,2),
    expected_return_at timestamp with time zone,
    note text,
    admin_line_status text DEFAULT 'PENDING'::text NOT NULL,
    donor_ship_confirmed_at timestamp with time zone,
    CONSTRAINT ck_dg_item_cash CHECK ((((kind = 'CASH'::public.need_kind) AND (pledged_amount IS NOT NULL) AND (pledged_qty IS NULL)) OR ((kind <> 'CASH'::public.need_kind) AND ((pledged_qty IS NOT NULL) OR (pledged_amount IS NOT NULL))))),
    CONSTRAINT ck_dg_item_loan CHECK ((((mode = 'LOAN'::public.donation_mode) AND (kind = 'ASSET'::public.need_kind)) OR (mode = 'DONATE'::public.donation_mode))),
    CONSTRAINT ck_dg_item_name CHECK (((vat_pham_id IS NOT NULL) OR (ten_tu_do IS NOT NULL) OR (kind = 'CASH'::public.need_kind))),
    CONSTRAINT dong_gop_item_admin_line_status_check CHECK (((admin_line_status IS NULL) OR (admin_line_status = ANY (ARRAY['PENDING'::text, 'APPROVED'::text, 'CONFIRMED'::text, 'REJECTED'::text]))))
);


ALTER TABLE public.dong_gop_item OWNER TO postgres;

--
-- TOC entry 6730 (class 0 OID 0)
-- Dependencies: 240
-- Name: COLUMN dong_gop_item.donor_ship_confirmed_at; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.dong_gop_item.donor_ship_confirmed_at IS 'When donor tapped «Xác nhận gửi» for this line only (independent of other lines on same dong_gop).';


--
-- TOC entry 228 (class 1259 OID 30292)
-- Name: entity_attachment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.entity_attachment (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid NOT NULL,
    attachment_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.entity_attachment OWNER TO postgres;

--
-- TOC entry 274 (class 1259 OID 49501)
-- Name: flyway_schema_history; Type: TABLE; Schema: public; Owner: cuutro_user
--

CREATE TABLE public.flyway_schema_history (
    installed_rank integer NOT NULL,
    version character varying(50),
    description character varying(200) NOT NULL,
    type character varying(20) NOT NULL,
    script character varying(1000) NOT NULL,
    checksum integer,
    installed_by character varying(100) NOT NULL,
    installed_on timestamp without time zone DEFAULT now() NOT NULL,
    execution_time integer NOT NULL,
    success boolean NOT NULL
);


ALTER TABLE public.flyway_schema_history OWNER TO cuutro_user;

--
-- TOC entry 241 (class 1259 OID 30616)
-- Name: giao_dich_tien; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.giao_dich_tien (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    dong_gop_id uuid NOT NULL,
    amount numeric(18,2) NOT NULL,
    method public.payment_method NOT NULL,
    bank_ref text,
    evidence_attachment_id uuid,
    status public.payment_status DEFAULT 'PENDING'::public.payment_status NOT NULL,
    paid_at timestamp with time zone,
    verified_by_admin uuid,
    verified_at timestamp with time zone,
    counterparty_name text
);


ALTER TABLE public.giao_dich_tien OWNER TO postgres;

--
-- TOC entry 6733 (class 0 OID 0)
-- Dependencies: 241
-- Name: COLUMN giao_dich_tien.counterparty_name; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.giao_dich_tien.counterparty_name IS 'Tên người chuyển trích từ mô tả sao kê ngân hàng sau khi khớp';


--
-- TOC entry 253 (class 1259 OID 30975)
-- Name: hoat_dong; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hoat_dong (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid NOT NULL,
    title text NOT NULL,
    description text,
    start_at timestamp with time zone,
    end_at timestamp with time zone,
    status text DEFAULT 'OPEN'::text NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.hoat_dong OWNER TO postgres;

--
-- TOC entry 244 (class 1259 OID 30713)
-- Name: kho; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.kho (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid NOT NULL,
    kho_type public.kho_type NOT NULL,
    diem_tap_ket_id uuid,
    diem_cuu_tro_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_kho_exactly_one_ref CHECK ((((diem_tap_ket_id IS NOT NULL) AND (diem_cuu_tro_id IS NULL)) OR ((diem_tap_ket_id IS NULL) AND (diem_cuu_tro_id IS NOT NULL))))
);


ALTER TABLE public.kho OWNER TO postgres;

--
-- TOC entry 246 (class 1259 OID 30763)
-- Name: kho_giao_dich; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.kho_giao_dich (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    kho_id uuid NOT NULL,
    tx_type public.kho_tx_type NOT NULL,
    vat_pham_id uuid,
    qty numeric(18,3),
    ref_type text,
    ref_id uuid,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    note text
);


ALTER TABLE public.kho_giao_dich OWNER TO postgres;

--
-- TOC entry 257 (class 1259 OID 31569)
-- Name: lich_su_bien_dong_tk; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lich_su_bien_dong_tk (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ma_gd_ngoai text NOT NULL,
    so_tai_khoan text NOT NULL,
    mo_ta text,
    so_tien numeric(18,2) NOT NULL,
    thoi_diem timestamp with time zone NOT NULL,
    nguon_sync text DEFAULT 'GOOGLE_APPS_SCRIPT'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.lich_su_bien_dong_tk OWNER TO postgres;

--
-- TOC entry 238 (class 1259 OID 30517)
-- Name: nhu_cau; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.nhu_cau (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid NOT NULL,
    kind public.need_kind NOT NULL,
    vat_pham_id uuid,
    ten_tu_do text,
    unit text,
    required_qty numeric(18,3),
    required_amount numeric(18,2),
    estimated_unit_value numeric(18,2),
    allow_partial boolean DEFAULT true NOT NULL,
    allow_cash_equivalent boolean DEFAULT false NOT NULL,
    allow_substitution boolean DEFAULT false NOT NULL,
    return_required boolean DEFAULT false NOT NULL,
    priority integer DEFAULT 3 NOT NULL,
    status public.need_status DEFAULT 'OPEN'::public.need_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_need_cash CHECK ((((kind = 'CASH'::public.need_kind) AND (required_amount IS NOT NULL) AND (required_qty IS NULL)) OR ((kind <> 'CASH'::public.need_kind) AND ((required_qty IS NOT NULL) OR (required_amount IS NOT NULL))))),
    CONSTRAINT ck_need_name CHECK (((vat_pham_id IS NOT NULL) OR (ten_tu_do IS NOT NULL)))
);


ALTER TABLE public.nhu_cau OWNER TO postgres;

--
-- TOC entry 251 (class 1259 OID 30920)
-- Name: phieu_hoan_tra; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.phieu_hoan_tra (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    return_request_id uuid NOT NULL,
    processed_by_user_id uuid,
    returned_at timestamp with time zone,
    status text DEFAULT 'RETURNED_PENDING_CONFIRM'::text NOT NULL,
    note text
);


ALTER TABLE public.phieu_hoan_tra OWNER TO postgres;

--
-- TOC entry 256 (class 1259 OID 31051)
-- Name: public_share; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.public_share (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid NOT NULL,
    token character varying(80) NOT NULL,
    content_type text DEFAULT 'LEDGER'::text NOT NULL,
    expires_at timestamp with time zone,
    revoked_at timestamp with time zone,
    created_by_admin uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.public_share OWNER TO postgres;

--
-- TOC entry 252 (class 1259 OID 30943)
-- Name: su_co_tai_san; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.su_co_tai_san (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid,
    tai_san_id uuid NOT NULL,
    issue_type public.issue_type NOT NULL,
    description text NOT NULL,
    status public.issue_status DEFAULT 'OPEN'::public.issue_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    resolved_by_admin uuid,
    resolved_at timestamp with time zone,
    resolution_note text
);


ALTER TABLE public.su_co_tai_san OWNER TO postgres;

--
-- TOC entry 247 (class 1259 OID 30793)
-- Name: tai_san; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tai_san (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    vat_pham_id uuid NOT NULL,
    owner_user_id uuid,
    dong_gop_item_id uuid,
    asset_tag character varying(80),
    serial_no text,
    status public.asset_status DEFAULT 'ACTIVE_LOAN'::public.asset_status NOT NULL,
    condition_note text,
    current_kho_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.tai_san OWNER TO postgres;

--
-- TOC entry 248 (class 1259 OID 30831)
-- Name: tai_san_di_chuyen; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tai_san_di_chuyen (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tai_san_id uuid NOT NULL,
    from_kho_id uuid,
    to_kho_id uuid,
    moved_by uuid,
    moved_at timestamp with time zone DEFAULT now() NOT NULL,
    note text
);


ALTER TABLE public.tai_san_di_chuyen OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 30384)
-- Name: tien_tram; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tien_tram (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    yeu_cau_id uuid NOT NULL,
    assigned_user_id uuid,
    authority_contact text,
    result_json jsonb,
    status text DEFAULT 'SUBMITTED'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    verified_by_admin uuid,
    verified_at timestamp with time zone
);


ALTER TABLE public.tien_tram OWNER TO postgres;

--
-- TOC entry 242 (class 1259 OID 30646)
-- Name: tiep_nhan; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tiep_nhan (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid NOT NULL,
    diem_tap_ket_id uuid NOT NULL,
    received_by_user_id uuid,
    received_at timestamp with time zone DEFAULT now() NOT NULL,
    admin_confirmed_by uuid,
    admin_confirmed_at timestamp with time zone,
    status text DEFAULT 'RECEIVED_PENDING_CONFIRM'::text NOT NULL,
    note text
);


ALTER TABLE public.tiep_nhan OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 30683)
-- Name: tiep_nhan_item; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tiep_nhan_item (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tiep_nhan_id uuid NOT NULL,
    dong_gop_item_id uuid,
    kind public.need_kind NOT NULL,
    vat_pham_id uuid,
    ten_tu_do text,
    unit text,
    received_qty numeric(18,3),
    condition_note text,
    mode public.donation_mode DEFAULT 'DONATE'::public.donation_mode NOT NULL,
    expected_return_at timestamp with time zone,
    CONSTRAINT ck_tn_item_name CHECK (((vat_pham_id IS NOT NULL) OR (ten_tu_do IS NOT NULL) OR (kind = 'CASH'::public.need_kind)))
);


ALTER TABLE public.tiep_nhan_item OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 30741)
-- Name: ton_kho; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ton_kho (
    kho_id uuid NOT NULL,
    vat_pham_id uuid NOT NULL,
    qty numeric(18,3) DEFAULT 0 NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ck_ton_kho_nonneg CHECK ((qty >= (0)::numeric))
);


ALTER TABLE public.ton_kho OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 30245)
-- Name: user_account_role; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_account_role (
    user_id uuid NOT NULL,
    role public.account_role DEFAULT 'USER'::public.account_role NOT NULL
);


ALTER TABLE public.user_account_role OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 30223)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email public.citext,
    phone character varying(20),
    password_hash text NOT NULL,
    full_name text NOT NULL,
    avatar_url text,
    status public.user_status DEFAULT 'ACTIVE'::public.user_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    dob date,
    address_text text,
    CONSTRAINT ck_users_contact CHECK (((email IS NOT NULL) OR (phone IS NOT NULL)))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 30312)
-- Name: yeu_cau; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.yeu_cau (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    requester_user_id uuid,
    created_by_user_id uuid,
    title text NOT NULL,
    description text NOT NULL,
    severity public.severity_level DEFAULT 'MEDIUM'::public.severity_level NOT NULL,
    status public.yeu_cau_status DEFAULT 'SUBMITTED'::public.yeu_cau_status NOT NULL,
    contact_name text,
    contact_phone character varying(20),
    address_text text,
    lat numeric(10,7),
    lng numeric(10,7),
    affected_people integer,
    vulnerable_json jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    geom public.geometry(Point,4326),
    geo public.geography(Point,4326),
    verified_by_admin uuid,
    verified_at timestamp with time zone,
    support_status public.support_status DEFAULT 'UNASSIGNED'::public.support_status NOT NULL,
    support_status_updated_at timestamp with time zone DEFAULT now() NOT NULL,
    is_sos boolean DEFAULT false NOT NULL,
    normalized_address text,
    location_hash character varying(64),
    duplicate_of_id uuid,
    merged_at timestamp with time zone,
    merge_note text,
    request_submitter_type text DEFAULT 'SELF'::text NOT NULL,
    CONSTRAINT chk_yeu_cau_request_submitter_type CHECK ((request_submitter_type = ANY (ARRAY['SELF'::text, 'REPRESENTATIVE'::text, 'LOCAL_AUTHORITY'::text, 'VOLUNTEER'::text, 'ADMIN_IMPORT'::text, 'ORGANIZATION'::text])))
);


ALTER TABLE public.yeu_cau OWNER TO postgres;

--
-- TOC entry 264 (class 1259 OID 32741)
-- Name: yeu_cau_danh_muc; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.yeu_cau_danh_muc (
    yeu_cau_id uuid NOT NULL,
    danh_muc_id uuid NOT NULL,
    is_primary boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.yeu_cau_danh_muc OWNER TO postgres;

--
-- TOC entry 267 (class 1259 OID 32825)
-- Name: v_map_items; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.v_map_items AS
 WITH yeu_cau_cat AS (
         SELECT ydm.yeu_cau_id,
            array_agg(dm.code ORDER BY dm.sort_order, dm.code) AS category_codes
           FROM (public.yeu_cau_danh_muc ydm
             JOIN public.danh_muc dm ON ((dm.id = ydm.danh_muc_id)))
          GROUP BY ydm.yeu_cau_id
        ), chien_dich_cat AS (
         SELECT cdm.chien_dich_id,
            array_agg(dm.code ORDER BY dm.sort_order, dm.code) AS category_codes
           FROM (public.chien_dich_danh_muc cdm
             JOIN public.danh_muc dm ON ((dm.id = cdm.danh_muc_id)))
          GROUP BY cdm.chien_dich_id
        ), chien_dich_point AS (
         SELECT c.id AS chien_dich_id,
            COALESCE(y.address_text, dc.address_text, dt.address_text) AS address_text,
            COALESCE(y.geom, dc.geom, dt.geom) AS geom,
            COALESCE(y.geo, dc.geo, dt.geo) AS geo,
            COALESCE(c.verified_at, y.verified_at) AS verified_at,
            COALESCE(c.verified_by_admin, y.verified_by_admin) AS verified_by_admin,
            (c.is_sos OR COALESCE(y.is_sos, false)) AS is_sos,
            (y.severity)::text AS severity
           FROM (((public.chien_dich c
             LEFT JOIN public.yeu_cau y ON ((y.id = c.yeu_cau_id)))
             LEFT JOIN LATERAL ( SELECT d.address_text,
                    d.geom,
                    d.geo
                   FROM public.diem_cuu_tro d
                  WHERE ((d.chien_dich_id = c.id) AND (d.geom IS NOT NULL))
                  ORDER BY d.id
                 LIMIT 1) dc ON (true))
             LEFT JOIN LATERAL ( SELECT d.address_text,
                    d.geom,
                    d.geo
                   FROM public.diem_tap_ket d
                  WHERE ((d.chien_dich_id = c.id) AND (d.geom IS NOT NULL))
                  ORDER BY d.id
                 LIMIT 1) dt ON (true))
        )
 SELECT 'yeu_cau'::text AS item_type,
    y.id AS item_id,
    NULL::uuid AS source_yeu_cau_id,
    y.title,
    y.description,
    (y.status)::text AS workflow_status,
    (y.support_status)::text AS support_status,
    (y.severity)::text AS severity,
    y.is_sos,
    (y.verified_at IS NOT NULL) AS is_verified,
    y.verified_at,
    y.verified_by_admin,
    y.address_text,
    y.geom,
    y.geo,
    y.updated_at,
    y.affected_people,
    COALESCE(yc.category_codes, (ARRAY[]::text[])::character varying[]) AS category_codes,
    y.duplicate_of_id
   FROM (public.yeu_cau y
     LEFT JOIN yeu_cau_cat yc ON ((yc.yeu_cau_id = y.id)))
  WHERE (y.duplicate_of_id IS NULL)
UNION ALL
 SELECT 'chien_dich'::text AS item_type,
    c.id AS item_id,
    c.yeu_cau_id AS source_yeu_cau_id,
    c.name AS title,
    c.description,
    (c.status)::text AS workflow_status,
    (c.support_status)::text AS support_status,
    cp.severity,
    cp.is_sos,
    (cp.verified_at IS NOT NULL) AS is_verified,
    cp.verified_at,
    cp.verified_by_admin,
    cp.address_text,
    cp.geom,
    cp.geo,
    c.updated_at,
    NULL::integer AS affected_people,
    COALESCE(cc.category_codes, (ARRAY[]::text[])::character varying[]) AS category_codes,
    NULL::uuid AS duplicate_of_id
   FROM ((public.chien_dich c
     LEFT JOIN chien_dich_point cp ON ((cp.chien_dich_id = c.id)))
     LEFT JOIN chien_dich_cat cc ON ((cc.chien_dich_id = c.id)));


ALTER VIEW public.v_map_items OWNER TO postgres;

--
-- TOC entry 230 (class 1259 OID 30343)
-- Name: vat_pham; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vat_pham (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code character varying(50),
    name text NOT NULL,
    kind_default public.need_kind NOT NULL,
    unit_default text,
    tracking public.tracking_method DEFAULT 'BULK'::public.tracking_method NOT NULL,
    default_estimated_value numeric(18,2),
    is_active boolean DEFAULT true NOT NULL
);


ALTER TABLE public.vat_pham OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 30258)
-- Name: volunteer_profile; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.volunteer_profile (
    user_id uuid NOT NULL,
    dob date,
    address_text text,
    cccd_number character varying(20),
    driver_license_no character varying(30),
    emergency_name text,
    emergency_phone character varying(20),
    skills_note text,
    area_note text,
    available_status text,
    verified_status text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    driver_license_class character varying(20),
    experience_note text,
    available_days jsonb,
    available_slots jsonb,
    preferred_shift text,
    skills_codes jsonb,
    skills_other text,
    area_codes jsonb,
    area_other text,
    consent_truth boolean,
    consent_safety boolean,
    consent_privacy boolean,
    consent_contact boolean,
    consents_accepted_at timestamp with time zone
);


ALTER TABLE public.volunteer_profile OWNER TO postgres;

--
-- TOC entry 6755 (class 0 OID 0)
-- Dependencies: 226
-- Name: COLUMN volunteer_profile.driver_license_class; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.volunteer_profile.driver_license_class IS 'VD: NO, A1, B1, B2, C — khớp form has_driver_license';


--
-- TOC entry 6756 (class 0 OID 0)
-- Dependencies: 226
-- Name: COLUMN volunteer_profile.available_days; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.volunteer_profile.available_days IS 'Mảng JSON: tên thứ trong tuần hoặc số 1-7';


--
-- TOC entry 6757 (class 0 OID 0)
-- Dependencies: 226
-- Name: COLUMN volunteer_profile.available_slots; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.volunteer_profile.available_slots IS 'Mảng JSON: Buổi sáng, Buổi chiều, ...';


--
-- TOC entry 6758 (class 0 OID 0)
-- Dependencies: 226
-- Name: COLUMN volunteer_profile.skills_codes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.volunteer_profile.skills_codes IS 'Mảng mã kỹ năng: FIELD_VERIFY, WAREHOUSE, ...';


--
-- TOC entry 6759 (class 0 OID 0)
-- Dependencies: 226
-- Name: COLUMN volunteer_profile.area_codes; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.volunteer_profile.area_codes IS 'Mảng khu vực: Huế, Đà Nẵng, ...';


--
-- TOC entry 272 (class 1259 OID 41207)
-- Name: yeu_cau_beneficiary; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.yeu_cau_beneficiary (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    yeu_cau_id uuid NOT NULL,
    kind text DEFAULT 'INDIVIDUAL'::text NOT NULL,
    name text NOT NULL,
    phone character varying(20),
    address_text text,
    affected_people integer,
    relation text,
    note text,
    is_primary boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_yc_beneficiary_affected_people CHECK (((affected_people IS NULL) OR (affected_people >= 0))),
    CONSTRAINT chk_yc_beneficiary_kind CHECK ((kind = ANY (ARRAY['SELF'::text, 'INDIVIDUAL'::text, 'HOUSEHOLD'::text, 'GROUP'::text, 'ORGANIZATION'::text])))
);


ALTER TABLE public.yeu_cau_beneficiary OWNER TO postgres;

--
-- TOC entry 249 (class 1259 OID 30864)
-- Name: yeu_cau_hoan_tra; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.yeu_cau_hoan_tra (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    chien_dich_id uuid NOT NULL,
    owner_user_id uuid NOT NULL,
    method public.return_method DEFAULT 'DROPOFF'::public.return_method NOT NULL,
    requested_at timestamp with time zone DEFAULT now() NOT NULL,
    status public.return_request_status DEFAULT 'REQUESTED'::public.return_request_status NOT NULL,
    note text,
    approved_by_admin uuid,
    approved_at timestamp with time zone,
    scheduled_at timestamp with time zone,
    location_note text
);


ALTER TABLE public.yeu_cau_hoan_tra OWNER TO postgres;

--
-- TOC entry 250 (class 1259 OID 30898)
-- Name: yeu_cau_hoan_tra_item; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.yeu_cau_hoan_tra_item (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    return_request_id uuid NOT NULL,
    tai_san_id uuid NOT NULL
);


ALTER TABLE public.yeu_cau_hoan_tra_item OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 30360)
-- Name: yeu_cau_nhu_cau; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.yeu_cau_nhu_cau (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    yeu_cau_id uuid NOT NULL,
    kind public.need_kind NOT NULL,
    vat_pham_id uuid,
    ten_tu_do text,
    unit text,
    qty numeric(18,3),
    amount numeric(18,2),
    note text,
    CONSTRAINT ck_yc_need_cash CHECK ((((kind = 'CASH'::public.need_kind) AND (amount IS NOT NULL) AND (qty IS NULL)) OR ((kind <> 'CASH'::public.need_kind) AND ((qty IS NOT NULL) OR (amount IS NOT NULL))))),
    CONSTRAINT ck_yc_need_name CHECK (((vat_pham_id IS NOT NULL) OR (ten_tu_do IS NOT NULL)))
);


ALTER TABLE public.yeu_cau_nhu_cau OWNER TO postgres;

--
-- TOC entry 6661 (class 0 OID 30273)
-- Dependencies: 227
-- Data for Name: attachment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attachment (id, uploader_user_id, file_url, mime_type, file_size, checksum, is_public, created_at, original_name, file_ext, storage_key, attachment_type, meta_json) FROM stdin;
10000000-0000-0000-0000-000000000011	00000000-0000-0000-0000-000000000004	https://cdn.tini.vn/files/demo-file-11.jpg	image/jpeg	213574	chk-demo-11	f	2026-02-06 09:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000012	00000000-0000-0000-0000-000000000005	https://cdn.tini.vn/files/demo-file-12.jpg	image/jpeg	214808	chk-demo-12	f	2026-02-07 10:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000013	00000000-0000-0000-0000-000000000012	https://cdn.tini.vn/files/demo-file-13.jpg	image/jpeg	216042	chk-demo-13	f	2026-02-07 11:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000014	00000000-0000-0000-0000-000000000013	https://cdn.tini.vn/files/demo-file-14.jpg	image/jpeg	217276	chk-demo-14	t	2026-02-08 12:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000015	00000000-0000-0000-0000-000000000014	https://cdn.tini.vn/files/demo-file-15.jpg	image/jpeg	218510	chk-demo-15	f	2026-02-08 08:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000016	00000000-0000-0000-0000-000000000006	https://cdn.tini.vn/files/demo-file-16.jpg	image/jpeg	219744	chk-demo-16	f	2026-02-09 09:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000017	00000000-0000-0000-0000-000000000007	https://cdn.tini.vn/files/demo-file-17.jpg	image/jpeg	220978	chk-demo-17	f	2026-02-09 10:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000018	00000000-0000-0000-0000-000000000015	https://cdn.tini.vn/files/demo-file-18.jpg	image/jpeg	222212	chk-demo-18	f	2026-02-10 11:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000019	00000000-0000-0000-0000-000000000016	https://cdn.tini.vn/files/demo-file-19.jpg	image/jpeg	223446	chk-demo-19	f	2026-02-10 12:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000020	00000000-0000-0000-0000-000000000017	https://cdn.tini.vn/files/demo-file-20.jpg	image/jpeg	224680	chk-demo-20	f	2026-02-11 08:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000021	00000000-0000-0000-0000-000000000022	https://cdn.tini.vn/files/demo-file-21.jpg	image/jpeg	225914	chk-demo-21	t	2026-02-11 09:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000022	00000000-0000-0000-0000-000000000023	https://cdn.tini.vn/files/demo-file-22.jpg	image/jpeg	227148	chk-demo-22	f	2026-02-12 10:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000023	00000000-0000-0000-0000-000000000024	https://cdn.tini.vn/files/demo-file-23.jpg	image/jpeg	228382	chk-demo-23	f	2026-02-12 11:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000024	00000000-0000-0000-0000-000000000025	https://cdn.tini.vn/files/demo-file-24.jpg	image/jpeg	229616	chk-demo-24	f	2026-02-13 12:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000025	00000000-0000-0000-0000-000000000026	https://cdn.tini.vn/files/demo-file-25.jpg	image/jpeg	230850	chk-demo-25	f	2026-02-13 08:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000026	00000000-0000-0000-0000-000000000001	https://cdn.tini.vn/files/demo-file-26.jpg	image/jpeg	232084	chk-demo-26	f	2026-02-14 09:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000027	00000000-0000-0000-0000-000000000002	https://cdn.tini.vn/files/demo-file-27.jpg	image/jpeg	233318	chk-demo-27	f	2026-02-14 10:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000028	00000000-0000-0000-0000-000000000003	https://cdn.tini.vn/files/demo-file-28.jpg	image/jpeg	234552	chk-demo-28	t	2026-02-15 11:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000029	00000000-0000-0000-0000-000000000008	https://cdn.tini.vn/files/demo-file-29.jpg	image/jpeg	235786	chk-demo-29	f	2026-02-15 12:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000030	00000000-0000-0000-0000-000000000009	https://cdn.tini.vn/files/demo-file-30.jpg	image/jpeg	237020	chk-demo-30	f	2026-02-16 08:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000031	00000000-0000-0000-0000-000000000010	https://cdn.tini.vn/files/demo-file-31.jpg	image/jpeg	238254	chk-demo-31	f	2026-02-16 09:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000032	00000000-0000-0000-0000-000000000011	https://cdn.tini.vn/files/demo-file-32.jpg	image/jpeg	239488	chk-demo-32	f	2026-02-17 10:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000033	00000000-0000-0000-0000-000000000018	https://cdn.tini.vn/files/demo-file-33.jpg	image/jpeg	240722	chk-demo-33	f	2026-02-17 11:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000034	00000000-0000-0000-0000-000000000019	https://cdn.tini.vn/files/demo-file-34.jpg	image/jpeg	241956	chk-demo-34	f	2026-02-18 12:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000035	00000000-0000-0000-0000-000000000020	https://cdn.tini.vn/files/demo-file-35.jpg	image/jpeg	243190	chk-demo-35	t	2026-02-18 08:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000036	00000000-0000-0000-0000-000000000021	https://cdn.tini.vn/files/demo-file-36.jpg	image/jpeg	244424	chk-demo-36	f	2026-02-19 09:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000037	00000000-0000-0000-0000-000000000004	https://cdn.tini.vn/files/demo-file-37.jpg	image/jpeg	245658	chk-demo-37	f	2026-02-19 10:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000038	00000000-0000-0000-0000-000000000005	https://cdn.tini.vn/files/demo-file-38.jpg	image/jpeg	246892	chk-demo-38	f	2026-02-20 11:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000039	00000000-0000-0000-0000-000000000012	https://cdn.tini.vn/files/demo-file-39.jpg	image/jpeg	248126	chk-demo-39	f	2026-02-20 12:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000040	00000000-0000-0000-0000-000000000013	https://cdn.tini.vn/files/demo-file-40.jpg	image/jpeg	249360	chk-demo-40	f	2026-02-21 08:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000002	/media/campaigns/CN-001.jpg	image/jpeg	201234	chk-demo-01	f	2026-02-01 09:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000003	/media/campaigns/CN-002.jpg	image/jpeg	202468	chk-demo-02	f	2026-02-02 10:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000008	/media/campaigns/CN-003.jpg	image/jpeg	203702	chk-demo-03	f	2026-02-02 11:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000009	/media/campaigns/CN-004.jpg	image/jpeg	204936	chk-demo-04	f	2026-02-03 12:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000010	/media/campaigns/CN-005.webp	image/jpeg	206170	chk-demo-05	f	2026-02-03 08:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000011	/media/campaigns/CN-006.jpg	image/jpeg	207404	chk-demo-06	f	2026-02-04 09:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000018	/media/campaigns/CN-007.png	image/jpeg	208638	chk-demo-07	t	2026-02-04 10:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000019	/media/campaigns/CN-008.jpg	image/jpeg	209872	chk-demo-08	f	2026-02-05 11:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000020	/media/campaigns/TN-009.jpg	image/jpeg	211106	chk-demo-09	f	2026-02-05 12:00:00+07	\N	\N	\N	\N	\N
10000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000021	/media/campaigns/TN-010.jpg	image/jpeg	212340	chk-demo-10	f	2026-02-06 08:00:00+07	\N	\N	\N	\N	\N
8c8834d1-ba7b-4c90-913f-88bd660e9216	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/requests/image/2026/04/963cb4b8-88a3-489d-83da-487c45fa4dbe.jpg	image/jpeg	\N	\N	t	2026-04-15 15:11:47.000892+07	\N	\N	\N	\N	\N
e05c24e9-f43c-4330-9224-30ff0aa4433a	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/requests/image/2026/04/a44e0caa-249e-4aab-ade4-b682e6ea16fc.jpg	image/jpeg	\N	\N	t	2026-04-15 15:19:43.381194+07	\N	\N	\N	\N	\N
db31f8cb-acac-4b08-b254-cad039eb0fb0	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/requests/doc/2026/04/5eb7a2ed-7eb7-4753-980f-0636da0098b2.docx	application/vnd.openxmlformats-officedocument.wordprocessingml.document	\N	\N	t	2026-04-15 15:19:43.381194+07	\N	\N	\N	\N	\N
b4f0ec23-3272-4ba0-b5ec-73633b8ebbf7	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/requests/doc/2026/04/0cab9a1e-2765-477b-a25c-4a5fd41a44f6.docx	application/vnd.openxmlformats-officedocument.wordprocessingml.document	\N	\N	t	2026-04-15 15:19:43.381194+07	\N	\N	\N	\N	\N
e019d4af-3731-4a0c-ae7d-9c32599fead8	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/e54af040-8b14-4a06-bb61-a8657605c0fc/cover-6d4b92bf-a353-4847-b1bf-248f532ed384.jpg	image/jpeg	2556838	na	f	2026-04-19 22:33:06.599753+07	\N	jpg	\N	SIGNATURE	\N
d5885f19-582c-49fb-828a-b63651ea279d	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/requests/image/2026/04/387fddd4-cd9e-42c8-9fc1-fa55ff1c5b6e.jpg	image/jpeg	\N	\N	t	2026-04-20 18:15:20.602857+07	\N	\N	\N	\N	\N
3fab29de-7f40-4e3d-9c4c-853e5ce367ab	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/0ef4dfd2-080a-4354-97a9-604137a2d59a/cover-4e85c60c-769c-447f-ac31-1402265bdbb2.jpg	image/jpeg	2556838	na	f	2026-04-20 20:05:14.012178+07	\N	jpg	\N	SIGNATURE	\N
3652a5c9-6447-4194-962e-e7934ef52340	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/f7d6c2a6-bc1a-4813-8813-636bfccc69dc/cover-dc38d6ac-d33e-4d40-a321-0a8444083440.jpg	image/jpeg	2186383	na	f	2026-04-20 20:10:38.090888+07	\N	jpg	\N	SIGNATURE	\N
fd815c43-a0b3-49aa-9a9a-b56c026bfb60	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/67974a13-c44d-4b07-9615-b1ed0aca9698/cover-8d89ce24-0c75-4e38-b951-17a24628d509.jpg	image/jpeg	2556838	na	f	2026-04-20 20:18:57.365686+07	\N	jpg	\N	SIGNATURE	\N
89b49935-7ec3-4c65-af65-e208b9bd9f96	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/67974a13-c44d-4b07-9615-b1ed0aca9698/sig-c5d9e135-b2c5-4bdc-83c4-b581155e86c2.png	image/png	12742	na	f	2026-04-20 20:19:50.974404+07	\N	png	\N	SIGNATURE	\N
a61c4c1b-a87a-42fb-87ef-d445f72791ac	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/2ac632e3-9552-4f34-8998-c47c0724ea47/cover-0351c81a-2f6c-4ff8-95af-f2c82d3ddfd1.jpg	image/jpeg	493245	na	f	2026-04-20 20:24:04.956314+07	\N	jpg	\N	SIGNATURE	\N
eec236a8-bed2-459a-9994-f21661d77adf	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/2ac632e3-9552-4f34-8998-c47c0724ea47/cover-66006f7e-f940-4f56-b6de-c2830cce3242.jpg	image/jpeg	554971	na	f	2026-04-20 20:24:10.870078+07	\N	jpg	\N	SIGNATURE	\N
46083d68-0505-40ca-87c3-f37d471097c2	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/2ac632e3-9552-4f34-8998-c47c0724ea47/cover-30a054d1-229c-4d22-aa66-50ec2014ae5a.jpg	image/jpeg	452169	na	f	2026-04-20 20:24:16.967589+07	\N	jpg	\N	SIGNATURE	\N
98e5bd15-96e5-4126-90d0-c1025d795c89	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/2ac632e3-9552-4f34-8998-c47c0724ea47/cover-f7637a42-b44c-4d00-a219-c46144fb5743.jpg	image/jpeg	1840221	na	f	2026-04-20 20:24:26.04094+07	\N	jpg	\N	SIGNATURE	\N
5e24ed7b-1c88-4516-ae2e-9ff994c6b761	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/2ac632e3-9552-4f34-8998-c47c0724ea47/sig-3dc43208-33f4-45ec-a8fc-c249994dc873.png	image/png	19521	na	f	2026-04-20 20:25:52.32119+07	\N	png	\N	SIGNATURE	\N
52e2ac22-79cf-4598-a2ce-9a27a8cbb89a	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/c12e2a6c-6b36-4850-a77b-9e94be1ffb30/cover-23e61bd6-5cd3-45bd-b5f7-e6cbfe3cc6ae.jpg	image/jpeg	1951023	na	f	2026-04-21 19:23:48.95025+07	\N	jpg	\N	SIGNATURE	\N
2d36a73b-ac10-46e9-bbf0-43ab072b15a6	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/requests/image/2026/04/6d1be44e-d281-4136-810f-ac4a7617f66e.jpg	image/jpeg	\N	\N	t	2026-04-23 12:31:15.712814+07	\N	\N	\N	\N	\N
fcaa37c0-2ba3-44ec-b841-5ccd938e4098	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/requests/doc/2026/04/920d3dbc-f011-4323-aa36-0130d26a9e2a.webp	application/octet-stream	\N	\N	t	2026-04-23 12:31:15.712814+07	\N	\N	\N	\N	\N
77ac938c-a4d6-4699-9bfd-9a3baab6c5ae	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-77ac938c-a4d6-4699-9bfd-9a3baab6c5ae.jpg	image/jpeg	2186383	na	f	2026-04-26 18:08:33.413902+07	134169977211385423.jpg	jpg	campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-77ac938c-a4d6-4699-9bfd-9a3baab6c5ae.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
030170cc-3fdd-48e4-8b92-10c1383fe234	00000000-0000-0000-0000-000000000024	/media/uploads/volunteer/cccd_front_sample.jpg	image/jpeg	102400	\N	f	2026-04-28 08:08:02.734481+07	cccd_front.jpg	jpg	volunteer/00000000-0000-0000-0000-000000000024/cccd_front_sample.jpg	VOLUNTEER_CCCD_FRONT	{"purpose": "identity_verification"}
6e16dba2-390e-47e8-b8f1-b0b0971aae94	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/volunteer/301ca1a2-b667-44d6-862c-ebe926f86cf9/CCCD_FRONT_77da59b9-173e-4b34-8d57-4978c58bf3b7.jpg	image/jpeg	1960577	\N	f	2026-04-29 21:28:35.989033+07	134121567520880692.jpg	jpg	volunteer\\301ca1a2-b667-44d6-862c-ebe926f86cf9\\CCCD_FRONT_77da59b9-173e-4b34-8d57-4978c58bf3b7.jpg	VOLUNTEER_CCCD_FRONT	\N
ed2a37f7-f6bc-4597-a83c-208f9f3551d5	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/volunteer/301ca1a2-b667-44d6-862c-ebe926f86cf9/CCCD_BACK_1e069a13-d1b8-46e9-8b36-ca9006c5ac8c.jpg	image/jpeg	2537221	\N	f	2026-04-29 21:28:35.989033+07	134128254839623417.jpg	jpg	volunteer\\301ca1a2-b667-44d6-862c-ebe926f86cf9\\CCCD_BACK_1e069a13-d1b8-46e9-8b36-ca9006c5ac8c.jpg	VOLUNTEER_CCCD_BACK	\N
dd66fb65-28e3-4f9f-bfb3-7baf36c5d81a	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/volunteer/301ca1a2-b667-44d6-862c-ebe926f86cf9/GPLX_357c129b-7dce-4a66-8a74-587c2ef5b7aa.pdf	application/pdf	513068	\N	f	2026-04-29 21:28:35.989033+07	Ticket.pdf	pdf	volunteer\\301ca1a2-b667-44d6-862c-ebe926f86cf9\\GPLX_357c129b-7dce-4a66-8a74-587c2ef5b7aa.pdf	VOLUNTEER_GPLX	\N
287cbf45-248f-4818-b00e-85a2cf9d3529	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/volunteer/301ca1a2-b667-44d6-862c-ebe926f86cf9/CERT_0_2fb71280-0877-41c3-9f80-9a27831178bc.pdf	application/pdf	513068	\N	f	2026-04-29 21:28:35.989033+07	Ticket.pdf	pdf	volunteer\\301ca1a2-b667-44d6-862c-ebe926f86cf9\\CERT_0_2fb71280-0877-41c3-9f80-9a27831178bc.pdf	VOLUNTEER_CERT	\N
e8f1e94a-11b8-46e2-9973-71e3370b2593	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	/media/volunteer/cbe97d9d-3c1f-4170-ab30-929edf8f17c2/CCCD_FRONT_30c81dcb-a731-4135-b100-28a4105ed9d4.jpg	image/jpeg	250997	\N	f	2026-04-29 21:54:55.819668+07	avt.jpg	jpg	volunteer\\cbe97d9d-3c1f-4170-ab30-929edf8f17c2\\CCCD_FRONT_30c81dcb-a731-4135-b100-28a4105ed9d4.jpg	VOLUNTEER_CCCD_FRONT	\N
7a21e052-1a45-4b52-9851-ff5983d7e352	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	/media/volunteer/cbe97d9d-3c1f-4170-ab30-929edf8f17c2/CCCD_BACK_5ec15045-fa2b-4e69-9157-1c6e942dfa3c.jpg	image/jpeg	20292	\N	f	2026-04-29 21:54:55.819668+07	bighead.jpg	jpg	volunteer\\cbe97d9d-3c1f-4170-ab30-929edf8f17c2\\CCCD_BACK_5ec15045-fa2b-4e69-9157-1c6e942dfa3c.jpg	VOLUNTEER_CCCD_BACK	\N
da5de591-f16e-47e3-8b8c-49039871ff6f	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	/media/volunteer/cbe97d9d-3c1f-4170-ab30-929edf8f17c2/GPLX_3c0d0d30-50ba-4c1a-8704-3d9c2ff979f1.jpg	image/jpeg	2492544	\N	f	2026-04-29 21:54:55.819668+07	134134528361596517.jpg	jpg	volunteer\\cbe97d9d-3c1f-4170-ab30-929edf8f17c2\\GPLX_3c0d0d30-50ba-4c1a-8704-3d9c2ff979f1.jpg	VOLUNTEER_GPLX	\N
7c04d2da-16c2-48a2-9ed0-954ea3129ffb	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	/media/volunteer/cbe97d9d-3c1f-4170-ab30-929edf8f17c2/CERT_0_1202d826-6370-47c1-96c7-d279aaa606b0.pdf	application/pdf	513068	\N	f	2026-04-29 21:54:55.819668+07	Ticket.pdf	pdf	volunteer\\cbe97d9d-3c1f-4170-ab30-929edf8f17c2\\CERT_0_1202d826-6370-47c1-96c7-d279aaa606b0.pdf	VOLUNTEER_CERT	\N
d5198be7-781f-4105-a7bd-8ff2133a2d0b	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	/media/requests/doc/2026/05/927aefbb-532f-4d93-b09e-0bcc4df280a1.pdf	application/pdf	513068	\N	t	2026-05-02 17:07:33.245419+07	\N	\N	\N	\N	\N
d534fe4f-bd59-48dc-a1e3-b0e2b5154aad	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	/media/requests/image/2026/05/b7d0b61b-4858-4fce-8b8b-b7542f833cdc.png	image/png	266478	\N	t	2026-05-02 17:07:34.614332+07	\N	\N	\N	\N	\N
f9221715-488b-453f-aa1e-a0c01508b739	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/volunteer/fd1b21d4-1bbe-4867-a88f-df4269478bda/CCCD_FRONT_5dda46bd-fd2f-49aa-9b13-8695cb904c59.jpg	image/jpeg	2537221	\N	f	2026-05-03 16:34:11.992911+07	134128254839623417.jpg	jpg	volunteer\\fd1b21d4-1bbe-4867-a88f-df4269478bda\\CCCD_FRONT_5dda46bd-fd2f-49aa-9b13-8695cb904c59.jpg	VOLUNTEER_CCCD_FRONT	\N
9cddb198-0f0c-4f43-b4bd-01d163984854	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/volunteer/fd1b21d4-1bbe-4867-a88f-df4269478bda/CCCD_BACK_23357f47-02bd-498c-9cc5-0da65c2ea8d0.jpg	image/jpeg	1556906	\N	f	2026-05-03 16:34:11.992911+07	134141658805721069.jpg	jpg	volunteer\\fd1b21d4-1bbe-4867-a88f-df4269478bda\\CCCD_BACK_23357f47-02bd-498c-9cc5-0da65c2ea8d0.jpg	VOLUNTEER_CCCD_BACK	\N
a7be45b0-b28d-4470-bd35-733d9f51837a	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/volunteer/fd1b21d4-1bbe-4867-a88f-df4269478bda/GPLX_a94e7a15-1762-4036-b743-4e7346813615.jpg	image/jpeg	2155734	\N	f	2026-05-03 16:34:11.992911+07	134190845977057676.jpg	jpg	volunteer\\fd1b21d4-1bbe-4867-a88f-df4269478bda\\GPLX_a94e7a15-1762-4036-b743-4e7346813615.jpg	VOLUNTEER_GPLX	\N
b6576715-fc84-4def-8f03-ddec1961c122	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/volunteer/fd1b21d4-1bbe-4867-a88f-df4269478bda/CERT_0_e998428a-fa7a-4a37-9bdc-4ce977939ed4.jpg	image/jpeg	250997	\N	f	2026-05-03 16:34:11.992911+07	avt.jpg	jpg	volunteer\\fd1b21d4-1bbe-4867-a88f-df4269478bda\\CERT_0_e998428a-fa7a-4a37-9bdc-4ce977939ed4.jpg	VOLUNTEER_CERT	\N
9d4f7d61-0ab4-49d2-8006-c1822d1a6c71	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/image/2026/05/7ba30a7c-489c-4ad7-8a90-e6f8ffdc993e.png	image/png	\N	\N	t	2026-05-03 17:02:51.832802+07	\N	\N	\N	\N	\N
2932253b-d683-4ec5-8dd1-7136fbeb0e0e	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/doc/2026/05/5bb2f5d2-baf8-45d2-b8aa-911f899ff7c7.pdf	application/pdf	\N	\N	t	2026-05-03 17:02:51.832802+07	\N	\N	\N	\N	\N
4ec8e953-9898-46fb-b68f-60db54ad6780	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/image/2026/05/55c60454-dcae-48a5-82fe-f64fb13e9757.jpg	image/jpeg	2343052	\N	t	2026-05-03 17:33:14.582317+07	\N	\N	\N	\N	\N
3aed27d3-39dc-4021-8d40-af84ea990821	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/image/2026/05/75f59b7a-04c9-4a89-b1eb-e133bf37edc4.jpg	image/jpeg	1937941	\N	t	2026-05-03 17:33:14.582317+07	\N	\N	\N	\N	\N
747f94d8-c863-480e-ab68-9e94fdc5cae9	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/image/2026/05/8cf0b35b-d878-46b0-a71c-97a45de1abe7.jpg	image/jpeg	29291	\N	t	2026-05-03 17:33:14.582317+07	\N	\N	\N	\N	\N
b39ae3d6-099c-4782-b5b4-804a55317578	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/doc/2026/05/8aa071c7-896e-4d35-bf8d-36f98a3268d3.pdf	application/pdf	952487	\N	t	2026-05-03 17:33:16.421554+07	\N	\N	\N	\N	\N
eb4d1f71-0023-4c51-9e80-f41a0472cbaa	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/doc/2026/05/ea45e549-8ae0-43e7-b323-df6ac28b9bdc.pdf	application/pdf	943899	\N	t	2026-05-03 17:33:16.421554+07	\N	\N	\N	\N	\N
004cfa48-4144-4032-bcac-9f067e89eba9	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/7b932b14-6bfc-4620-bd4d-15cc16ae16eb/cover-4d1eb1b3-edf6-4fc0-8df5-369107f6b152.png	image/png	7361	na	f	2026-05-03 17:50:48.38189+07	\N	png	\N	SIGNATURE	\N
04c5b91a-0a78-43d2-ab5b-bf757a24b376	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/7b932b14-6bfc-4620-bd4d-15cc16ae16eb/sig-3ba3655f-386d-440b-a33c-1d327221e877.png	image/png	18313	na	f	2026-05-03 17:58:46.188896+07	\N	png	\N	SIGNATURE	\N
a978d4dc-8fac-468d-a11b-d7c54d5f4fa9	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-a978d4dc-8fac-468d-a11b-d7c54d5f4fa9.jpg	image/jpeg	2235970	na	f	2026-05-03 18:53:02.20915+07	134154282801090579.jpg	jpg	campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-a978d4dc-8fac-468d-a11b-d7c54d5f4fa9.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
81ee65a0-8b60-4af8-aa50-24feb07deeaa	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-81ee65a0-8b60-4af8-aa50-24feb07deeaa.jpg	image/jpeg	2072739	na	f	2026-05-03 18:53:02.20915+07	134197059147112963.jpg	jpg	campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-81ee65a0-8b60-4af8-aa50-24feb07deeaa.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
37b23b45-81bc-468c-b831-291ca16e1b55	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-37b23b45-81bc-468c-b831-291ca16e1b55.jpg	image/jpeg	1951023	na	f	2026-05-03 18:53:02.20915+07	134204621580142546.jpg	jpg	campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-37b23b45-81bc-468c-b831-291ca16e1b55.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
6a7a5ce2-d0a5-4acf-98d9-2dab28430d0f	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-6a7a5ce2-d0a5-4acf-98d9-2dab28430d0f.jpg	image/jpeg	2229042	na	f	2026-05-03 18:53:02.20915+07	134211658584055048.jpg	jpg	campaigns/60000000-0000-0000-0000-000000000004/evidence/ev-6a7a5ce2-d0a5-4acf-98d9-2dab28430d0f.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
d433c0f9-2fa2-4737-bf5f-e20c2bf1bf47	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/doc/2026/05/26d1fb9a-2e4d-47e6-b16f-f53fb7e5f104.pdf	application/pdf	205397	\N	t	2026-05-04 20:01:01.565986+07	\N	\N	\N	\N	\N
4127fb88-aa90-4b0b-8f8b-4e3ca6daae4d	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/image/2026/05/fd587d76-4968-499b-a9ea-e85bc4397172.png	image/png	188571	\N	t	2026-05-04 20:01:02.326451+07	\N	\N	\N	\N	\N
2dbdf978-f1a7-4e48-8aa2-0a81c1afde39	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	/media/requests/image/2026/05/e85be7b6-56f9-4ad4-a925-6383caef2aaf.jpg	image/jpeg	2186383	\N	t	2026-05-04 20:33:27.717586+07	\N	\N	\N	\N	\N
31210289-c717-468d-80a2-58e5c7021fee	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	/media/requests/image/2026/05/a7298e5e-b416-425e-8288-4f6bee5de6fb.png	image/png	126409	\N	t	2026-05-04 20:35:28.180419+07	\N	\N	\N	\N	\N
cd09283b-7856-4efa-82a9-54b70c5a2b1a	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2/cover-f73b6a77-fef6-45b5-a4e0-79613875fc8b.jpg	image/jpeg	1951023	na	f	2026-05-04 20:42:00.704279+07	\N	jpg	\N	SIGNATURE	\N
d818c3f4-a799-4c02-b1f1-9810ed9b85f8	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/60000000-0000-0000-0000-000000000001/reports/2026/05/0184a965-8103-49f3-a9c4-cb4113ec99ce.pdf	application/pdf	872611	\N	f	2026-05-05 21:42:42.356659+07	bao-cao-cuu-tro-lu-hue-thuan-an-02-2026.pdf	pdf	campaigns\\60000000-0000-0000-0000-000000000001\\reports\\2026\\05\\0184a965-8103-49f3-a9c4-cb4113ec99ce.pdf	CAMPAIGN_REPORT_PDF	{}
db979d9e-2010-4f8b-b861-dcc7396ba95b	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/60000000-0000-0000-0000-000000000001/reports/2026/05/129e2699-6267-43e3-bd50-41d8ba23d356.pdf	application/pdf	871114	\N	f	2026-05-05 21:48:04.575631+07	bao-cao-cuu-tro-lu-hue-thuan-an-02-2026.pdf	pdf	campaigns\\60000000-0000-0000-0000-000000000001\\reports\\2026\\05\\129e2699-6267-43e3-bd50-41d8ba23d356.pdf	CAMPAIGN_REPORT_PDF	{}
305c5ed2-d3de-4807-8e16-06e45e43d015	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/60000000-0000-0000-0000-000000000001/reports/2026/05/6da4ec41-44b9-43cb-b9d8-e1b57ff48a6a.pdf	application/pdf	868675	\N	f	2026-05-05 22:40:52.024429+07	bao-cao-cuu-tro-lu-hue-thuan-an-02-2026.pdf	pdf	campaigns\\60000000-0000-0000-0000-000000000001\\reports\\2026\\05\\6da4ec41-44b9-43cb-b9d8-e1b57ff48a6a.pdf	CAMPAIGN_REPORT_PDF	{}
56ee1484-ec6d-4637-ab4f-0c0e051f9b7c	d10719a0-d639-4671-bda2-9d9a07b38157	/media/requests/image/2026/05/e99b0f61-dd51-49ad-84fc-fc97562efd5c.jpg	image/jpeg	\N	\N	t	2026-05-06 18:25:41.64439+07	\N	\N	\N	\N	\N
161ab5f9-62d5-4f64-a098-83b5fd96c273	d10719a0-d639-4671-bda2-9d9a07b38157	/media/requests/image/2026/05/84b5784c-979d-496a-979f-80e11ff07674.jpg	image/jpeg	\N	\N	t	2026-05-06 18:25:41.64439+07	\N	\N	\N	\N	\N
dba5b255-2101-449c-8da8-0a85c1480fe3	d10719a0-d639-4671-bda2-9d9a07b38157	/media/requests/image/2026/05/dd5fedf3-51e8-4c68-bf3f-f01323e808aa.jpg	image/jpeg	\N	\N	t	2026-05-06 18:25:41.64439+07	\N	\N	\N	\N	\N
eb5a234d-cbcb-4db6-98fe-6184d73da0f8	d10719a0-d639-4671-bda2-9d9a07b38157	/media/requests/doc/2026/05/cb3878fc-4e11-4ee1-88c7-02f56ff97c7f.pdf	application/pdf	\N	\N	t	2026-05-06 18:25:41.64439+07	\N	\N	\N	\N	\N
a0a5b2d7-6731-4c58-b874-afa5156ec0a3	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/image/2026/05/b31a3ebf-443a-4197-99b4-7a302903bf12.jpg	image/jpeg	2556838	\N	t	2026-05-06 18:58:08.751226+07	\N	\N	\N	\N	\N
a428a991-0da1-481b-ab40-0a7c34260fa6	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/requests/image/2026/05/30c5414a-b10e-4966-a992-4ab4139132c2.jpg	image/jpeg	2072739	\N	t	2026-05-06 18:58:08.751226+07	\N	\N	\N	\N	\N
da2dcd52-ef75-442a-8d86-9ac63d923815	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/sig-8f4d613c-8f84-48a7-88b7-a95c0c12a207.png	image/png	21130	na	f	2026-05-06 19:02:52.106717+07	\N	png	\N	SIGNATURE	\N
4ff276a2-4666-4873-8d61-6a341e951004	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-4ff276a2-4666-4873-8d61-6a341e951004.jpg	image/jpeg	2556838	na	f	2026-05-06 19:28:38.800066+07	134106921032180776.jpg	jpg	campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-4ff276a2-4666-4873-8d61-6a341e951004.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
cec71249-5eb3-4918-b967-b116df0b9534	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-cec71249-5eb3-4918-b967-b116df0b9534.jpg	image/jpeg	2076576	na	f	2026-05-06 19:28:38.800066+07	134114881734142855.jpg	jpg	campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-cec71249-5eb3-4918-b967-b116df0b9534.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
457e9cb2-933a-4c00-82ca-009b4b3f067e	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-457e9cb2-933a-4c00-82ca-009b4b3f067e.jpg	image/jpeg	1960577	na	f	2026-05-06 19:28:38.800066+07	134121567520880692.jpg	jpg	campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-457e9cb2-933a-4c00-82ca-009b4b3f067e.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
babe1b78-b842-47f8-85bd-ee567e8bb700	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-babe1b78-b842-47f8-85bd-ee567e8bb700.jpg	image/jpeg	2537221	na	f	2026-05-06 19:28:38.800066+07	134128254839623417.jpg	jpg	campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-babe1b78-b842-47f8-85bd-ee567e8bb700.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
86b59bff-2dca-4533-9aa5-f16b690686d0	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-86b59bff-2dca-4533-9aa5-f16b690686d0.jpg	image/jpeg	2492544	na	f	2026-05-06 19:28:38.800066+07	134134528361596517.jpg	jpg	campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-86b59bff-2dca-4533-9aa5-f16b690686d0.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
e88fe578-e056-4fe4-935c-922999b9c761	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-e88fe578-e056-4fe4-935c-922999b9c761.jpg	image/jpeg	1556906	na	f	2026-05-06 19:28:38.800066+07	134141658805721069.jpg	jpg	campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-e88fe578-e056-4fe4-935c-922999b9c761.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
2f28b5b4-ff6a-4656-9d47-340145c4b208	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-2f28b5b4-ff6a-4656-9d47-340145c4b208.jpg	image/jpeg	2155734	na	f	2026-05-06 19:28:38.800066+07	134190845977057676.jpg	jpg	campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-2f28b5b4-ff6a-4656-9d47-340145c4b208.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
a86d04ac-f35a-4c65-8c3e-96efc7800508	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-a86d04ac-f35a-4c65-8c3e-96efc7800508.jpg	image/jpeg	2072739	na	f	2026-05-06 19:28:38.800066+07	134197059147112963.jpg	jpg	campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-a86d04ac-f35a-4c65-8c3e-96efc7800508.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
0dad2342-c452-4364-94eb-ef16961ed4c0	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-0dad2342-c452-4364-94eb-ef16961ed4c0.jpg	image/jpeg	1951023	na	f	2026-05-06 19:28:38.800066+07	134204621580142546.jpg	jpg	campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-0dad2342-c452-4364-94eb-ef16961ed4c0.jpg	CAMPAIGN_EVIDENCE	{"note": "Ảnh bằng chứng hậu chiến dịch", "category": "Bàn giao", "featured": false, "mediaType": "image", "inReportPdf": true}
6f0bd943-9644-4223-96ec-a9d67e366396	301ca1a2-b667-44d6-862c-ebe926f86cf9	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/reports/2026/05/1a783349-9701-40a0-bfb8-5badc12022a8.pdf	application/pdf	1473706	\N	f	2026-05-06 19:36:59.238886+07	bao-cao-cuu-tro-hoa-hoan-94e902b4.pdf	pdf	campaigns\\94e902b4-6fd7-4085-b678-06577408b94a\\reports\\2026\\05\\1a783349-9701-40a0-bfb8-5badc12022a8.pdf	CAMPAIGN_REPORT_PDF	{}
d182db8b-9a21-4959-bd6d-264dbb17b1e1	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/reports/2026/05/4c9d11dd-7178-4908-895c-78f92f08926c.pdf	application/pdf	1488785	\N	f	2026-05-06 19:57:41.072922+07	bao-cao-cuu-tro-hoa-hoan-94e902b4.pdf	pdf	campaigns\\94e902b4-6fd7-4085-b678-06577408b94a\\reports\\2026\\05\\4c9d11dd-7178-4908-895c-78f92f08926c.pdf	CAMPAIGN_REPORT_PDF	{}
b00a47c0-b1d3-46bf-817f-d84e814dcd04	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/reports/2026/05/bf07fa20-81dd-42f3-9b0f-7bb93000de72.pdf	application/pdf	1488785	\N	f	2026-05-06 20:00:01.948819+07	bao-cao-cuu-tro-hoa-hoan-94e902b4.pdf	pdf	campaigns\\94e902b4-6fd7-4085-b678-06577408b94a\\reports\\2026\\05\\bf07fa20-81dd-42f3-9b0f-7bb93000de72.pdf	CAMPAIGN_REPORT_PDF	{}
c2578b40-0d3e-443e-b724-2f18a847431d	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	/media/campaigns/60000000-0000-0000-0000-000000000001/reports/2026/05/c80f8797-195a-49e6-a6bc-573055d07eb5.pdf	application/pdf	899805	\N	f	2026-05-06 20:17:10.887037+07	bao-cao-cuu-tro-lu-hue-thuan-an-02-2026.pdf	pdf	campaigns\\60000000-0000-0000-0000-000000000001\\reports\\2026\\05\\c80f8797-195a-49e6-a6bc-573055d07eb5.pdf	CAMPAIGN_REPORT_PDF	{}
30839610-2389-4d01-8f2d-b3c138dc9044	fd1b21d4-1bbe-4867-a88f-df4269478bda	/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/reports/2026/05/a8fcf05e-35a8-42a2-9a28-0705c24cec7c.pdf	application/pdf	1487092	\N	f	2026-05-06 20:21:16.62962+07	bao-cao-cuu-tro-hoa-hoan-94e902b4.pdf	pdf	campaigns\\94e902b4-6fd7-4085-b678-06577408b94a\\reports\\2026\\05\\a8fcf05e-35a8-42a2-9a28-0705c24cec7c.pdf	CAMPAIGN_REPORT_PDF	{}
f5947dfd-d48a-4b5d-b3ff-09120672abb1	d10719a0-d639-4671-bda2-9d9a07b38157	/media/requests/image/2026/05/735f6708-4853-4884-9b0f-a334d999bf4a.jpg	image/jpeg	\N	\N	t	2026-05-07 10:04:39.924005+07	\N	\N	\N	\N	\N
944647ea-6945-41e4-b558-55470c2727ff	d10719a0-d639-4671-bda2-9d9a07b38157	/media/requests/image/2026/05/b05363d0-8f93-46b0-9843-a9eed284f743.jpg	image/jpeg	\N	\N	t	2026-05-07 10:04:39.924005+07	\N	\N	\N	\N	\N
\.


--
-- TOC entry 6689 (class 0 OID 31030)
-- Dependencies: 255
-- Data for Name: audit_log; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_log (id, entity_type, entity_id, action, actor_user_id, at_time, before_json, after_json) FROM stdin;
d0000000-0000-0000-0000-000000000001	yeu_cau	20000000-0000-0000-0000-000000000001	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-07 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000002	yeu_cau	20000000-0000-0000-0000-000000000002	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-08 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000003	yeu_cau	20000000-0000-0000-0000-000000000003	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-09 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000004	yeu_cau	20000000-0000-0000-0000-000000000004	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-10 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000005	yeu_cau	20000000-0000-0000-0000-000000000005	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-11 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000006	yeu_cau	20000000-0000-0000-0000-000000000006	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-12 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000007	yeu_cau	20000000-0000-0000-0000-000000000007	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-13 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000008	yeu_cau	20000000-0000-0000-0000-000000000008	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-14 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000009	yeu_cau	20000000-0000-0000-0000-000000000009	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-15 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000010	yeu_cau	20000000-0000-0000-0000-000000000010	STATUS_CHANGE	00000000-0000-0000-0000-000000000001	2026-02-16 08:00:00+07	{"status": "FIELD_VERIFYING"}	{"status": "VERIFIED"}
d0000000-0000-0000-0000-000000000101	chien_dich	60000000-0000-0000-0000-000000000001	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-14 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000102	chien_dich	60000000-0000-0000-0000-000000000002	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-15 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000103	chien_dich	60000000-0000-0000-0000-000000000003	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-16 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000104	chien_dich	60000000-0000-0000-0000-000000000004	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-17 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000105	chien_dich	60000000-0000-0000-0000-000000000005	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-18 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000106	chien_dich	60000000-0000-0000-0000-000000000006	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-19 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000107	chien_dich	60000000-0000-0000-0000-000000000007	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-20 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000108	chien_dich	60000000-0000-0000-0000-000000000008	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-21 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000109	chien_dich	60000000-0000-0000-0000-000000000009	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-22 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000110	chien_dich	60000000-0000-0000-0000-000000000010	OPEN_CAMPAIGN	00000000-0000-0000-0000-000000000001	2026-02-23 08:00:00+07	{"status": "READY"}	{"status": "FUNDRAISING_OPEN"}
d0000000-0000-0000-0000-000000000201	dong_gop	80000000-0000-0000-0000-000000000001	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-02 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
d0000000-0000-0000-0000-000000000202	dong_gop	80000000-0000-0000-0000-000000000004	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-03 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
d0000000-0000-0000-0000-000000000203	dong_gop	80000000-0000-0000-0000-000000000007	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-04 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
d0000000-0000-0000-0000-000000000204	dong_gop	80000000-0000-0000-0000-000000000010	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-05 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
d0000000-0000-0000-0000-000000000205	dong_gop	80000000-0000-0000-0000-000000000013	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-06 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
d0000000-0000-0000-0000-000000000206	dong_gop	80000000-0000-0000-0000-000000000016	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-07 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
d0000000-0000-0000-0000-000000000207	dong_gop	80000000-0000-0000-0000-000000000019	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-08 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
d0000000-0000-0000-0000-000000000208	dong_gop	80000000-0000-0000-0000-000000000022	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-09 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
d0000000-0000-0000-0000-000000000209	dong_gop	80000000-0000-0000-0000-000000000025	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-10 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
d0000000-0000-0000-0000-000000000210	dong_gop	80000000-0000-0000-0000-000000000028	CONFIRM_PAYMENT	00000000-0000-0000-0000-000000000001	2026-03-11 08:00:00+07	{"status": "PAID_PENDING_CONFIRM"}	{"status": "CONFIRMED"}
5556e5e8-6ec3-4322-97c7-98d2cbe2d3e3	yeu_cau	e4801e17-b110-4e97-b698-aee6aa523703	USER_EDIT_REQUEST	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:03:28.852959+07	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "before", "changedFields": [], "editedAfterAdminIntake": false}	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "after", "changedFields": [], "editedAfterAdminIntake": false}
c2f8b6cc-bfc5-496d-8154-938f5e66f104	yeu_cau	e4801e17-b110-4e97-b698-aee6aa523703	ADMIN_REVIEW_REQUIRED_AFTER_USER_EDIT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:03:28.852959+07	{}	{"notifyAdmin": true}
86e57bf8-919f-432c-b971-c315ff1fef07	yeu_cau	e4801e17-b110-4e97-b698-aee6aa523703	USER_EDIT_REQUEST	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:05:32.198281+07	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "before", "changedFields": [], "editedAfterAdminIntake": false}	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "after", "changedFields": [], "editedAfterAdminIntake": false}
eedb2d51-34a1-40ef-8d7a-8fd1e010ae09	yeu_cau	e4801e17-b110-4e97-b698-aee6aa523703	ADMIN_REVIEW_REQUIRED_AFTER_USER_EDIT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:05:32.198281+07	{}	{"notifyAdmin": true}
890982a3-6793-4159-b411-ffad4284ab83	yeu_cau	e4801e17-b110-4e97-b698-aee6aa523703	USER_EDIT_REQUEST	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:06:04.382758+07	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "before", "changedFields": [], "editedAfterAdminIntake": false}	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "after", "changedFields": ["contactName"], "editedAfterAdminIntake": false}
031da7b2-fc71-4152-a675-f24cd4ff19b6	yeu_cau	e4801e17-b110-4e97-b698-aee6aa523703	ADMIN_REVIEW_REQUIRED_AFTER_USER_EDIT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:06:04.382758+07	{}	{"notifyAdmin": true}
bb2bcca4-7469-4456-8d2a-9c38d0c01f71	chien_dich	f7d6c2a6-bc1a-4813-8813-636bfccc69dc	CAMPAIGN_OPEN_NOTIFY	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-20 20:15:19.174642+07	\N	{"status": "SENT", "notificationId": "05987b7b-6ec0-4d62-9444-084542d28697"}
0fe8179b-3d38-47fb-96c2-ceb5ffe9e63d	yeu_cau	b3cca5f2-9035-44a8-ac49-a08bb4de1f27	USER_EDIT_REQUEST	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:06:33.310081+07	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "before", "changedFields": [], "editedAfterAdminIntake": false}	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "after", "changedFields": ["contactName"], "editedAfterAdminIntake": false}
e8a3e784-50b4-41a3-a853-7d1471e9df5b	yeu_cau	b3cca5f2-9035-44a8-ac49-a08bb4de1f27	ADMIN_REVIEW_REQUIRED_AFTER_USER_EDIT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:06:33.310081+07	{}	{"notifyAdmin": true}
6a363c20-f15a-4452-9b18-0171fb5f3ada	yeu_cau	b3cca5f2-9035-44a8-ac49-a08bb4de1f27	USER_EDIT_REQUEST	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:07:09.884172+07	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "before", "changedFields": [], "editedAfterAdminIntake": false}	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "needsCount": 2, "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "incidentType": "thien_tai", "snapshotType": "after", "changedFields": [], "editedAfterAdminIntake": false}
98d11695-e613-4408-afe8-f5df84a0b6b0	yeu_cau	b3cca5f2-9035-44a8-ac49-a08bb4de1f27	ADMIN_REVIEW_REQUIRED_AFTER_USER_EDIT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-14 15:07:09.884172+07	{}	{"notifyAdmin": true}
6cf8b5fd-5345-44bd-9d10-489c1f0c73d2	yeu_cau	b3cca5f2-9035-44a8-ac49-a08bb4de1f27	ADMIN_EDIT_REQUEST	\N	2026-04-14 20:36:06.13006+07	{"title": "Abvgdfb", "status": "SUBMITTED", "severity": "LOW", "addressText": "Phường Thuận Hoá, 54000, Việt Nam", "contactName": "abc dv", "description": "sáv adfvasdvsavsvvasvdsaaaaaaaaaa  ẻges sagf gdsfb dsfgdsfg sdgfdfb   ", "contactPhone": "0910342344", "affectedPeople": 123}	{"title": "Abvgdfb", "status": "SUBMITTED", "editedBy": "admin", "severity": "LOW", "needsCount": 2, "editReasonNote": "sdf", "editReasonType": "CALLBACK_UPDATE"}
a3fa1f99-e4a1-4a57-b2f1-f7a565d6d998	yeu_cau	3e9786ac-b26c-491f-a0dd-86d19d9510c1	USER_EDIT_REQUEST	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-15 15:11:47.000892+07	{"title": "adscajsdhf", "status": "SUBMITTED", "severity": "HIGH", "needsCount": 1, "addressText": "Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam", "incidentType": "lu_lut", "snapshotType": "before", "changedFields": [], "editedAfterAdminIntake": false}	{"title": "adscajsdhf", "status": "SUBMITTED", "severity": "HIGH", "needsCount": 1, "addressText": "Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam", "incidentType": "lu_lut", "snapshotType": "after", "changedFields": [], "editedAfterAdminIntake": false}
1ff40b89-9dd4-439c-a600-3a6e75ccca35	yeu_cau	3e9786ac-b26c-491f-a0dd-86d19d9510c1	ADMIN_REVIEW_REQUIRED_AFTER_USER_EDIT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-15 15:11:47.000892+07	{}	{"notifyAdmin": true}
e2bb73a6-2506-47d1-be4f-2327c9b91a2e	yeu_cau	818de5d1-8b03-4b3f-a4a4-abcafe69adf9	USER_EDIT_REQUEST	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-15 15:19:43.381194+07	{"title": "adscajsdhf", "status": "SUBMITTED", "severity": "HIGH", "needsCount": 1, "addressText": "Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam", "incidentType": "lu_lut", "snapshotType": "before", "changedFields": [], "editedAfterAdminIntake": false}	{"title": "adscajsdhf", "status": "SUBMITTED", "severity": "HIGH", "needsCount": 1, "addressText": "Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam", "incidentType": "lu_lut", "snapshotType": "after", "changedFields": [], "editedAfterAdminIntake": false}
519560a4-d302-4407-b204-57399b06805c	yeu_cau	818de5d1-8b03-4b3f-a4a4-abcafe69adf9	ADMIN_REVIEW_REQUIRED_AFTER_USER_EDIT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-15 15:19:43.381194+07	{}	{"notifyAdmin": true}
60e7cbea-bbaf-4065-93c8-95fd5b048f14	chien_dich	2ac632e3-9552-4f34-8998-c47c0724ea47	CAMPAIGN_OPEN_NOTIFY	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-20 20:25:52.32119+07	\N	{"status": "SENT", "notificationId": "4ab836e0-1ee5-4bbd-aad3-0218bd73ae88"}
8b5fd300-95d1-49cf-a061-13aab9e327ab	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:14.663054+07	{}	{"reason": "", "status": "SUSPENDED"}
a252c643-d514-4cea-b2f2-26508ac0d38c	USER_ACCOUNT	a074c75b-200d-4dab-abb9-512d219b96ba	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:14.663159+07	{}	{"reason": "", "status": "SUSPENDED"}
01050c31-0ffb-4cee-b224-7654a34492df	USER_ACCOUNT	8598eefe-b038-4d68-9cd4-b350a6e492d6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:14.663144+07	{}	{"reason": "", "status": "SUSPENDED"}
9ba14fcb-a241-4c70-8258-4df9f54db711	USER_ACCOUNT	00000000-0000-0000-0000-000000000026	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:14.663168+07	{}	{"reason": "", "status": "SUSPENDED"}
bb4579fc-8cd1-49af-b92c-4f6e58078560	USER_ACCOUNT	96b02b85-3731-480c-90f4-1752791c17ab	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:14.663087+07	{}	{"reason": "", "status": "SUSPENDED"}
04f8d98c-396f-4964-97ba-f481f6103607	USER_ACCOUNT	b30e576c-b7b2-4c26-8aed-27dccbe657e6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:14.663053+07	{}	{"reason": "", "status": "SUSPENDED"}
1a8e8469-2b8e-4c9f-90e2-e9658dbf47ab	USER_ACCOUNT	00000000-0000-0000-0000-000000000025	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:15.137922+07	{}	{"reason": "", "status": "SUSPENDED"}
b041162d-9dc3-430e-a7a2-58c453f6b149	USER_ACCOUNT	00000000-0000-0000-0000-000000000024	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:15.152916+07	{}	{"reason": "", "status": "SUSPENDED"}
cfeffcf4-afa6-48c5-8055-1b056afcc68e	USER_ACCOUNT	00000000-0000-0000-0000-000000000025	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:20.864427+07	{}	{"reason": "", "status": "ACTIVE"}
1c3b1f69-84ff-4535-9be4-5d16842d7b43	USER_ACCOUNT	00000000-0000-0000-0000-000000000024	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:20.864745+07	{}	{"reason": "", "status": "ACTIVE"}
bbabb6fc-cd40-4f29-ac4c-c6706435dda8	USER_ACCOUNT	a074c75b-200d-4dab-abb9-512d219b96ba	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:20.865222+07	{}	{"reason": "", "status": "ACTIVE"}
deb0d95a-dd83-41d2-9940-d01514b6c03a	USER_ACCOUNT	00000000-0000-0000-0000-000000000026	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:20.86565+07	{}	{"reason": "", "status": "ACTIVE"}
1bb84f39-03ad-4807-8aa6-d2bb26896b2c	USER_ACCOUNT	8598eefe-b038-4d68-9cd4-b350a6e492d6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:20.870164+07	{}	{"reason": "", "status": "ACTIVE"}
69d97b8c-0007-4489-86d0-4e6945562cc8	USER_ACCOUNT	96b02b85-3731-480c-90f4-1752791c17ab	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:20.877845+07	{}	{"reason": "", "status": "ACTIVE"}
5ae73885-bc63-448c-818a-c183cbd5ba1b	USER_ACCOUNT	b30e576c-b7b2-4c26-8aed-27dccbe657e6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:20.881364+07	{}	{"reason": "", "status": "ACTIVE"}
f2aceeec-c6e9-4b1f-9825-05dd751034d5	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:04:20.88339+07	{}	{"reason": "", "status": "ACTIVE"}
7bb6978b-7166-499b-b6c8-b6b1dce7ef80	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:40:58.002846+07	{}	{"note": ""}
7b3fecca-1766-4b49-a348-0cf1de6ccf0c	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:42:21.262837+07	{}	{"reason": "", "status": "SUSPENDED"}
bb28bee9-1a54-44c6-b9d8-4634f8b74a59	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:42:22.65645+07	{}	{"reason": "", "status": "ACTIVE"}
4ff34415-35a5-4d36-a990-b056c1410c0d	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:42:23.376326+07	{}	{"reason": "", "status": "SUSPENDED"}
189ed307-252e-42bb-8f9c-7c79609e7c37	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:42:23.575908+07	{}	{"reason": "", "status": "ACTIVE"}
abc09fb8-f81d-4821-948f-aa206e06238f	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:42:23.799772+07	{}	{"reason": "", "status": "SUSPENDED"}
aef7dd6d-4d08-49e4-8900-1dfccc80b68c	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:42:24.119823+07	{}	{"reason": "", "status": "ACTIVE"}
0b1df881-aef2-44a8-93b2-53d49dc85935	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:42:24.615718+07	{}	{"reason": "", "status": "SUSPENDED"}
5253d928-623c-4286-a224-d22b6750dea5	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:42:24.912311+07	{}	{"reason": "", "status": "ACTIVE"}
873882fd-241b-4eb5-a5a2-5e0623becc45	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:42:28.958467+07	{}	{"note": ""}
96b80d7b-8252-4698-8ae6-e6a4cf617a8e	USER_ACCOUNT	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	ADMIN_VERIFY_VOLUNTEER	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-29 21:56:02.813406+07	{}	{"note": "ok"}
78ad392a-45f7-4140-b3a2-2608916eb8ef	USER_ACCOUNT	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-04-30 15:57:48.175971+07	{}	{"note": ""}
ea8d9a9a-63b3-4296-9d7a-06a2d3e128c1	yeu_cau	3e9786ac-b26c-491f-a0dd-86d19d9510c1	ADMIN_EDIT_REQUEST	\N	2026-05-01 21:31:06.824798+07	{"title": "adscajsdhf", "status": "FIELD_VERIFYING", "severity": "HIGH", "addressText": "Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam", "contactName": "qd", "description": "jrkjfhshfrgjruyrdg", "contactPhone": "0987126261", "affectedPeople": 14}	{"title": "adscajsdhf", "status": "FIELD_VERIFYING", "editedBy": "admin", "severity": "HIGH", "needsCount": 1, "editReasonNote": "ok", "editReasonType": "CALLBACK_UPDATE"}
67fdd622-a7f7-4062-8b0a-69fd3acc0a2d	yeu_cau	3e9786ac-b26c-491f-a0dd-86d19d9510c1	ADMIN_EDIT_REQUEST	\N	2026-05-01 21:31:29.915227+07	{"title": "adscajsdhf", "status": "FIELD_VERIFYING", "severity": "HIGH", "addressText": "Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam", "contactName": "Sửa xong", "description": "jrkjfhshfrgjruyrdg", "contactPhone": "0987126261", "affectedPeople": 14}	{"title": "adscajsdhf", "status": "FIELD_VERIFYING", "editedBy": "admin", "severity": "HIGH", "needsCount": 1, "editReasonNote": "ko", "editReasonType": "CALLBACK_UPDATE"}
6931ee67-47a1-4c8a-9198-fe4ddc4ffbb4	yeu_cau	3e9786ac-b26c-491f-a0dd-86d19d9510c1	ADMIN_EDIT_REQUEST	\N	2026-05-02 01:13:12.932236+07	{"title": "adscajsdhf", "status": "FIELD_VERIFYING", "severity": "HIGH", "addressText": "Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam", "contactName": "Quách tinh", "description": "jrkjfhshfrgjruyrdg", "contactPhone": "0987126261", "affectedPeople": 14}	{"title": "adscajsdhf", "status": "FIELD_VERIFYING", "editedBy": "admin", "severity": "HIGH", "needsCount": 1, "editReasonNote": "Cập nhật bởi admin", "editReasonType": "STANDARDIZE"}
e8b79614-41fc-4696-ad5e-846ada1c4fdf	yeu_cau	3e9786ac-b26c-491f-a0dd-86d19d9510c1	ADMIN_EDIT_REQUEST	\N	2026-05-02 01:14:09.113533+07	{"title": "adscajsdhf", "status": "FIELD_VERIFYING", "severity": "HIGH", "addressText": "Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam", "contactName": "Quách Tĩnh Vô Tâm (không", "description": "jrkjfhshfrgjruyrdg", "contactPhone": "0987126261", "affectedPeople": 14}	{"title": "adscajsdhf", "status": "FIELD_VERIFYING", "editedBy": "admin", "severity": "HIGH", "needsCount": 1, "editReasonNote": "Cập nhật bởi admin", "editReasonType": "STANDARDIZE"}
39818d2e-6c1b-460d-a833-b853cd28e640	campaign_report	5071bc74-0529-45a7-9d22-bf1d266e1f09	CAMPAIGN_REPORT_UPLOAD_VERSION	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:40:52.024429+07	\N	\N
544e650b-7f8b-4c12-b88f-b432dad27fd3	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:44:28.34245+07	{}	{"note": ""}
1bc9d502-dd46-4cd6-b2c8-82ede02ea008	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:44:59.325837+07	{}	{"note": ""}
1689e628-8eca-46eb-9924-bb8a1a7a5df8	yeu_cau	3e9786ac-b26c-491f-a0dd-86d19d9510c1	ADMIN_EDIT_REQUEST	\N	2026-05-02 01:14:54.870953+07	{"title": "adscajsdhf", "status": "FIELD_VERIFYING", "severity": "HIGH", "addressText": "Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam", "contactName": "Quách Tĩnh Vô Tâm", "description": "jrkjfhshfrgjruyrdg", "contactPhone": "0987126261", "affectedPeople": 14}	{"title": "Yêu cầu ok", "status": "FIELD_VERIFYING", "editedBy": "admin", "severity": "HIGH", "needsCount": 1, "editReasonNote": "Cập nhật bởi admin", "editReasonType": "STANDARDIZE"}
e2791fe0-ec6f-4f39-9e4c-b92e1e3f9e43	USER_ACCOUNT	fd1b21d4-1bbe-4867-a88f-df4269478bda	ADMIN_VERIFY_VOLUNTEER	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 17:14:21.918301+07	{}	{"note": "Đủ điều kiện trở thành Volunteer"}
77494e64-ddf9-49ce-9d07-83471f1df5b0	chien_dich	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	CAMPAIGN_OPEN_NOTIFY	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 17:58:46.188896+07	\N	{"status": "SENT", "notificationId": "33174c09-89de-4af5-be95-f0effe110aaa"}
c0c88947-6fcd-4de5-ac50-8e6ce4b6df2d	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_CREATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:32:25.834558+07	{}	{"note": ""}
cbec0ee4-c1f7-4678-8313-8b8ca063b002	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:37:27.696051+07	{}	{"note": ""}
8cac52f1-7904-40f2-9750-bcf5276338fd	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:23.310298+07	{}	{"reason": "", "status": "SUSPENDED"}
766a7916-aecc-4ba0-b526-3e6b170f6bb5	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:25.211131+07	{}	{"reason": "", "status": "ACTIVE"}
9863b183-1431-4881-9b0b-80f6451017dc	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:39.446689+07	{}	{"reason": "", "status": "ACTIVE"}
f9432e1b-0f83-4d26-ae3a-87b0ba240ddc	USER_ACCOUNT	fd1b21d4-1bbe-4867-a88f-df4269478bda	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:39.451939+07	{}	{"reason": "", "status": "ACTIVE"}
bfc2fac8-05e1-41d1-992c-e89febfc4f5f	USER_ACCOUNT	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:39.452131+07	{}	{"reason": "", "status": "ACTIVE"}
727653ee-e2c7-47c5-9550-6cbdc5c86377	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:39.452222+07	{}	{"reason": "", "status": "ACTIVE"}
1bcbb6b7-1179-489b-be99-308943069503	USER_ACCOUNT	17397242-96da-45e9-9fc5-4df74e43338a	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:39.45349+07	{}	{"reason": "", "status": "ACTIVE"}
048d809a-db8c-4362-8954-fa624ae8de28	USER_ACCOUNT	96b02b85-3731-480c-90f4-1752791c17ab	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:39.461697+07	{}	{"reason": "", "status": "ACTIVE"}
2d944434-016b-43ad-a01e-3e82624502a7	USER_ACCOUNT	b30e576c-b7b2-4c26-8aed-27dccbe657e6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:39.456538+07	{}	{"reason": "", "status": "ACTIVE"}
b4d63b4a-ba32-4c70-8cdd-1a4ec756aff2	USER_ACCOUNT	8598eefe-b038-4d68-9cd4-b350a6e492d6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:39.463537+07	{}	{"reason": "", "status": "ACTIVE"}
05f60c30-0b39-4e69-bfdb-fcf34bf223cf	USER_ACCOUNT	8598eefe-b038-4d68-9cd4-b350a6e492d6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:51.519614+07	{}	{"reason": "", "status": "SUSPENDED"}
a7198ed1-0ed9-4d99-9482-67173da99780	USER_ACCOUNT	96b02b85-3731-480c-90f4-1752791c17ab	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:51.519658+07	{}	{"reason": "", "status": "SUSPENDED"}
d36e958f-8825-4896-8df7-e501d1c43a43	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:51.532042+07	{}	{"reason": "", "status": "SUSPENDED"}
53162604-f453-4b22-b0cf-845d5bcd15e4	USER_ACCOUNT	b30e576c-b7b2-4c26-8aed-27dccbe657e6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:51.532186+07	{}	{"reason": "", "status": "SUSPENDED"}
af86e861-f0a2-481e-bbe8-40603b54062b	USER_ACCOUNT	17397242-96da-45e9-9fc5-4df74e43338a	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:51.53273+07	{}	{"reason": "", "status": "SUSPENDED"}
53c23ca9-f8f9-4f91-8233-90dc805cb770	USER_ACCOUNT	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:51.535504+07	{}	{"reason": "", "status": "SUSPENDED"}
a803f427-4412-4650-8b1f-e42689f55267	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:51.535341+07	{}	{"reason": "", "status": "SUSPENDED"}
61c219c2-203f-4100-a1b6-0f84c136b2b8	USER_ACCOUNT	fd1b21d4-1bbe-4867-a88f-df4269478bda	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:51.542005+07	{}	{"reason": "", "status": "SUSPENDED"}
55717dc3-a186-4011-b7e2-c5b10a1c2f9f	USER_ACCOUNT	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:55.004663+07	{}	{"reason": "", "status": "ACTIVE"}
f9bcb1ee-3108-4f02-9bfe-348b61e836f7	USER_ACCOUNT	fd1b21d4-1bbe-4867-a88f-df4269478bda	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:55.004659+07	{}	{"reason": "", "status": "ACTIVE"}
9f57df7a-26a3-4c79-9e5e-8f57aa57e540	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:55.005122+07	{}	{"reason": "", "status": "ACTIVE"}
2b47009a-87e5-41a5-b790-9da5bf27f3b3	USER_ACCOUNT	17397242-96da-45e9-9fc5-4df74e43338a	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:55.005421+07	{}	{"reason": "", "status": "ACTIVE"}
fd01d247-9b4a-42f6-b417-3a6e7fb81011	USER_ACCOUNT	b30e576c-b7b2-4c26-8aed-27dccbe657e6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:55.005883+07	{}	{"reason": "", "status": "ACTIVE"}
a23eee7a-8e55-4d25-8242-45a1bb20be56	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:55.005873+07	{}	{"reason": "", "status": "ACTIVE"}
ec3df27e-9efc-491c-836b-702aafd94617	USER_ACCOUNT	96b02b85-3731-480c-90f4-1752791c17ab	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:55.011616+07	{}	{"reason": "", "status": "ACTIVE"}
46e1b4d7-a830-4523-b0d0-510540686057	USER_ACCOUNT	8598eefe-b038-4d68-9cd4-b350a6e492d6	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:38:55.013561+07	{}	{"reason": "", "status": "ACTIVE"}
af5ed454-bef0-416f-b13f-dd83c5d5db1f	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:40:02.79391+07	{}	{"note": ""}
c6e3c300-5540-4145-bb8a-af21775ef336	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_STATUS	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:40:27.151736+07	{}	{"reason": "", "status": "DELETED"}
42a332ed-1068-47cd-a7ab-4790a5baa191	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 18:41:04.848595+07	{}	{"note": ""}
5d0631e7-41ef-433d-9930-43db9214612e	campaign_report	8082b1a4-d465-4915-9f48-586eec296e9c	CAMPAIGN_REPORT_CREATE_FROM_SNAPSHOT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:42:42.160693+07	\N	\N
e6ee45f0-796f-4b8e-93fd-ebb767ea9866	campaign_report	8082b1a4-d465-4915-9f48-586eec296e9c	CAMPAIGN_REPORT_UPLOAD_VERSION	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:42:42.356659+07	\N	\N
41b95b84-0856-46d7-8503-44a7322c734b	campaign_report	8082b1a4-d465-4915-9f48-586eec296e9c	CAMPAIGN_REPORT_APPROVE	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:43:20.235485+07	\N	\N
143ca635-ed65-47cf-a820-141e4f8ccfbc	campaign_report	07124aa6-660e-4d0e-9583-4d24417e6169	CAMPAIGN_REPORT_CREATE_FROM_SNAPSHOT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:48:04.50817+07	\N	\N
735629e4-efea-41b6-b220-9b8852ea0eab	campaign_report	07124aa6-660e-4d0e-9583-4d24417e6169	CAMPAIGN_REPORT_UPLOAD_VERSION	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:48:04.575631+07	\N	\N
639af448-667c-438e-9e95-3941779e1317	campaign_report	07124aa6-660e-4d0e-9583-4d24417e6169	CAMPAIGN_REPORT_APPROVE	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:54:08.288194+07	\N	\N
7af5a946-78ba-434f-a967-3a4e0140bdb9	campaign_report	8082b1a4-d465-4915-9f48-586eec296e9c	CAMPAIGN_REPORT_SET_PUBLIC_SAFE	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:57:47.634737+07	\N	\N
4e54f804-5cff-43b0-9c27-73dd7ce3923e	campaign_report	8082b1a4-d465-4915-9f48-586eec296e9c	CAMPAIGN_REPORT_SET_PUBLIC_SAFE	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:57:48.359038+07	\N	\N
1c2c011e-d153-4eef-b9e3-c9b4a0dd970a	campaign_report	8082b1a4-d465-4915-9f48-586eec296e9c	CAMPAIGN_REPORT_SET_PUBLIC_SAFE	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:57:48.787498+07	\N	\N
36b2f785-703e-45fe-96eb-1908601fc292	campaign_report	8082b1a4-d465-4915-9f48-586eec296e9c	CAMPAIGN_REPORT_SET_PUBLIC_SAFE	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:57:49.326931+07	\N	\N
8f150f4d-23a5-46a7-ae5c-3230a595bfd6	campaign_report	07124aa6-660e-4d0e-9583-4d24417e6169	CAMPAIGN_REPORT_PUBLISH	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:13:23.839676+07	\N	\N
dc306e03-c4af-456d-ab72-ed8cafd5e976	campaign_report	8082b1a4-d465-4915-9f48-586eec296e9c	CAMPAIGN_REPORT_DELETE	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:40:40.434318+07	\N	\N
396af08d-764d-43ee-96ba-afb43ed3bd72	campaign_report	5071bc74-0529-45a7-9d22-bf1d266e1f09	CAMPAIGN_REPORT_CREATE_FROM_SNAPSHOT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:40:51.956463+07	\N	\N
dbc92171-f324-4a73-b5e6-77c5eb7797d7	USER_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:46:10.399636+07	{}	{"note": ""}
a82b8470-1f7d-4047-90f4-6641504a9bcc	USER_ACCOUNT	2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:48:34.845884+07	{}	{"note": ""}
59628731-0884-4110-aba8-f8c3010e31b6	USER_ACCOUNT	8598eefe-b038-4d68-9cd4-b350a6e492d6	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:48:50.991659+07	{}	{"note": ""}
baaedb6c-5b1e-4f7f-a3c8-fdce7d9fa8b0	USER_ACCOUNT	b30e576c-b7b2-4c26-8aed-27dccbe657e6	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:51:29.375248+07	{}	{"note": ""}
6da64627-5eba-48f1-a4dd-56660c0f47a0	USER_ACCOUNT	b30e576c-b7b2-4c26-8aed-27dccbe657e6	ADMIN_UPDATE_ACCOUNT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:51:34.809207+07	{}	{"note": ""}
3ba62f1e-60ca-4eae-a2ca-c61fb753048a	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	CAMPAIGN_OPEN_NOTIFY	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-06 19:02:52.106717+07	\N	{"status": "SENT", "notificationId": "b9e30f8f-7ba8-4365-a2b2-7bfb4fda91f2"}
511cd414-cd42-493a-ac9b-d57a88025e8c	campaign_report	50b2a84b-7a67-4709-bd5c-5966adc63e39	CAMPAIGN_REPORT_CREATE_FROM_SNAPSHOT	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-06 19:36:59.073727+07	\N	\N
e7314532-5089-491a-bfa9-252c4947b9e2	campaign_report	50b2a84b-7a67-4709-bd5c-5966adc63e39	CAMPAIGN_REPORT_UPLOAD_VERSION	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-06 19:36:59.238886+07	\N	\N
ef7c4c8a-daee-45fc-b13a-3acf130ad6d2	campaign_report	1ed71c51-3da0-4061-af85-eb68bd5a80cc	CAMPAIGN_REPORT_VOLUNTEER_SUBMIT	fd1b21d4-1bbe-4867-a88f-df4269478bda	2026-05-06 19:57:41.072922+07	\N	\N
0ef0bf0d-8f5c-4f7e-8265-7ffc220b71b1	campaign_report	40403ce7-f92f-4617-9353-e4b9a2089708	CAMPAIGN_REPORT_VOLUNTEER_SUBMIT	fd1b21d4-1bbe-4867-a88f-df4269478bda	2026-05-06 20:00:01.948819+07	\N	\N
b02afb9f-b7bf-4644-8e2b-0c5e074e0f7e	campaign_report	09586152-d34d-4541-8bfc-e83f24a8ebba	CAMPAIGN_REPORT_VOLUNTEER_SUBMIT	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	2026-05-06 20:17:10.887037+07	\N	\N
26a51ac1-af0e-4956-912e-6326e4de9976	campaign_report	a12e9c2b-7899-4eef-bc0d-f45e46cc4cc4	CAMPAIGN_REPORT_VOLUNTEER_SUBMIT	fd1b21d4-1bbe-4867-a88f-df4269478bda	2026-05-06 20:21:16.62962+07	\N	\N
\.


--
-- TOC entry 6688 (class 0 OID 31000)
-- Dependencies: 254
-- Data for Name: bao_cao_hien_truong; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bao_cao_hien_truong (id, hoat_dong_id, submitted_by, submitted_at, lat, lng, content, status, approved_by_admin, approved_at) FROM stdin;
f1000000-0000-0000-0000-000000000001	f0000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000006	2026-03-04 16:10:00+07	16.5686200	107.6386100	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-04 17:00:00+07
f1000000-0000-0000-0000-000000000002	f0000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000007	2026-03-05 16:10:00+07	15.3383700	108.0912500	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-05 17:00:00+07
f1000000-0000-0000-0000-000000000003	f0000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000015	2026-03-06 16:10:00+07	16.9309100	107.1534300	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-06 17:00:00+07
f1000000-0000-0000-0000-000000000004	f0000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000016	2026-03-07 16:10:00+07	14.9528100	108.6972100	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-07 17:00:00+07
f1000000-0000-0000-0000-000000000005	f0000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000017	2026-03-08 16:10:00+07	17.0842600	106.7064400	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-08 17:00:00+07
f1000000-0000-0000-0000-000000000006	f0000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000022	2026-03-09 16:10:00+07	13.2696100	109.3023200	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-09 17:00:00+07
f1000000-0000-0000-0000-000000000007	f0000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000023	2026-03-10 16:10:00+07	16.1940500	107.9939700	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-10 17:00:00+07
f1000000-0000-0000-0000-000000000008	f0000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000024	2026-03-11 16:10:00+07	16.6996100	107.1978300	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-11 17:00:00+07
f1000000-0000-0000-0000-000000000009	f0000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000025	2026-03-12 16:10:00+07	16.5017100	107.6500100	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-12 17:00:00+07
f1000000-0000-0000-0000-000000000010	f0000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000026	2026-03-13 16:10:00+07	15.3903200	107.8743500	Đã hoàn thành hoạt động cấp phát theo kế hoạch, không phát sinh sự cố lớn, người dân đã nhận đủ phần hỗ trợ đợt này.	APPROVED	00000000-0000-0000-0000-000000000001	2026-03-13 17:00:00+07
\.


--
-- TOC entry 6696 (class 0 OID 41068)
-- Dependencies: 268
-- Data for Name: campaign_open_notification; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.campaign_open_notification (id, chien_dich_id, triggered_by_admin, triggered_at, event_type, status, subject, body_html, body_text, custom_message, recipient_count, success_count, failed_count, send_test_to_self, include_signed_pdf, signature_mode, signer_user_id, signer_name, signer_role, signed_at, signed_attachment_id, verify_token, document_hash, payload_snapshot, error_summary, created_at, updated_at) FROM stdin;
33174c09-89de-4af5-be95-f0effe110aaa	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 17:58:46.188896+07	CAMPAIGN_OPENED	SENT	[TiNi Relief] Chiến dịch 988a00ff - Cứu trợ đồ án tốt nghiệp đã được mở	\N	Kính gửi Anh/Chị,\n\nTiNi Relief thông báo chiến dịch sau đã được mở:\nChiến dịch: Cứu trợ đồ án tốt nghiệp\nSlug: cuu-tro-o-an-tot-nghiep-7b932b14\nBắt đầu: 2026-05-03T10:55:00Z\nKết thúc dự kiến: 2026-06-12T10:55:00Z\n\nLời nhắn:\nĐề nghị đội vận hành và volunteer theo dõi tiến độ trong 48h đầu, cập nhật sao kê xác nhận theo quy trình.\n\nKiểu ký: VISUAL_QR\nXác minh (nội bộ): verify_token=d9b9dd989f976d83160df3feba0a0716ac61e3c6156ae7ee · document_hash=8f92ea1364bcd0282316910808b6387b\n\nTrân trọng,\nBan vận hành TiNi Relief	Đề nghị đội vận hành và volunteer theo dõi tiến độ trong 48h đầu, cập nhật sao kê xác nhận theo quy trình.	4	4	0	f	t	VISUAL_QR	301ca1a2-b667-44d6-862c-ebe926f86cf9	\N	\N	2026-05-03 17:58:59.339952+07	04c5b91a-0a78-43d2-ab5b-bf757a24b376	d9b9dd989f976d83160df3feba0a0716ac61e3c6156ae7ee	8f92ea1364bcd0282316910808b6387b	{"campaignId": "7b932b14-6bfc-4620-bd4d-15cc16ae16eb", "verifyToken": "d9b9dd989f976d83160df3feba0a0716ac61e3c6156ae7ee", "campaignName": "Cứu trợ đồ án tốt nghiệp", "documentHash": "8f92ea1364bcd0282316910808b6387b"}	\N	2026-05-03 17:58:46.188896+07	2026-05-03 17:58:46.188896+07
b9e30f8f-7ba8-4365-a2b2-7bfb4fda91f2	94e902b4-6fd7-4085-b678-06577408b94a	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-06 19:02:52.106717+07	CAMPAIGN_OPENED	SENT	[TiNi Relief] Chiến dịch 2923d803 - Cứu trợ hỏa hoạn đã được mở	\N	Kính gửi Anh/Chị,\n\nTiNi Relief thông báo chiến dịch sau đã được mở:\nChiến dịch: Cứu trợ hỏa hoạn\nSlug: cuu-tro-hoa-hoan-94e902b4\nBắt đầu: 2026-05-06T12:01:00Z\nKết thúc dự kiến: 2026-06-06T12:01:00Z\n\nLời nhắn:\nĐề nghị đội vận hành và volunteer theo dõi tiến độ trong 48h đầu, cập nhật sao kê xác nhận theo quy trình.\n\nKiểu ký: VISUAL_QR\nXác minh (nội bộ): verify_token=adc3cfeecfb8949708094f72e653189f12e194303cf9bd2e · document_hash=dde2b03913b3889b993bb4417c4b2d56\n\nTrân trọng,\nBan vận hành TiNi Relief	Đề nghị đội vận hành và volunteer theo dõi tiến độ trong 48h đầu, cập nhật sao kê xác nhận theo quy trình.	3	3	0	f	t	VISUAL_QR	301ca1a2-b667-44d6-862c-ebe926f86cf9	\N	\N	2026-05-06 19:03:02.48765+07	da2dcd52-ef75-442a-8d86-9ac63d923815	adc3cfeecfb8949708094f72e653189f12e194303cf9bd2e	dde2b03913b3889b993bb4417c4b2d56	{"campaignId": "94e902b4-6fd7-4085-b678-06577408b94a", "verifyToken": "adc3cfeecfb8949708094f72e653189f12e194303cf9bd2e", "campaignName": "Cứu trợ hỏa hoạn", "documentHash": "dde2b03913b3889b993bb4417c4b2d56"}	\N	2026-05-06 19:02:52.106717+07	2026-05-06 19:02:52.106717+07
\.


--
-- TOC entry 6697 (class 0 OID 41129)
-- Dependencies: 269
-- Data for Name: campaign_open_notification_recipient; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.campaign_open_notification_recipient (id, notification_id, user_id, email, full_name, recipient_type, is_to, delivery_status, provider_message_id, provider_response, sent_at, delivered_at, opened_at, failed_at, error_message, created_at) FROM stdin;
57c1422b-2882-46ce-8db5-d9c36c86429a	33174c09-89de-4af5-be95-f0effe110aaa	00000000-0000-0000-0000-000000000001	admin@tini.vn	Nguyễn Thị Minh Châu	ADMIN	t	SENT	\N	\N	2026-05-03 17:58:59.38351+07	\N	\N	\N	\N	2026-05-03 17:58:46.188896+07
a64145c1-3aec-403f-9ea4-f82ceed17729	33174c09-89de-4af5-be95-f0effe110aaa	301ca1a2-b667-44d6-862c-ebe926f86cf9	quachtinhit04@gmail.com	Quách Tĩnh Vô Tâm	ADMIN	t	SENT	\N	\N	2026-05-03 17:58:59.388483+07	\N	\N	\N	\N	2026-05-03 17:58:46.188896+07
9683f938-5a12-4939-9730-133dcb85b2de	33174c09-89de-4af5-be95-f0effe110aaa	96b02b85-3731-480c-90f4-1752791c17ab	quachtinh@gmail.com	Trần A	ADMIN	t	SENT	\N	\N	2026-05-03 17:58:59.389484+07	\N	\N	\N	\N	2026-05-03 17:58:46.188896+07
e47af60a-00ac-4608-927e-705d0827d585	33174c09-89de-4af5-be95-f0effe110aaa	fd1b21d4-1bbe-4867-a88f-df4269478bda	nhitruongngocy@gmail.com	Nhi	VOLUNTEER	t	SENT	\N	\N	2026-05-03 17:58:59.390499+07	\N	2026-05-06 18:44:36.211632+07	\N	\N	2026-05-03 17:58:46.188896+07
4be9fe98-ff35-4f46-add6-9203af35deb1	b9e30f8f-7ba8-4365-a2b2-7bfb4fda91f2	301ca1a2-b667-44d6-862c-ebe926f86cf9	quachtinhit04@gmail.com	Quách Tĩnh Siêu Lỳ	ADMIN	t	SENT	\N	\N	2026-05-06 19:03:02.55747+07	\N	\N	\N	\N	2026-05-06 19:02:52.106717+07
fb93ca35-ce76-44f7-ad22-d6d833e841e3	b9e30f8f-7ba8-4365-a2b2-7bfb4fda91f2	d10719a0-d639-4671-bda2-9d9a07b38157	nhitruong043@gmail.com	Trương Nhi	USER	t	SENT	\N	\N	2026-05-06 19:03:02.586677+07	\N	\N	\N	\N	2026-05-06 19:02:52.106717+07
b38a73ca-973c-4a5a-baf8-2e1deda14ea9	b9e30f8f-7ba8-4365-a2b2-7bfb4fda91f2	fd1b21d4-1bbe-4867-a88f-df4269478bda	nhitruongngocy@gmail.com	Nhi	VOLUNTEER	t	SENT	\N	\N	2026-05-06 19:03:02.587644+07	\N	\N	\N	\N	2026-05-06 19:02:52.106717+07
\.


--
-- TOC entry 6698 (class 0 OID 41163)
-- Dependencies: 270
-- Data for Name: campaign_open_notification_template; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.campaign_open_notification_template (id, code, name, subject_template, body_html_template, body_text_template, is_active, created_at, updated_at) FROM stdin;
3bb763f6-4764-4d73-8d97-5c1620a81eaf	DEFAULT_OPEN_CAMPAIGN	Mẫu mặc định thông báo mở chiến dịch	[TiNi Relief] Chiến dịch {{campaign_code}} - {{campaign_name}} đã được mở	<p>Kính gửi {{recipient_name}},</p>\n   <p>Chiến dịch <strong>{{campaign_name}}</strong> đã được mở.</p>\n   <ul>\n     <li>Mã chiến dịch: {{campaign_code}}</li>\n     <li>Địa bàn: {{campaign_area}}</li>\n     <li>Bắt đầu: {{fundraising_start_at}}</li>\n     <li>Kết thúc dự kiến: {{fundraising_end_at}}</li>\n     <li>Đầu mối: {{signer_name}}</li>\n   </ul>\n   <p>{{custom_message}}</p>	Chiến dịch {{campaign_name}} đã được mở. Mã: {{campaign_code}}. Địa bàn: {{campaign_area}}. Bắt đầu: {{fundraising_start_at}}. Kết thúc: {{fundraising_end_at}}. {{custom_message}}	t	2026-04-15 17:32:52.858092+07	2026-04-15 17:32:52.858092+07
\.


--
-- TOC entry 6701 (class 0 OID 49439)
-- Dependencies: 273
-- Data for Name: campaign_report; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.campaign_report (id, campaign_id, title, summary, public_title, public_summary, report_type, source_role, created_by, pdf_attachment_id, status, visibility, version_no, is_featured, is_public_safe, closeout_snapshot_json, reviewed_by, reviewed_at, review_note, published_by, published_at, unpublished_by, unpublished_at, unpublished_reason, created_at, updated_at) FROM stdin;
07124aa6-660e-4d0e-9583-4d24417e6169	60000000-0000-0000-0000-000000000001	Báo cáo hậu chiến dịch: Cứu trợ lũ Huế - Thuận An 02/2026		Báo cáo hậu chiến dịch: Cứu trợ lũ Huế - Thuận An 02/2026		FINAL_REPORT	ADMIN	301ca1a2-b667-44d6-862c-ebe926f86cf9	db979d9e-2010-4f8b-b861-dcc7396ba95b	PUBLISHED	PUBLIC	1	f	f	{"ops": {"auditLogs": 1, "publicPack": true, "reliefPoints": 1, "evidenceInPdf": 0, "evidenceTotal": 0, "stagingPoints": 1, "evidencePublic": 0, "activitiesCompleted": 1, "fieldReportsApproved": 1}, "stats": {"donorCount": 1, "verifiedCash": 23000000.00, "anonymousCount": 0, "contributionCount": 1}, "header": {"id": "60000000-0000-0000-0000-000000000001", "code": "cuu-tro-lu-hue-thuan-an-02-2026", "name": "Cứu trợ lũ Huế - Thuận An 02/2026", "areaLabel": "", "districtLabel": "Phường Thuận An, quận Thuận Hóa, TP Huế"}, "kindDist": [{"count": 1, "label": "CASH"}, {"count": 1, "label": "Hiện vật"}, {"count": 1, "label": "Tài sản mượn"}, {"count": 1, "label": "Tiền mặt"}], "cashLedger": [{"amount": 23000000.00, "detail": "Ủng hộ quỹ khẩn cấp cho chiến dịch 1", "anonymous": false, "donorName": "Nguyễn Hoàng Minh", "verifiedAt": "2026-02-27T02:45:00Z"}], "itemLedger": [{"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "Nguyễn Hoàng Minh", "pledgedAt": "2026-02-27T02:00:00Z"}, {"qty": 550.000, "kind": "ITEM", "unit": "kg", "detail": "Gạo tẻ", "anonymous": false, "donorName": "Nguyễn Hoàng Minh", "pledgedAt": "2026-02-28T03:00:00Z"}, {"qty": 1.000, "kind": "ASSET", "unit": "chiếc", "detail": "Thuyền composite 5 chỗ", "anonymous": false, "donorName": "Công ty TNHH Sóng Xanh", "pledgedAt": "2026-03-01T04:00:00Z"}], "statusDist": [{"count": 1, "label": "VERIFIED"}], "evidenceInPdf": [], "reportAvailable": false}	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 21:54:08.290214+07		301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-05 22:13:23.839676+07	\N	\N	\N	2026-05-05 21:48:04.50817+07	2026-05-05 22:13:23.839676+07
5071bc74-0529-45a7-9d22-bf1d266e1f09	60000000-0000-0000-0000-000000000001	Báo cáo hậu chiến dịch: Cứu trợ lũ Huế - Thuận An 02/2026		\N	\N	FINAL_REPORT	ADMIN	301ca1a2-b667-44d6-862c-ebe926f86cf9	305c5ed2-d3de-4807-8e16-06e45e43d015	SUBMITTED	INTERNAL	2	f	f	{"ops": {"auditLogs": 1, "publicPack": true, "reliefPoints": 1, "evidenceInPdf": 0, "evidenceTotal": 0, "stagingPoints": 1, "evidencePublic": 0, "activitiesCompleted": 1, "fieldReportsApproved": 1}, "stats": {"donorCount": 1, "verifiedCash": 23000000.00, "anonymousCount": 0, "contributionCount": 1}, "header": {"id": "60000000-0000-0000-0000-000000000001", "code": "cuu-tro-lu-hue-thuan-an-02-2026", "name": "Cứu trợ lũ Huế - Thuận An 02/2026", "areaLabel": "", "districtLabel": "Phường Thuận An, quận Thuận Hóa, TP Huế"}, "kindDist": [{"count": 1, "label": "CASH"}, {"count": 1, "label": "Hiện vật"}, {"count": 1, "label": "Tài sản mượn"}, {"count": 1, "label": "Tiền mặt"}], "cashLedger": [{"amount": 23000000.00, "detail": "Ủng hộ quỹ khẩn cấp cho chiến dịch 1", "anonymous": false, "donorName": "Nguyễn Hoàng Minh", "verifiedAt": "2026-02-27T02:45:00Z"}], "itemLedger": [{"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "Nguyễn Hoàng Minh", "pledgedAt": "2026-02-27T02:00:00Z"}, {"qty": 550.000, "kind": "ITEM", "unit": "kg", "detail": "Gạo tẻ", "anonymous": false, "donorName": "Nguyễn Hoàng Minh", "pledgedAt": "2026-02-28T03:00:00Z"}, {"qty": 1.000, "kind": "ASSET", "unit": "chiếc", "detail": "Thuyền composite 5 chỗ", "anonymous": false, "donorName": "Công ty TNHH Sóng Xanh", "pledgedAt": "2026-03-01T04:00:00Z"}], "statusDist": [{"count": 1, "label": "VERIFIED"}], "evidenceInPdf": [], "reportAvailable": false}	\N	\N	\N	\N	\N	\N	\N	\N	2026-05-05 22:40:51.956463+07	2026-05-05 22:40:52.024429+07
50b2a84b-7a67-4709-bd5c-5966adc63e39	94e902b4-6fd7-4085-b678-06577408b94a	Báo cáo hậu chiến dịch: Cứu trợ hỏa hoạn		\N	\N	FINAL_REPORT	ADMIN	301ca1a2-b667-44d6-862c-ebe926f86cf9	6f0bd943-9644-4223-96ec-a9d67e366396	SUBMITTED	INTERNAL	2	f	f	{"ops": {"auditLogs": 1, "publicPack": false, "reliefPoints": 0, "evidenceInPdf": 9, "evidenceTotal": 9, "stagingPoints": 1, "evidencePublic": 0, "activitiesCompleted": 0, "fieldReportsApproved": 0}, "stats": {"donorCount": 2, "verifiedCash": 6000000.00, "anonymousCount": 0, "contributionCount": 2}, "header": {"id": "94e902b4-6fd7-4085-b678-06577408b94a", "code": "cuu-tro-hoa-hoan-94e902b4", "name": "Cứu trợ hỏa hoạn", "areaLabel": "", "districtLabel": "20, Ưng Bình, Phường Vỹ Dạ, 54000, Việt Nam"}, "kindDist": [{"count": 2, "label": "CASH"}, {"count": 2, "label": "Tiền mặt"}, {"count": 1, "label": "Hiện vật"}], "cashLedger": [{"amount": 5000000.00, "detail": "", "anonymous": false, "donorName": "Tĩnh · 0981747104", "verifiedAt": "2026-05-06T12:06:49.776196Z"}, {"amount": 1000000.00, "detail": "", "anonymous": false, "donorName": "abc · 0981747104", "verifiedAt": "2026-05-06T12:31:36.305315Z"}], "itemLedger": [{"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "Tĩnh · 0981747104", "pledgedAt": "2026-05-06T12:06:49.775253Z"}, {"qty": 3.000, "kind": "ITEM", "unit": "kg", "detail": "Gạo", "anonymous": false, "donorName": "Trương Nhi", "pledgedAt": "2026-05-06T12:13:03.739208Z"}, {"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "abc · 0981747104", "pledgedAt": "2026-05-06T12:31:36.304359Z"}], "statusDist": [{"count": 2, "label": "VERIFIED"}], "evidenceInPdf": [{"id": "4ff276a2-4666-4873-8d61-6a341e951004", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-4ff276a2-4666-4873-8d61-6a341e951004.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134106921032180776.jpg"}, {"id": "cec71249-5eb3-4918-b967-b116df0b9534", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-cec71249-5eb3-4918-b967-b116df0b9534.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134114881734142855.jpg"}, {"id": "457e9cb2-933a-4c00-82ca-009b4b3f067e", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-457e9cb2-933a-4c00-82ca-009b4b3f067e.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134121567520880692.jpg"}, {"id": "babe1b78-b842-47f8-85bd-ee567e8bb700", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-babe1b78-b842-47f8-85bd-ee567e8bb700.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134128254839623417.jpg"}, {"id": "86b59bff-2dca-4533-9aa5-f16b690686d0", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-86b59bff-2dca-4533-9aa5-f16b690686d0.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134134528361596517.jpg"}, {"id": "e88fe578-e056-4fe4-935c-922999b9c761", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-e88fe578-e056-4fe4-935c-922999b9c761.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134141658805721069.jpg"}, {"id": "2f28b5b4-ff6a-4656-9d47-340145c4b208", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-2f28b5b4-ff6a-4656-9d47-340145c4b208.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134190845977057676.jpg"}, {"id": "a86d04ac-f35a-4c65-8c3e-96efc7800508", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-a86d04ac-f35a-4c65-8c3e-96efc7800508.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134197059147112963.jpg"}, {"id": "0dad2342-c452-4364-94eb-ef16961ed4c0", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-0dad2342-c452-4364-94eb-ef16961ed4c0.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134204621580142546.jpg"}], "reportAvailable": true}	\N	\N	\N	\N	\N	\N	\N	\N	2026-05-06 19:36:59.073727+07	2026-05-06 19:36:59.238886+07
1ed71c51-3da0-4061-af85-eb68bd5a80cc	94e902b4-6fd7-4085-b678-06577408b94a	Báo cáo hậu chiến dịch: Cứu trợ hỏa hoạn	\N	\N	\N	FINAL_REPORT	VOLUNTEER	fd1b21d4-1bbe-4867-a88f-df4269478bda	d182db8b-9a21-4959-bd6d-264dbb17b1e1	SUBMITTED	INTERNAL	2	f	f	{"ops": {"auditLogs": 1, "publicPack": false, "reliefPoints": 0, "evidenceInPdf": 9, "evidenceTotal": 9, "stagingPoints": 1, "evidencePublic": 0, "activitiesCompleted": 0, "fieldReportsApproved": 0}, "stats": {"donorCount": 2, "verifiedCash": 6000000.00, "anonymousCount": 0, "contributionCount": 2}, "header": {"id": "94e902b4-6fd7-4085-b678-06577408b94a", "code": "cuu-tro-hoa-hoan-94e902b4", "name": "Cứu trợ hỏa hoạn", "areaLabel": "", "districtLabel": "20, Ưng Bình, Phường Vỹ Dạ, 54000, Việt Nam"}, "kindDist": [{"count": 2, "label": "CASH"}, {"count": 2, "label": "Tiền mặt"}, {"count": 1, "label": "Hiện vật"}], "cashLedger": [{"amount": 5000000.00, "detail": "", "anonymous": false, "donorName": "Tĩnh · 0981747104", "verifiedAt": "2026-05-06T12:06:49.776196Z"}, {"amount": 1000000.00, "detail": "", "anonymous": false, "donorName": "abc · 0981747104", "verifiedAt": "2026-05-06T12:31:36.305315Z"}], "itemLedger": [{"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "Tĩnh · 0981747104", "pledgedAt": "2026-05-06T12:06:49.775253Z"}, {"qty": 3.000, "kind": "ITEM", "unit": "kg", "detail": "Gạo", "anonymous": false, "donorName": "Trương Nhi", "pledgedAt": "2026-05-06T12:13:03.739208Z"}, {"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "abc · 0981747104", "pledgedAt": "2026-05-06T12:31:36.304359Z"}], "statusDist": [{"count": 2, "label": "VERIFIED"}], "evidenceInPdf": [{"id": "4ff276a2-4666-4873-8d61-6a341e951004", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-4ff276a2-4666-4873-8d61-6a341e951004.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134106921032180776.jpg"}, {"id": "cec71249-5eb3-4918-b967-b116df0b9534", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-cec71249-5eb3-4918-b967-b116df0b9534.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134114881734142855.jpg"}, {"id": "457e9cb2-933a-4c00-82ca-009b4b3f067e", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-457e9cb2-933a-4c00-82ca-009b4b3f067e.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134121567520880692.jpg"}, {"id": "babe1b78-b842-47f8-85bd-ee567e8bb700", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-babe1b78-b842-47f8-85bd-ee567e8bb700.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134128254839623417.jpg"}, {"id": "86b59bff-2dca-4533-9aa5-f16b690686d0", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-86b59bff-2dca-4533-9aa5-f16b690686d0.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134134528361596517.jpg"}, {"id": "e88fe578-e056-4fe4-935c-922999b9c761", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-e88fe578-e056-4fe4-935c-922999b9c761.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134141658805721069.jpg"}, {"id": "2f28b5b4-ff6a-4656-9d47-340145c4b208", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-2f28b5b4-ff6a-4656-9d47-340145c4b208.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134190845977057676.jpg"}, {"id": "a86d04ac-f35a-4c65-8c3e-96efc7800508", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-a86d04ac-f35a-4c65-8c3e-96efc7800508.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134197059147112963.jpg"}, {"id": "0dad2342-c452-4364-94eb-ef16961ed4c0", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-0dad2342-c452-4364-94eb-ef16961ed4c0.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134204621580142546.jpg"}], "reportAvailable": true}	\N	\N	\N	\N	\N	\N	\N	\N	2026-05-06 19:57:41.072922+07	2026-05-06 19:57:41.072922+07
40403ce7-f92f-4617-9353-e4b9a2089708	94e902b4-6fd7-4085-b678-06577408b94a	Báo cáo hậu chiến dịch: Cứu trợ hỏa hoạn	\N	\N	\N	FINAL_REPORT	VOLUNTEER	fd1b21d4-1bbe-4867-a88f-df4269478bda	b00a47c0-b1d3-46bf-817f-d84e814dcd04	SUBMITTED	INTERNAL	2	f	f	{"ops": {"auditLogs": 1, "publicPack": false, "reliefPoints": 0, "evidenceInPdf": 9, "evidenceTotal": 9, "stagingPoints": 1, "evidencePublic": 0, "activitiesCompleted": 0, "fieldReportsApproved": 0}, "stats": {"donorCount": 2, "verifiedCash": 6000000.00, "anonymousCount": 0, "contributionCount": 2}, "header": {"id": "94e902b4-6fd7-4085-b678-06577408b94a", "code": "cuu-tro-hoa-hoan-94e902b4", "name": "Cứu trợ hỏa hoạn", "areaLabel": "", "districtLabel": "20, Ưng Bình, Phường Vỹ Dạ, 54000, Việt Nam"}, "kindDist": [{"count": 2, "label": "CASH"}, {"count": 2, "label": "Tiền mặt"}, {"count": 1, "label": "Hiện vật"}], "cashLedger": [{"amount": 5000000.00, "detail": "", "anonymous": false, "donorName": "Tĩnh · 0981747104", "verifiedAt": "2026-05-06T12:06:49.776196Z"}, {"amount": 1000000.00, "detail": "", "anonymous": false, "donorName": "abc · 0981747104", "verifiedAt": "2026-05-06T12:31:36.305315Z"}], "itemLedger": [{"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "Tĩnh · 0981747104", "pledgedAt": "2026-05-06T12:06:49.775253Z"}, {"qty": 3.000, "kind": "ITEM", "unit": "kg", "detail": "Gạo", "anonymous": false, "donorName": "Trương Nhi", "pledgedAt": "2026-05-06T12:13:03.739208Z"}, {"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "abc · 0981747104", "pledgedAt": "2026-05-06T12:31:36.304359Z"}], "statusDist": [{"count": 2, "label": "VERIFIED"}], "evidenceInPdf": [{"id": "4ff276a2-4666-4873-8d61-6a341e951004", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-4ff276a2-4666-4873-8d61-6a341e951004.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134106921032180776.jpg"}, {"id": "cec71249-5eb3-4918-b967-b116df0b9534", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-cec71249-5eb3-4918-b967-b116df0b9534.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134114881734142855.jpg"}, {"id": "457e9cb2-933a-4c00-82ca-009b4b3f067e", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-457e9cb2-933a-4c00-82ca-009b4b3f067e.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134121567520880692.jpg"}, {"id": "babe1b78-b842-47f8-85bd-ee567e8bb700", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-babe1b78-b842-47f8-85bd-ee567e8bb700.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134128254839623417.jpg"}, {"id": "86b59bff-2dca-4533-9aa5-f16b690686d0", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-86b59bff-2dca-4533-9aa5-f16b690686d0.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134134528361596517.jpg"}, {"id": "e88fe578-e056-4fe4-935c-922999b9c761", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-e88fe578-e056-4fe4-935c-922999b9c761.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134141658805721069.jpg"}, {"id": "2f28b5b4-ff6a-4656-9d47-340145c4b208", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-2f28b5b4-ff6a-4656-9d47-340145c4b208.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134190845977057676.jpg"}, {"id": "a86d04ac-f35a-4c65-8c3e-96efc7800508", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-a86d04ac-f35a-4c65-8c3e-96efc7800508.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134197059147112963.jpg"}, {"id": "0dad2342-c452-4364-94eb-ef16961ed4c0", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-0dad2342-c452-4364-94eb-ef16961ed4c0.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134204621580142546.jpg"}], "reportAvailable": true}	\N	\N	\N	\N	\N	\N	\N	\N	2026-05-06 20:00:01.948819+07	2026-05-06 20:00:01.948819+07
09586152-d34d-4541-8bfc-e83f24a8ebba	60000000-0000-0000-0000-000000000001	Báo cáo hậu chiến dịch: Cứu trợ lũ Huế - Thuận An 02/2026	\N	\N	\N	FINAL_REPORT	VOLUNTEER	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	c2578b40-0d3e-443e-b724-2f18a847431d	SUBMITTED	INTERNAL	2	f	f	{"ops": {"auditLogs": 1, "publicPack": true, "reliefPoints": 1, "evidenceInPdf": 0, "evidenceTotal": 0, "stagingPoints": 1, "evidencePublic": 0, "activitiesCompleted": 1, "fieldReportsApproved": 1}, "stats": {"donorCount": 1, "verifiedCash": 23000000.00, "anonymousCount": 0, "contributionCount": 1}, "header": {"id": "60000000-0000-0000-0000-000000000001", "code": "cuu-tro-lu-hue-thuan-an-02-2026", "name": "Cứu trợ lũ Huế - Thuận An 02/2026", "areaLabel": "", "districtLabel": "Phường Thuận An, quận Thuận Hóa, TP Huế"}, "kindDist": [{"count": 1, "label": "CASH"}, {"count": 1, "label": "Hiện vật"}, {"count": 1, "label": "Tài sản mượn"}, {"count": 1, "label": "Tiền mặt"}], "cashLedger": [{"amount": 23000000.00, "detail": "Ủng hộ quỹ khẩn cấp cho chiến dịch 1", "anonymous": false, "donorName": "Nguyễn Hoàng Minh", "verifiedAt": "2026-02-27T02:45:00Z"}], "itemLedger": [{"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "Nguyễn Hoàng Minh", "pledgedAt": "2026-02-27T02:00:00Z"}, {"qty": 550.000, "kind": "ITEM", "unit": "kg", "detail": "Gạo tẻ", "anonymous": false, "donorName": "Nguyễn Hoàng Minh", "pledgedAt": "2026-02-28T03:00:00Z"}, {"qty": 1.000, "kind": "ASSET", "unit": "chiếc", "detail": "Thuyền composite 5 chỗ", "anonymous": false, "donorName": "Công ty TNHH Sóng Xanh", "pledgedAt": "2026-03-01T04:00:00Z"}], "statusDist": [{"count": 1, "label": "VERIFIED"}], "evidenceInPdf": [], "reportAvailable": false}	\N	\N	\N	\N	\N	\N	\N	\N	2026-05-06 20:17:10.887037+07	2026-05-06 20:17:10.887037+07
a12e9c2b-7899-4eef-bc0d-f45e46cc4cc4	94e902b4-6fd7-4085-b678-06577408b94a	Báo cáo hậu chiến dịch: Cứu trợ hỏa hoạn	\N	\N	\N	FINAL_REPORT	VOLUNTEER	fd1b21d4-1bbe-4867-a88f-df4269478bda	30839610-2389-4d01-8f2d-b3c138dc9044	SUBMITTED	INTERNAL	2	f	f	{"ops": {"auditLogs": 1, "publicPack": false, "reliefPoints": 0, "evidenceInPdf": 9, "evidenceTotal": 9, "stagingPoints": 1, "evidencePublic": 0, "activitiesCompleted": 0, "fieldReportsApproved": 0}, "stats": {"donorCount": 2, "verifiedCash": 6000000.00, "anonymousCount": 0, "contributionCount": 2}, "header": {"id": "94e902b4-6fd7-4085-b678-06577408b94a", "code": "cuu-tro-hoa-hoan-94e902b4", "name": "Cứu trợ hỏa hoạn", "areaLabel": "", "districtLabel": "20, Ưng Bình, Phường Vỹ Dạ, 54000, Việt Nam"}, "kindDist": [{"count": 2, "label": "CASH"}, {"count": 2, "label": "Tiền mặt"}, {"count": 1, "label": "Hiện vật"}], "cashLedger": [{"amount": 5000000.00, "detail": "", "anonymous": false, "donorName": "Tĩnh · 0981747104", "verifiedAt": "2026-05-06T12:06:49.776196Z"}, {"amount": 1000000.00, "detail": "", "anonymous": false, "donorName": "abc · 0981747104", "verifiedAt": "2026-05-06T12:31:36.305315Z"}], "itemLedger": [{"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "Tĩnh · 0981747104", "pledgedAt": "2026-05-06T12:06:49.775253Z"}, {"qty": 3.000, "kind": "ITEM", "unit": "kg", "detail": "Gạo", "anonymous": false, "donorName": "Trương Nhi", "pledgedAt": "2026-05-06T12:13:03.739208Z"}, {"qty": 0, "kind": "CASH", "unit": "", "detail": "", "anonymous": false, "donorName": "abc · 0981747104", "pledgedAt": "2026-05-06T12:31:36.304359Z"}], "statusDist": [{"count": 2, "label": "VERIFIED"}], "evidenceInPdf": [{"id": "4ff276a2-4666-4873-8d61-6a341e951004", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-4ff276a2-4666-4873-8d61-6a341e951004.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134106921032180776.jpg"}, {"id": "cec71249-5eb3-4918-b967-b116df0b9534", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-cec71249-5eb3-4918-b967-b116df0b9534.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134114881734142855.jpg"}, {"id": "457e9cb2-933a-4c00-82ca-009b4b3f067e", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-457e9cb2-933a-4c00-82ca-009b4b3f067e.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134121567520880692.jpg"}, {"id": "babe1b78-b842-47f8-85bd-ee567e8bb700", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-babe1b78-b842-47f8-85bd-ee567e8bb700.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134128254839623417.jpg"}, {"id": "86b59bff-2dca-4533-9aa5-f16b690686d0", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-86b59bff-2dca-4533-9aa5-f16b690686d0.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134134528361596517.jpg"}, {"id": "e88fe578-e056-4fe4-935c-922999b9c761", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-e88fe578-e056-4fe4-935c-922999b9c761.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134141658805721069.jpg"}, {"id": "2f28b5b4-ff6a-4656-9d47-340145c4b208", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-2f28b5b4-ff6a-4656-9d47-340145c4b208.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134190845977057676.jpg"}, {"id": "a86d04ac-f35a-4c65-8c3e-96efc7800508", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-a86d04ac-f35a-4c65-8c3e-96efc7800508.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134197059147112963.jpg"}, {"id": "0dad2342-c452-4364-94eb-ef16961ed4c0", "note": "Ảnh bằng chứng hậu chiến dịch", "fileUrl": "/media/campaigns/94e902b4-6fd7-4085-b678-06577408b94a/evidence/ev-0dad2342-c452-4364-94eb-ef16961ed4c0.jpg", "category": "Bàn giao", "mimeType": "image/jpeg", "inReportPdf": true, "originalName": "134204621580142546.jpg"}], "reportAvailable": true}	\N	\N	\N	\N	\N	\N	\N	\N	2026-05-06 20:21:16.62962+07	2026-05-06 20:21:16.62962+07
\.


--
-- TOC entry 6670 (class 0 OID 30477)
-- Dependencies: 236
-- Data for Name: campaign_role; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.campaign_role (code, name) FROM stdin;
warehouse_keeper	Phụ trách điểm tập kết
field_inspector	Tiền trạm/xác minh thực địa
driver	Vận chuyển
team_lead	Trưởng nhóm hiện trường
medic	Hỗ trợ y tế
boat_operator	Vận hành thuyền/xuồng
logistics_coordinator	Điều phối hậu cần
communications_officer	Thông tin liên lạc
kitchen_support	Hỗ trợ nấu ăn
dispatcher	Điều phối vận chuyển
\.


--
-- TOC entry 6667 (class 0 OID 30414)
-- Dependencies: 233
-- Data for Name: chien_dich; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chien_dich (id, yeu_cau_id, name, description, public_slug, fundraising_start_at, fundraising_end_at, status, created_by_admin, created_at, updated_at, verified_by_admin, verified_at, support_status, support_status_updated_at, is_sos, opened_by_admin, opened_at, open_notification_sent_at, last_open_notification_id, last_open_notification_status) FROM stdin;
7b932b14-6bfc-4620-bd4d-15cc16ae16eb	988a00ff-e703-4218-bbc8-c9ad02ed1baa	Cứu trợ đồ án tốt nghiệp	Deadline dí sát đít mà vẫn chưa hoàn thành, cứu giá	cuu-tro-o-an-tot-nghiep-7b932b14	2026-05-03 17:55:00+07	2026-06-12 17:55:00+07	FUNDRAISING_OPEN	\N	2026-05-03 17:49:08.366358+07	2026-05-03 17:58:46.188896+07	\N	\N	UNASSIGNED	2026-05-03 17:49:08.366358+07	f	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-03 17:55:46.053379+07	2026-05-03 17:58:59.390499+07	33174c09-89de-4af5-be95-f0effe110aaa	SENT
b2f7b19a-a7a7-40d6-b73e-5a70e16d4936	8eb42cdc-f4ed-4879-b926-799a88b0cae7	yêu cầu tesst		yeu-cau-tesst-b2f7b19a	\N	\N	READY	\N	2026-05-06 18:51:20.527693+07	2026-05-06 18:51:20.527693+07	\N	\N	UNASSIGNED	2026-05-06 18:51:20.527693+07	f	\N	\N	\N	\N	\N
94e902b4-6fd7-4085-b678-06577408b94a	2923d803-dbac-4822-9400-b90e8b8d8f5e	Cứu trợ hỏa hoạn	Bất cẩn làm bén lửa trong lúc đang nấu ăn. Dẫn đến bùng cháy	cuu-tro-hoa-hoan-94e902b4	2026-05-06 19:01:00+07	2026-06-06 19:01:00+07	CLOSED	\N	2026-05-06 18:59:31.590278+07	2026-05-06 19:32:29.523408+07	\N	\N	UNASSIGNED	2026-05-06 18:59:31.590278+07	f	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-06 19:30:35.634667+07	2026-05-06 19:03:02.587644+07	b9e30f8f-7ba8-4365-a2b2-7bfb4fda91f2	SENT
dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	29ea3e2b-35c9-4d28-b00b-f697fe2c1a54	Cứu hộ	Cứu ng mắc kẹt Cứu ng mắc kẹt Cứu ng mắc kẹt	cuu-ho-dc7ef7b3	2026-05-04 20:44:00+07	2026-07-10 20:44:00+07	FUNDRAISING_OPEN	\N	2026-05-04 20:41:08.924379+07	2026-05-04 20:44:32.675637+07	\N	\N	UNASSIGNED	2026-05-04 20:41:08.924379+07	f	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-04 20:44:32.675637+07	\N	\N	\N
60000000-0000-0000-0000-000000000009	20000000-0000-0000-0000-000000000009	Phú Mậu vượt triều cường 02/2026	Chiến dịch phú mậu vượt triều cường 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	phu-mau-vuot-trieu-cuong-02-2026	2026-02-20 08:00:00+07	2026-11-04 08:00:00+07	FUNDRAISING_OPEN	00000000-0000-0000-0000-000000000001	2026-02-20 08:00:00+07	2026-05-01 17:12:01.506864+07	00000000-0000-0000-0000-000000000001	2026-02-15 08:00:00+07	UNASSIGNED	2026-03-29 10:40:14.06589+07	f	\N	\N	\N	\N	\N
60000000-0000-0000-0000-000000000008	20000000-0000-0000-0000-000000000008	Tiếp sức Hải Lăng khu tái định cư 02/2026	Chiến dịch tiếp sức hải lăng khu tái định cư 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	tiep-suc-hai-lang-khu-tai-dinh-cu-02-2026	2026-02-19 08:00:00+07	2028-09-03 08:00:00+07	FUNDRAISING_OPEN	00000000-0000-0000-0000-000000000001	2026-02-19 08:00:00+07	2026-05-01 17:10:54.032169+07	00000000-0000-0000-0000-000000000001	2026-02-14 08:00:00+07	PARTIAL	2026-03-29 10:40:14.06589+07	f	\N	\N	\N	\N	\N
60000000-0000-0000-0000-000000000007	20000000-0000-0000-0000-000000000007	Cứu trợ Hòa Bắc vùng cô lập 02/2026	Chiến dịch cứu trợ hòa bắc vùng cô lập 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	cuu-tro-hoa-bac-vung-co-lap-02-2026	2026-02-18 08:00:00+07	2026-07-12 08:00:00+07	FUNDRAISING_OPEN	00000000-0000-0000-0000-000000000001	2026-02-18 08:00:00+07	2026-05-01 17:14:13.779186+07	00000000-0000-0000-0000-000000000001	2026-02-13 08:00:00+07	PARTIAL	2026-03-29 10:40:14.06589+07	f	\N	\N	\N	\N	\N
60000000-0000-0000-0000-000000000006	20000000-0000-0000-0000-000000000006	Đồng hành cùng An Ninh Đông 02/2026	Chiến dịch đồng hành cùng an ninh đông 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	dong-hanh-an-ninh-dong-02-2026	2026-02-17 08:00:00+07	2026-08-18 08:00:00+07	FUNDRAISING_OPEN	00000000-0000-0000-0000-000000000001	2026-02-17 08:00:00+07	2026-05-01 17:14:34.904379+07	00000000-0000-0000-0000-000000000001	2026-02-12 08:00:00+07	PARTIAL	2026-03-29 10:40:14.06589+07	f	\N	\N	\N	\N	\N
60000000-0000-0000-0000-000000000005	20000000-0000-0000-0000-000000000005	Hỗ trợ Lệ Thủy sau ngập 02/2026	Chiến dịch hỗ trợ lệ thủy sau ngập 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	ho-tro-le-thuy-sau-ngap-02-2026	2026-02-16 08:00:00+07	2026-07-24 08:00:00+07	FUNDRAISING_OPEN	00000000-0000-0000-0000-000000000001	2026-02-16 08:00:00+07	2026-05-01 17:15:01.251027+07	00000000-0000-0000-0000-000000000001	2026-02-11 08:00:00+07	PARTIAL	2026-03-29 10:40:14.06589+07	f	\N	\N	\N	\N	\N
60000000-0000-0000-0000-000000000002	20000000-0000-0000-0000-000000000002	Hỗ trợ Trà Leng sau sạt lở 02/2026	Chiến dịch hỗ trợ trà leng sau sạt lở 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	ho-tro-tra-leng-sau-sat-lo-02-2026	2026-02-13 08:00:00+07	2026-02-25 08:00:00+07	CLOSED	00000000-0000-0000-0000-000000000001	2026-02-13 08:00:00+07	2026-05-01 17:51:46.145469+07	00000000-0000-0000-0000-000000000001	2026-02-08 08:00:00+07	COMPLETED	2026-03-29 10:40:14.06589+07	f	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-01 17:33:15.025924+07	\N	\N	\N
60000000-0000-0000-0000-000000000010	20000000-0000-0000-0000-000000000010	Hỗ trợ Phước Sơn sau chia cắt 02/2026	Chiến dịch hỗ trợ phước sơn sau chia cắt 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	ho-tro-phuoc-son-sau-chia-cat-02-2026	2026-02-21 08:00:00+07	2026-12-05 08:00:00+07	FUNDRAISING_OPEN	00000000-0000-0000-0000-000000000001	2026-02-21 08:00:00+07	2026-05-01 18:04:01.809063+07	00000000-0000-0000-0000-000000000001	2026-02-16 08:00:00+07	UNASSIGNED	2026-03-29 10:40:14.06589+07	f	\N	\N	\N	\N	\N
60000000-0000-0000-0000-000000000001	20000000-0000-0000-0000-000000000001	Cứu trợ lũ Huế - Thuận An 02/2026	Chiến dịch cứu trợ lũ huế - thuận an 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	cuu-tro-lu-hue-thuan-an-02-2026	2026-02-12 08:00:00+07	2026-02-24 08:00:00+07	CLOSED	00000000-0000-0000-0000-000000000001	2026-02-12 08:00:00+07	2026-05-02 17:44:51.379201+07	00000000-0000-0000-0000-000000000001	2026-02-07 08:00:00+07	COMPLETED	2026-03-29 10:40:14.06589+07	t	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-02 17:44:45.260364+07	\N	\N	\N
60000000-0000-0000-0000-000000000003	20000000-0000-0000-0000-000000000003	Nước sạch cho Gio Hải 02/2026	Chiến dịch nước sạch cho gio hải 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	nuoc-sach-gio-hai-02-2026	2026-02-14 08:00:00+07	2026-02-26 08:00:00+07	CLOSED	00000000-0000-0000-0000-000000000001	2026-02-14 08:00:00+07	2026-05-04 20:48:19.909643+07	00000000-0000-0000-0000-000000000001	2026-02-09 08:00:00+07	COMPLETED	2026-03-29 10:40:14.06589+07	f	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-04 20:48:13.763189+07	\N	\N	\N
60000000-0000-0000-0000-000000000004	20000000-0000-0000-0000-000000000004	Tiếp tế Minh Long 02/2026	Chiến dịch tiếp tế minh long 02/2026 nhằm hỗ trợ trực tiếp các hộ dân bị ảnh hưởng, ưu tiên lương thực, nước sạch và điều phối hiện trường.	tiep-te-minh-long-02-2026	2026-02-15 08:00:00+07	2026-02-27 08:00:00+07	CLOSED	00000000-0000-0000-0000-000000000001	2026-02-15 08:00:00+07	2026-05-04 20:48:25.996336+07	00000000-0000-0000-0000-000000000001	2026-02-10 08:00:00+07	COMPLETED	2026-03-29 10:40:14.06589+07	f	301ca1a2-b667-44d6-862c-ebe926f86cf9	2026-05-04 20:48:07.438247+07	\N	\N	\N
\.


--
-- TOC entry 6694 (class 0 OID 32762)
-- Dependencies: 265
-- Data for Name: chien_dich_danh_muc; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chien_dich_danh_muc (chien_dich_id, danh_muc_id, is_primary, created_at) FROM stdin;
60000000-0000-0000-0000-000000000002	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000003	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000004	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000005	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000006	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000007	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000008	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000009	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000010	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000001	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000003	53567045-ae95-4c28-bd67-604a3ab01243	f	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000006	53567045-ae95-4c28-bd67-604a3ab01243	f	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000007	53567045-ae95-4c28-bd67-604a3ab01243	f	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000009	53567045-ae95-4c28-bd67-604a3ab01243	f	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000004	fc7be0c3-9fb3-4591-9336-c7e0d3234e2e	f	2026-03-29 10:40:14.06589+07
60000000-0000-0000-0000-000000000006	9c3b958f-9c9a-4b4f-8ee7-0a030a4b72e3	f	2026-03-29 10:40:14.06589+07
7b932b14-6bfc-4620-bd4d-15cc16ae16eb	6db240d7-f3be-4cc9-af22-fa3e9a2ecc05	t	2026-05-03 17:49:38.682818+07
dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-05-04 20:44:09.194735+07
94e902b4-6fd7-4085-b678-06577408b94a	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-05-06 18:59:42.492974+07
\.


--
-- TOC entry 6699 (class 0 OID 41185)
-- Dependencies: 271
-- Data for Name: chien_dich_diem_tap_ket; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chien_dich_diem_tap_ket (chien_dich_id, diem_tap_ket_id, created_at, created_by_admin) FROM stdin;
60000000-0000-0000-0000-000000000002	62000000-0000-0000-0000-000000000002	2026-04-19 22:31:15.240698+07	\N
60000000-0000-0000-0000-000000000003	62000000-0000-0000-0000-000000000003	2026-04-19 22:31:15.240698+07	\N
60000000-0000-0000-0000-000000000004	62000000-0000-0000-0000-000000000004	2026-04-19 22:31:15.240698+07	\N
60000000-0000-0000-0000-000000000006	62000000-0000-0000-0000-000000000006	2026-04-19 22:31:15.240698+07	\N
60000000-0000-0000-0000-000000000008	62000000-0000-0000-0000-000000000008	2026-04-19 22:31:15.240698+07	\N
60000000-0000-0000-0000-000000000001	62000000-0000-0000-0000-000000000010	2026-04-19 22:31:15.240698+07	\N
60000000-0000-0000-0000-000000000007	62000000-0000-0000-0000-000000000010	2026-05-01 18:02:44.399789+07	\N
60000000-0000-0000-0000-000000000010	62000000-0000-0000-0000-000000000010	2026-05-01 18:03:51.775214+07	\N
60000000-0000-0000-0000-000000000005	62000000-0000-0000-0000-000000000007	2026-05-02 00:34:18.940002+07	\N
7b932b14-6bfc-4620-bd4d-15cc16ae16eb	62000000-0000-0000-0000-000000000009	2026-05-03 17:55:07.990595+07	\N
60000000-0000-0000-0000-000000000009	62000000-0000-0000-0000-000000000009	2026-05-03 21:27:11.157593+07	\N
dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	62000000-0000-0000-0000-000000000010	2026-05-04 20:43:37.348157+07	\N
94e902b4-6fd7-4085-b678-06577408b94a	62000000-0000-0000-0000-000000000009	2026-05-06 19:01:08.230916+07	\N
\.


--
-- TOC entry 6671 (class 0 OID 30486)
-- Dependencies: 237
-- Data for Name: chien_dich_user_role; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chien_dich_user_role (chien_dich_id, user_id, role_code, assigned_by, assigned_at) FROM stdin;
60000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000006	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-12 08:15:00+07
60000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000007	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-12 08:20:00+07
60000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000015	driver	00000000-0000-0000-0000-000000000001	2026-02-12 08:25:00+07
60000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000007	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-13 08:15:00+07
60000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000015	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-13 08:20:00+07
60000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000016	driver	00000000-0000-0000-0000-000000000001	2026-02-13 08:25:00+07
60000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000015	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-14 08:15:00+07
60000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000016	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-14 08:20:00+07
60000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000017	driver	00000000-0000-0000-0000-000000000001	2026-02-14 08:25:00+07
60000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000016	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-15 08:15:00+07
60000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000017	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-15 08:20:00+07
60000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000022	driver	00000000-0000-0000-0000-000000000001	2026-02-15 08:25:00+07
60000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000017	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-16 08:15:00+07
60000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000022	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-16 08:20:00+07
60000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000023	driver	00000000-0000-0000-0000-000000000001	2026-02-16 08:25:00+07
60000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000022	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-17 08:15:00+07
60000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000023	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-17 08:20:00+07
60000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000024	driver	00000000-0000-0000-0000-000000000001	2026-02-17 08:25:00+07
60000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000023	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-18 08:15:00+07
60000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000024	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-18 08:20:00+07
60000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000025	driver	00000000-0000-0000-0000-000000000001	2026-02-18 08:25:00+07
60000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000024	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-19 08:15:00+07
60000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000025	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-19 08:20:00+07
60000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000026	driver	00000000-0000-0000-0000-000000000001	2026-02-19 08:25:00+07
60000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000025	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-20 08:15:00+07
60000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000026	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-20 08:20:00+07
60000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000006	driver	00000000-0000-0000-0000-000000000001	2026-02-20 08:25:00+07
60000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000026	warehouse_keeper	00000000-0000-0000-0000-000000000001	2026-02-21 08:15:00+07
60000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000006	field_inspector	00000000-0000-0000-0000-000000000001	2026-02-21 08:20:00+07
60000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000007	driver	00000000-0000-0000-0000-000000000001	2026-02-21 08:25:00+07
\.


--
-- TOC entry 6692 (class 0 OID 32722)
-- Dependencies: 263
-- Data for Name: danh_muc; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.danh_muc (id, code, name, description, icon_key, sort_order, is_active, created_at) FROM stdin;
f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	THIEN_TAI	Thiên tai	Lũ, ngập, sạt lở, bão, triều cường, cô lập	storm	10	t	2026-03-29 10:40:14.06589+07
53567045-ae95-4c28-bd67-604a3ab01243	NUOC_SACH	Nước sạch	Nhu cầu nước uống, lọc nước, bồn chứa	droplets	20	t	2026-03-29 10:40:14.06589+07
fc7be0c3-9fb3-4591-9336-c7e0d3234e2e	Y_TE	Y tế	Thuốc men, khám chữa bệnh, hỗ trợ y tế	heart-pulse	30	t	2026-03-29 10:40:14.06589+07
6db240d7-f3be-4cc9-af22-fa3e9a2ecc05	GIAO_DUC	Giáo dục	Sách vở, học tập, trường lớp	graduation-cap	40	t	2026-03-29 10:40:14.06589+07
6e02811b-d312-449d-8eb8-b505dacd7c9d	MOI_TRUONG	Môi trường	Xử lý rác, làm sạch môi trường	leaf	50	t	2026-03-29 10:40:14.06589+07
9c3b958f-9c9a-4b4f-8ee7-0a030a4b72e3	NHA_O	Nhà ở	Sửa nhà, mái tạm, tái thiết	house	60	t	2026-03-29 10:40:14.06589+07
86e33946-618e-4f8a-b73c-8c5601f0c856	TRE_EM	Trẻ em	Nhóm cần hỗ trợ có trẻ em	baby	70	t	2026-03-29 10:40:14.06589+07
d205efbc-71b7-46a2-bafa-b1abe2a2f652	NGUOI_GIA	Người cao tuổi	Nhóm cần hỗ trợ có người cao tuổi	users	80	t	2026-03-29 10:40:14.06589+07
\.


--
-- TOC entry 6668 (class 0 OID 30443)
-- Dependencies: 234
-- Data for Name: diem_cuu_tro; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.diem_cuu_tro (id, chien_dich_id, name, address_text, lat, lng, contact_name, contact_phone, geom, geo) FROM stdin;
61000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	Điểm cứu trợ 1	Phường Thuận An, quận Thuận Hóa, TP Huế	16.5680200	107.6397100	Lê Thị Thanh Hà phụ trách điểm	0901000002	0101000020E6100000253B3602F1E85A4053793BC269913040	0101000020E6100000253B3602F1E85A4053793BC269913040
61000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000002	Điểm cứu trợ 2	Thôn 1, Trà Leng, Nam Trà My, Quảng Nam	15.3377700	108.0923500	Trần Văn Đức phụ trách điểm	0901000003	0101000020E61000004772F90FE9055B40CD237F30F0AC2E40	0101000020E61000004772F90FE9055B40CD237F30F0AC2E40
61000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000003	Điểm cứu trợ 3	Xã Gio Hải, Gio Linh, Quảng Trị	16.9303100	107.1545300	Hoàng Thị Bích Ngọc phụ trách điểm	0901000008	0101000020E61000000E10CCD1E3C95A404A24D1CB28EE3040	0101000020E61000000E10CCD1E3C95A404A24D1CB28EE3040
61000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000004	Điểm cứu trợ 4	Xã Long Môn, Minh Long, Quảng Ngãi	14.9522100	108.6983100	Phạm Văn Khoa phụ trách điểm	0901000009	0101000020E6100000111E6D1CB12C5B402BD9B11188E72D40	0101000020E6100000111E6D1CB12C5B402BD9B11188E72D40
61000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000005	Điểm cứu trợ 5	Xã An Thủy, Lệ Thủy, Quảng Bình	17.0836600	106.7075400	Nguyễn Thị Thu Huyền phụ trách điểm	0901000010	0101000020E61000002827DA5548AD5A40BDFBE3BD6A153140	0101000020E61000002827DA5548AD5A40BDFBE3BD6A153140
61000000-0000-0000-0000-000000000006	60000000-0000-0000-0000-000000000006	Điểm cứu trợ 6	Xã An Ninh Đông, Tuy An, Phú Yên	13.2690100	109.3034200	Trần Quốc Bảo phụ trách điểm	0901000011	0101000020E6100000F33CB83B6B535B400B98C0ADBB892A40	0101000020E6100000F33CB83B6B535B400B98C0ADBB892A40
61000000-0000-0000-0000-000000000007	60000000-0000-0000-0000-000000000007	Điểm cứu trợ 7	Xã Hòa Bắc, Hòa Vang, Đà Nẵng	16.1934500	107.9950700	Bùi Thị Ngọc Hà phụ trách điểm	0901000018	0101000020E6100000C4CE143AAFFF5A4044696FF085313040	0101000020E6100000C4CE143AAFFF5A4044696FF085313040
61000000-0000-0000-0000-000000000008	60000000-0000-0000-0000-000000000008	Điểm cứu trợ 8	Xã Hải Trường, Hải Lăng, Quảng Trị	16.6990100	107.1989300	Ngô Văn Thành phụ trách điểm	0901000019	0101000020E61000005F0CE544BBCC5A40B493C151F2B23040	0101000020E61000005F0CE544BBCC5A40B493C151F2B23040
61000000-0000-0000-0000-000000000009	60000000-0000-0000-0000-000000000009	Điểm cứu trợ 9	Xã Phú Mậu, Phú Vang, TP Huế	16.5011100	107.6511100	Đặng Thị Mỹ Linh phụ trách điểm	0901000020	0101000020E61000004F0647C9ABE95A40D5B2B5BE48803040	0101000020E61000004F0647C9ABE95A40D5B2B5BE48803040
61000000-0000-0000-0000-000000000010	60000000-0000-0000-0000-000000000010	Điểm cứu trợ 10	Xã Phước Thành, Phước Sơn, Quảng Nam	15.3897200	107.8754500	Lương Văn Hải phụ trách điểm	0901000021	0101000020E610000020D26F5F07F85A40BA313D6189C72E40	0101000020E610000020D26F5F07F85A40BA313D6189C72E40
\.


--
-- TOC entry 6669 (class 0 OID 30460)
-- Dependencies: 235
-- Data for Name: diem_tap_ket; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.diem_tap_ket (id, chien_dich_id, name, address_text, lat, lng, contact_name, contact_phone, capacity_json, geom, geo) FROM stdin;
62000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	Điểm tập kết 1	Kho trung chuyển khu vực 1	16.5601200	107.6275100	Phạm Thị Lan	0901000006	{"ghi_chú": "Nhận hàng cứu trợ và tài sản cồng kềnh", "sức_chứa_tấn": 4}	0101000020E61000006EFAB31F29E85A40E5D53906648F3040	0101000020E61000006EFAB31F29E85A40E5D53906648F3040
62000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000002	Điểm tập kết 2	Kho trung chuyển khu vực 2	15.3298700	108.0801500	Võ Quốc Khang	0901000007	{"ghi_chú": "Nhận hàng cứu trợ và tài sản cồng kềnh", "sức_chứa_tấn": 5}	0101000020E61000009031772D21055B40F0DC7BB8E4A82E40	0101000020E61000009031772D21055B40F0DC7BB8E4A82E40
62000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000003	Điểm tập kết 3	Kho trung chuyển khu vực 3	16.9224100	107.1423300	Trần Thị Thảo	0901000015	{"ghi_chú": "Nhận hàng cứu trợ và tài sản cồng kềnh", "sức_chứa_tấn": 6}	0101000020E610000057CF49EF1BC95A40DC80CF0F23EC3040	0101000020E610000057CF49EF1BC95A40DC80CF0F23EC3040
62000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000004	Điểm tập kết 4	Kho trung chuyển khu vực 4	14.9443100	108.6861100	Lê Minh Tuấn	0901000016	{"ghi_chú": "Nhận hàng cứu trợ và tài sản cồng kềnh", "sức_chứa_tấn": 3}	0101000020E610000059DDEA39E92B5B404F92AE997CE32D40	0101000020E610000059DDEA39E92B5B404F92AE997CE32D40
62000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000005	Điểm tập kết 5	Kho trung chuyển khu vực 5	17.0757600	106.6953400	Nguyễn Văn Hải	0901000017	{"ghi_chú": "Nhận hàng cứu trợ và tài sản cồng kềnh", "sức_chứa_tấn": 4}	0101000020E610000071E6577380AC5A404F58E20165133140	0101000020E610000071E6577380AC5A404F58E20165133140
62000000-0000-0000-0000-000000000006	60000000-0000-0000-0000-000000000006	Điểm tập kết 6	Kho trung chuyển khu vực 6	13.2611100	109.2912200	Phan Ngọc Châu	0901000022	{"ghi_chú": "Nhận hàng cứu trợ và tài sản cồng kềnh", "sức_chứa_tấn": 5}	0101000020E61000003BFC3559A3525B402F51BD35B0852A40	0101000020E61000003BFC3559A3525B402F51BD35B0852A40
62000000-0000-0000-0000-000000000007	60000000-0000-0000-0000-000000000007	Điểm tập kết 7	Kho trung chuyển khu vực 7	16.1855500	107.9828700	Đỗ Minh Phúc	0901000023	{"ghi_chú": "Nhận hàng cứu trợ và tài sản cồng kềnh", "sức_chứa_tấn": 6}	0101000020E61000000D8E9257E7FE5A40D6C56D34802F3040	0101000020E61000000D8E9257E7FE5A40D6C56D34802F3040
62000000-0000-0000-0000-000000000008	60000000-0000-0000-0000-000000000008	Điểm tập kết 8	Kho trung chuyển khu vực 8	16.6911100	107.1867300	Lâm Quỳnh Anh	0901000024	{"ghi_chú": "Nhận hàng cứu trợ và tài sản cồng kềnh", "sức_chứa_tấn": 3}	0101000020E6100000A7CB6262F3CB5A4045F0BF95ECB03040	0101000020E6100000A7CB6262F3CB5A4045F0BF95ECB03040
62000000-0000-0000-0000-000000000010	60000000-0000-0000-0000-000000000007	Điểm tập kết 10	77, Nguyễn Huệ, Phú Nhuận, Phường Thuận Hoá, TT 54000, Việt Nam	16.4597330	107.5929610	Quách Tĩnh Trần Dương	0981747103	{"note": "", "tons": 0}	0101000020E61000006CB3B112F3E55A4058E4D70FB1753040	0101000020E61000006CB3B112F3E55A4058E4D70FB1753040
62000000-0000-0000-0000-000000000009	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	Điểm tập kết Dương Văn An	Dương Văn An, Xuân Phú, Phường Vỹ Dạ, 54000, Việt Nam	16.4677211	107.6036575	Nhi	0374685406	{"note": "", "tons": 0}	0101000020E61000000C1F1153A2E65A402E26EC91BC773040	0101000020E61000000C1F1153A2E65A402E26EC91BC773040
\.


--
-- TOC entry 6695 (class 0 OID 32783)
-- Dependencies: 266
-- Data for Name: dieu_phoi_nhat_ky; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dieu_phoi_nhat_ky (id, entity_type, entity_id, from_status, to_status, actor_user_id, note, created_at) FROM stdin;
36d025e3-34a3-424e-a61e-a3aa454d18f9	yeu_cau	20000000-0000-0000-0000-000000000002	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
9374b887-ab23-4cd4-9a9f-a6093d771a56	yeu_cau	20000000-0000-0000-0000-000000000003	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
af5c1b28-83c7-4429-b34d-1fdc7b74346c	yeu_cau	20000000-0000-0000-0000-000000000004	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
e4ba35f5-c0a8-4731-8602-f11a99544568	yeu_cau	20000000-0000-0000-0000-000000000005	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
ba57932f-11b0-46b0-bdfd-8c2d458efbe9	yeu_cau	20000000-0000-0000-0000-000000000006	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
88bf0d89-6cb8-4268-8c97-2d72c4abd9eb	yeu_cau	20000000-0000-0000-0000-000000000007	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
ca1e1cef-59fc-4f1b-b6ca-7d6fed7cd2ca	yeu_cau	20000000-0000-0000-0000-000000000008	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
0fa6e978-0f3c-425b-bee6-3af8d85aa5eb	yeu_cau	20000000-0000-0000-0000-000000000009	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
42662633-c0d6-4736-9235-4b825adc2189	yeu_cau	20000000-0000-0000-0000-000000000010	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
d32c610e-7b0f-4092-bff6-f5c4bdd77996	yeu_cau	20000000-0000-0000-0000-000000000001	UNASSIGNED	TEAM_EN_ROUTE	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
9bb62fca-a7d1-4b4a-97b5-8773afea385b	chien_dich	60000000-0000-0000-0000-000000000001	UNASSIGNED	COMPLETED	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
9fa66315-0f59-47da-95be-40d5a5673b10	chien_dich	60000000-0000-0000-0000-000000000002	UNASSIGNED	COMPLETED	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
b759b921-47ab-45b6-8e4f-61573ade3e8a	chien_dich	60000000-0000-0000-0000-000000000003	UNASSIGNED	COMPLETED	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
2acbd34b-f829-4b36-a530-6693344b2d41	chien_dich	60000000-0000-0000-0000-000000000004	UNASSIGNED	COMPLETED	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
8819ebee-d7b3-47c9-a075-74c778461d0d	chien_dich	60000000-0000-0000-0000-000000000005	UNASSIGNED	PARTIAL	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
1690bbb4-7e61-434d-9a54-a4674189e725	chien_dich	60000000-0000-0000-0000-000000000006	UNASSIGNED	PARTIAL	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
6ce98a8b-9b5d-4941-a50c-350a802ebe9a	chien_dich	60000000-0000-0000-0000-000000000007	UNASSIGNED	PARTIAL	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
7cde1315-4bdd-48a3-bcd3-8de3034c6ae4	chien_dich	60000000-0000-0000-0000-000000000008	UNASSIGNED	PARTIAL	\N	Auto log from trigger	2026-03-29 10:40:14.06589+07
\.


--
-- TOC entry 6673 (class 0 OID 30555)
-- Dependencies: 239
-- Data for Name: dong_gop; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dong_gop (id, chien_dich_id, user_id, is_anonymous, message, status, created_at, donor_display_name) FROM stdin;
80000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000004	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 1	CONFIRMED	2026-02-27 09:00:00+07	\N
80000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 1	CONFIRMED	2026-02-28 10:00:00+07	\N
80000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000005	f	Cho mượn phương tiện cứu trợ cho chiến dịch 1	CONFIRMED	2026-03-01 11:00:00+07	\N
80000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000005	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 2	CONFIRMED	2026-02-28 09:00:00+07	\N
80000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 2	CONFIRMED	2026-03-01 10:00:00+07	\N
80000000-0000-0000-0000-000000000006	60000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000012	t	Cam kết hỗ trợ chuyến xe tải cho chiến dịch 2	SCHEDULED	2026-03-02 11:00:00+07	\N
80000000-0000-0000-0000-000000000007	60000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000012	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 3	CONFIRMED	2026-03-01 09:00:00+07	\N
80000000-0000-0000-0000-000000000008	60000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 3	CONFIRMED	2026-03-02 10:00:00+07	\N
80000000-0000-0000-0000-000000000009	60000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000005	f	Cho mượn phương tiện cứu trợ cho chiến dịch 3	CONFIRMED	2026-03-03 11:00:00+07	\N
80000000-0000-0000-0000-000000000010	60000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000013	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 4	CONFIRMED	2026-03-02 09:00:00+07	\N
80000000-0000-0000-0000-000000000011	60000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 4	CONFIRMED	2026-03-03 10:00:00+07	\N
80000000-0000-0000-0000-000000000012	60000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000012	t	Cam kết hỗ trợ chuyến xe tải cho chiến dịch 4	SCHEDULED	2026-03-04 11:00:00+07	\N
80000000-0000-0000-0000-000000000013	60000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000014	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 5	CONFIRMED	2026-03-03 09:00:00+07	\N
80000000-0000-0000-0000-000000000014	60000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 5	CONFIRMED	2026-03-04 10:00:00+07	\N
80000000-0000-0000-0000-000000000015	60000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000005	f	Cho mượn phương tiện cứu trợ cho chiến dịch 5	CONFIRMED	2026-03-05 11:00:00+07	\N
80000000-0000-0000-0000-000000000016	60000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000004	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 6	CONFIRMED	2026-03-04 09:00:00+07	\N
80000000-0000-0000-0000-000000000017	60000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 6	CONFIRMED	2026-03-05 10:00:00+07	\N
80000000-0000-0000-0000-000000000018	60000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000012	t	Cam kết hỗ trợ chuyến xe tải cho chiến dịch 6	SCHEDULED	2026-03-06 11:00:00+07	\N
80000000-0000-0000-0000-000000000019	60000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000005	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 7	CONFIRMED	2026-03-05 09:00:00+07	\N
80000000-0000-0000-0000-000000000020	60000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 7	CONFIRMED	2026-03-06 10:00:00+07	\N
80000000-0000-0000-0000-000000000021	60000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000005	f	Cho mượn phương tiện cứu trợ cho chiến dịch 7	CONFIRMED	2026-03-07 11:00:00+07	\N
80000000-0000-0000-0000-000000000022	60000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000012	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 8	CONFIRMED	2026-03-06 09:00:00+07	\N
80000000-0000-0000-0000-000000000023	60000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 8	CONFIRMED	2026-03-07 10:00:00+07	\N
80000000-0000-0000-0000-000000000024	60000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000012	t	Cam kết hỗ trợ chuyến xe tải cho chiến dịch 8	SCHEDULED	2026-03-08 11:00:00+07	\N
80000000-0000-0000-0000-000000000025	60000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000013	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 9	CONFIRMED	2026-03-07 09:00:00+07	\N
80000000-0000-0000-0000-000000000026	60000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 9	CONFIRMED	2026-03-08 10:00:00+07	\N
80000000-0000-0000-0000-000000000027	60000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000005	f	Cho mượn phương tiện cứu trợ cho chiến dịch 9	CONFIRMED	2026-03-09 11:00:00+07	\N
80000000-0000-0000-0000-000000000028	60000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000014	f	Ủng hộ quỹ khẩn cấp cho chiến dịch 10	CONFIRMED	2026-03-08 09:00:00+07	\N
80000000-0000-0000-0000-000000000029	60000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000004	f	Gửi gạo về điểm tập kết chiến dịch 10	CONFIRMED	2026-03-09 10:00:00+07	\N
80000000-0000-0000-0000-000000000030	60000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000012	t	Cam kết hỗ trợ chuyến xe tải cho chiến dịch 10	SCHEDULED	2026-03-10 11:00:00+07	\N
a5565d6b-f1b9-4517-abc9-f1c2d94d9e2e	60000000-0000-0000-0000-000000000010	\N	t	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-27 19:40:57.628411+07	\N
bf236916-1cd7-490a-8df7-8266ebd0fca3	60000000-0000-0000-0000-000000000010	\N	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-27 19:41:26.830015+07	\N
663c09af-0517-41b8-bc42-dfeb0f1c7b23	60000000-0000-0000-0000-000000000010	\N	t	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-27 19:45:32.347007+07	\N
a4cd8842-32fe-41ad-886d-a7f7008b46c9	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	t	Ung ho dot 1	PLEDGED	2026-03-27 19:46:51.17945+07	\N
4807355f-c2fa-4fed-9ce6-dc98dcb43aaf	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	t	Ung ho dot 1	PLEDGED	2026-03-27 19:46:51.942398+07	\N
c3687962-567f-4453-af2d-3f271091875f	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	t	Ung ho dot 1	PLEDGED	2026-03-27 19:46:52.116398+07	\N
8a8cf076-89cf-4aa1-bf5e-380f2c5e0dd3	60000000-0000-0000-0000-000000000010	\N	t	USER:test | Ung ho Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-27 19:47:01.75343+07	\N
2e1a95b1-8815-4e4b-95c0-cdd18cac9e6c	60000000-0000-0000-0000-000000000010	\N	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-27 20:07:07.61183+07	\N
c8361736-757f-40ff-b164-04208d314a57	60000000-0000-0000-0000-000000000007	\N	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-28 18:03:47.165368+07	\N
dc7f79e6-54b9-4c5a-89a6-987c22179192	60000000-0000-0000-0000-000000000007	\N	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-28 18:04:13.696385+07	\N
052f70b4-8dfb-4ef0-8d7d-46409185f45b	60000000-0000-0000-0000-000000000007	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-28 18:25:36.222202+07	test
066c329c-1890-442b-9528-ef2728726489	60000000-0000-0000-0000-000000000007	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	CONFIRMED	2026-03-28 18:25:52.975215+07	test
f3dafa63-2ff3-424c-95c1-09fd5c1dc941	60000000-0000-0000-0000-000000000007	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-28 18:33:48.35472+07	test
30a42097-7318-4e2f-b4a7-4f0bc13f4467	60000000-0000-0000-0000-000000000007	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	CONFIRMED	2026-03-28 18:34:21.27321+07	test
b8b95e7c-f7df-4cfb-993a-998ea757a4ff	60000000-0000-0000-0000-000000000007	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-28 18:42:21.496581+07	test
161a6b80-7114-4b6c-8d0f-0bb70c2e341a	60000000-0000-0000-0000-000000000007	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-28 18:44:03.560176+07	test
ca8cb8fc-f30b-4e86-8984-fb7c13c0e0fe	60000000-0000-0000-0000-000000000007	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-03-28 18:44:11.11252+07	test
0e1f3e87-c280-4844-ba68-bc2c327d1002	60000000-0000-0000-0000-000000000007	301ca1a2-b667-44d6-862c-ebe926f86cf9	t	USER:test | Ho tro tien mat khan cap Ung ho dot 1	CONFIRMED	2026-03-28 18:44:31.975223+07	\N
bf8eba1a-b093-47d6-9574-a28bfa6b9aed	60000000-0000-0000-0000-000000000007	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	CONFIRMED	2026-03-28 18:48:52.059777+07	test
797006cb-f499-468d-a522-abfb6d02a143	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:51:53.241394+07	\N
457df921-8f43-41cf-b534-4f67863d941b	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:51:54.399445+07	\N
d8f6a280-a821-4faf-9bd4-181a8c9ed74d	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:51:56.870977+07	\N
f82d6027-7d30-4a41-9de1-98c6a82d491f	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:51:57.013922+07	\N
9df1354f-13bd-4fc0-ab69-336e2dd75fe0	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:51:57.165763+07	\N
248b26ef-9828-4288-a324-170adb502562	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:52:00.033528+07	\N
51be7953-1215-4bfa-bf8f-37c78dcb3e6a	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:52:00.181662+07	\N
6ee3b897-2fff-49d1-8c98-4a90e19e3c3b	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:52:00.341475+07	\N
932940cc-13da-4ee8-afd3-83f4cbb8b66e	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:52:00.492579+07	\N
5976a7bc-d2ac-4887-b580-424b750cbc71	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:52:00.662954+07	\N
ba39d666-aad0-4769-b754-b3ebf44d452a	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:52:01.7024+07	\N
b7ae9ac1-9b4d-4342-a5cc-90ba8e8d71df	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:52:01.853251+07	\N
61487db1-4154-4547-a7f9-ac1254439ed2	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:52:02.029931+07	\N
69816e73-b976-420f-a7ec-9deb20863ad0	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:52:02.181942+07	\N
8b34103a-37c7-4d3f-a4b1-0a8d72c98dac	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 16:54:33.641431+07	\N
140cc587-997a-45bf-ba97-ac660de7b12b	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:00:46.42396+07	\N
b0598feb-9ba2-4e3d-a0d5-89b669b919f6	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:00:54.657254+07	\N
89018278-5d01-4ad5-a7e8-832f8e48f971	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:07:52.61103+07	\N
f6fa9f81-0835-4521-a6a4-c8d5aa749eb5	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:08:01.223056+07	\N
d1972af5-f10d-421d-9236-bdbc6b9dc37e	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:13:05.119947+07	\N
ce7c3c3b-4aae-4fa9-a005-8440137bdf16	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:13:15.121023+07	\N
2b94c646-68a6-4678-b316-8b3daa4f797c	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:21:23.424471+07	\N
02d189c6-ed38-406b-8036-1b3819511b33	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:39:43.040038+07	\N
50a6e432-2779-4df3-ab09-3b5ee2f5871b	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:46:57.207262+07	\N
25aa8b5d-41d1-407b-8a30-66d40fc9ab25	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Quy ung cuu khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-04-09 08:34:20.065843+07	test
51432d59-a532-4a06-b43f-d7109832c25a	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-30 17:55:47.501843+07	\N
84aa39c7-aa12-4e5f-b592-a794a3e90da1	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-04-09 08:35:38.556091+07	\N
3e328972-a9d3-461d-a1d0-cb28f373e22a	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Quy ung cuu khan cap Ung ho dot 1	CONFIRMED	2026-04-09 08:36:14.383509+07	test
68f32f17-375d-4d93-b82d-5fc48ddb8e25	60000000-0000-0000-0000-000000000009	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	CONFIRMED	2026-03-31 16:38:45.820752+07	test
c3fa6687-4798-49b7-915b-6d376e2e0e01	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Quy ung cuu khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-04-09 16:04:43.797025+07	test
6334c2cc-53f1-4ce9-ba75-e93bf3a5056a	60000000-0000-0000-0000-000000000009	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	CONFIRMED	2026-03-31 17:59:46.884452+07	test
4b24a0dc-8a52-4d8f-9cd1-eac4bc171d04	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Quy ung cuu khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-04-09 16:05:10.6965+07	test
4508419a-525c-4bed-8dca-7e72b4f2dbd2	60000000-0000-0000-0000-000000000009	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Ho tro tien mat khan cap Ung ho dot 1	CONFIRMED	2026-03-31 18:03:43.197679+07	test
89c2b6ce-86ce-4d01-9054-d30a4c7f5b52	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	RECEIVED_PENDING_CONFIRM	2026-04-09 16:09:45.305142+07	\N
fc113993-c8ba-4de3-9930-8ed094697961	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	RECEIVED_PENDING_CONFIRM	2026-04-09 08:35:10.500533+07	\N
099fb330-8c62-437c-b8ed-15e5c40ea554	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Quy ung cuu khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-04-13 20:05:21.627919+07	test
312a1792-6e8c-489b-9561-aff5db64344d	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	USER:test | Quy ung cuu khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-04-13 20:05:37.208488+07	test
86a15532-edb1-4f92-bc3e-e39273830313	60000000-0000-0000-0000-000000000009	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	CONFIRMED	2026-03-31 18:06:47.62843+07	\N
c2fc33e8-7002-45bc-9fc9-9da3034a5063	60000000-0000-0000-0000-000000000006	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	REJECTED	2026-03-31 18:22:23.291182+07	\N
f1b4429c-f45b-4c6a-9c02-7439cd11aefe	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	RECEIVED_PENDING_CONFIRM	2026-04-13 20:08:31.984257+07	\N
81ec3eb9-e11e-4e1e-a252-3d0ea53ab95d	60000000-0000-0000-0000-000000000006	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	CONFIRMED	2026-03-31 18:28:03.21091+07	\N
49e6f641-94bb-4a5a-8f31-da6f85e3dd7a	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	RECEIVED_PENDING_CONFIRM	2026-04-14 09:35:44.482208+07	\N
0d41e5f3-6eb0-4907-b6e6-549162859c58	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	SCHEDULED	2026-04-11 15:10:51.790615+07	\N
d7aba048-f916-4f28-8f97-bf3779882d0b	60000000-0000-0000-0000-000000000008	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	CONFIRMED	2026-03-31 18:29:53.052059+07	\N
0cdf59c7-00a2-47b4-b63c-e97f3a0b31e4	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	CONFIRMED	2026-04-14 09:39:20.734339+07	\N
b547eaf6-11dd-4a2b-9af6-a2d790d5f880	60000000-0000-0000-0000-000000000004	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-04-23 14:59:16.240885+07	\N
5e53065a-2398-409f-9411-d4cb50e89e9e	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	REJECTED	2026-03-30 18:03:45.689969+07	\N
ef546cc6-9c66-4299-9ce8-61687845d8da	60000000-0000-0000-0000-000000000008	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	SCHEDULED	2026-03-30 17:57:03.856166+07	\N
edfa4f56-84b2-499b-9460-51f823867560	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	SCHEDULED	2026-03-30 17:55:14.602689+07	\N
f03f8934-3892-4cf4-9061-71d1980bce95	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	SCHEDULED	2026-03-30 18:02:39.658096+07	\N
f8552ea3-e266-42f7-8bdd-510d2f44f894	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	PLEDGED	2026-03-31 22:21:53.048599+07	\N
1b317c5b-cbb9-48c5-a899-c4913dc19858	60000000-0000-0000-0000-000000000008	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	f	Ung ho dot 1	PLEDGED	2026-04-29 21:58:06.433265+07	\N
58f7a8e3-d3ae-45c8-b131-a6c8b0523f44	60000000-0000-0000-0000-000000000008	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	SCHEDULED	2026-03-30 17:58:27.65141+07	\N
4ea7b88d-0080-4948-9963-aece8268d817	60000000-0000-0000-0000-000000000005	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	RECEIVED_PENDING_CONFIRM	2026-04-01 15:09:42.864146+07	\N
b3863f4b-f66b-4321-8d9e-0044188f5290	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	SCHEDULED	2026-03-30 17:56:20.638317+07	\N
584b1e0c-54ff-4e9f-bb11-7d972cab8c0a	60000000-0000-0000-0000-000000000010	96b02b85-3731-480c-90f4-1752791c17ab	f	Ung ho dot 1	SCHEDULED	2026-04-28 11:02:25.434267+07	\N
ba5f94fe-af29-4264-a161-e5f7429bf9aa	60000000-0000-0000-0000-000000000009	fd1b21d4-1bbe-4867-a88f-df4269478bda	f	USER:Nhi | Ho tro tien mat khan cap Ung ho dot 1	PAID_PENDING_CONFIRM	2026-05-03 15:51:13.900462+07	Nhi
813d0f10-223e-46a8-a3f4-dfdbf1452571	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	CONFIRMED	2026-05-03 20:50:47.054773+07	\N
4fbac223-b0e5-4c72-b6da-ee5f1dd65b11	60000000-0000-0000-0000-000000000009	fd1b21d4-1bbe-4867-a88f-df4269478bda	f	Ung ho dot 1	NEED_MORE_INFO	2026-05-03 15:58:20.315603+07	\N
f5f33334-84a7-4a0d-9d89-6ffe46f14fb9	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	CONFIRMED	2026-05-03 18:03:51.778562+07	\N
2e865f31-aa9a-4b41-b9c2-dd8eb80d5b5e	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	CONFIRMED	2026-05-03 20:41:39.861072+07	\N
8c5be786-c150-48d2-92ec-031c7cafbb57	60000000-0000-0000-0000-000000000010	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	f	Ung ho dot 1	CONFIRMED	2026-05-03 20:55:05.062816+07	\N
3453d26b-5747-4473-956a-4fd94a29e814	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	SCHEDULED	2026-05-03 20:56:54.342183+07	\N
3f55a620-85c7-442d-8d6d-ddc0dca7c1e4	60000000-0000-0000-0000-000000000009	fd1b21d4-1bbe-4867-a88f-df4269478bda	f	Ung ho dot 1	SCHEDULED	2026-05-03 22:10:19.091423+07	\N
4c69407b-aff9-4e3a-b891-43d5c85bbf5e	60000000-0000-0000-0000-000000000009	fd1b21d4-1bbe-4867-a88f-df4269478bda	f	Ung ho dot 1 | Liên hệ: 0374685406 | Tệp đính kèm: 134134528361596517.jpg	CONFIRMED	2026-05-03 16:09:49.80806+07	\N
9264e41d-6b34-4058-9d28-a680f2fb3e15	60000000-0000-0000-0000-000000000009	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	SCHEDULED	2026-04-19 14:53:26.573277+07	\N
0c540987-0407-445d-95e9-7c37debd0709	60000000-0000-0000-0000-000000000010	fd1b21d4-1bbe-4867-a88f-df4269478bda	f	Ung ho dot 1	CONFIRMED	2026-05-04 17:46:49.709717+07	\N
d498a64a-6863-43d8-8f02-fe895c30e9ab	60000000-0000-0000-0000-000000000010	\N	f	\N	CONFIRMED	2026-05-04 21:15:21.541497+07	acd · 0981747141
f3a06ebf-c3fa-4b92-88ff-df7011682373	60000000-0000-0000-0000-000000000007	\N	f	\N	CONFIRMED	2026-05-04 21:26:45.475722+07	error · 0981747147
727783a7-6ef5-427f-ba5f-08934f78aa56	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	\N	f	\N	CONFIRMED	2026-05-04 22:15:56.200983+07	ebac · 0987666777
f6d0090b-01eb-414a-b1dd-1346f4679f93	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	\N	f	\N	CONFIRMED	2026-05-04 22:21:08.88008+07	123 · 0981747401
59bec807-10de-4c68-be78-24314c7e1cea	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	\N	f	\N	CONFIRMED	2026-05-04 22:23:31.899328+07	abc · 0987111444
a43dd0f1-61a5-4e6b-a8b3-f88cc3488f8f	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	\N	f	\N	CONFIRMED	2026-05-04 22:28:03.876311+07	abc · 0981747140
739cac29-85ef-417b-b945-d23ff827c0e6	60000000-0000-0000-0000-000000000007	\N	f	\N	CONFIRMED	2026-05-04 22:29:13.973117+07	bac · 0981747105
997d9359-4501-4b3a-a279-f0d091bacff2	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	\N	f	\N	CONFIRMED	2026-05-04 22:30:14.72841+07	qưe · 0987111471
8c88f60c-c774-4c3a-8809-ffb22d46f62e	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	\N	f	\N	CONFIRMED	2026-05-04 22:32:48.302899+07	Tĩnh · 0981747555
b065ceb8-ca61-4f6a-9b05-9c51b1ce0257	60000000-0000-0000-0000-000000000009	\N	f	\N	CONFIRMED	2026-05-04 22:33:48.410357+07	qưe · 0981474102
3ca0b1a1-94a2-4f62-b171-1de23c57c8f2	dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	d10719a0-d639-4671-bda2-9d9a07b38157	f	Ung ho dot 1	PLEDGED	2026-05-06 17:56:00.147103+07	\N
7aa8aacc-e765-4c0d-8891-9bac81ea7451	dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	d10719a0-d639-4671-bda2-9d9a07b38157	f	USER:Trương Nhi | Ung ho Ung ho dot 1	PAID_PENDING_CONFIRM	2026-05-06 17:56:56.198057+07	Trương Nhi
16c7e8e0-eb42-4023-b90f-5baf8b6a2aea	94e902b4-6fd7-4085-b678-06577408b94a	\N	f	\N	CONFIRMED	2026-05-06 19:06:49.775253+07	Tĩnh · 0981747104
40e9c885-9b64-41c8-8303-4e2a17e05745	94e902b4-6fd7-4085-b678-06577408b94a	d10719a0-d639-4671-bda2-9d9a07b38157	f	Ung ho dot 1	CONFIRMED	2026-05-06 19:13:03.739208+07	\N
9aecdf98-8f73-4c93-b23b-3af2b42d9973	94e902b4-6fd7-4085-b678-06577408b94a	\N	f	\N	CONFIRMED	2026-05-06 19:31:36.304359+07	abc · 0981747104
68fe3041-c861-4a9f-be94-8742aff3f6c6	60000000-0000-0000-0000-000000000010	d10719a0-d639-4671-bda2-9d9a07b38157	f	Ung ho dot 1	CONFIRMED	2026-05-07 09:13:04.020583+07	\N
da815619-e234-4383-8c50-84872109961c	dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	d10719a0-d639-4671-bda2-9d9a07b38157	f	Ung ho dot 1	SCHEDULED	2026-05-07 18:07:12.252554+07	\N
0e2a9c47-93c1-4212-b07c-413c539e2f7d	60000000-0000-0000-0000-000000000010	301ca1a2-b667-44d6-862c-ebe926f86cf9	f	Ung ho dot 1	CONFIRMED	2026-05-03 20:56:23.821354+07	\N
\.


--
-- TOC entry 6674 (class 0 OID 30583)
-- Dependencies: 240
-- Data for Name: dong_gop_item; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.dong_gop_item (id, dong_gop_id, nhu_cau_id, kind, vat_pham_id, ten_tu_do, unit, mode, pledged_qty, pledged_amount, expected_return_at, note, admin_line_status, donor_ship_confirmed_at) FROM stdin;
fc753104-c3a1-4f3c-aef3-805d3016a362	3f55a620-85c7-442d-8d6d-ddc0dca7c1e4	70000000-0000-0000-0000-000000000034	ITEM	\N	Gạo tẻ	kg	DONATE	7.000	\N	\N	Gạo tẻ	PENDING	\N
7dfc526d-bfad-4ec7-be45-9add162e1820	3f55a620-85c7-442d-8d6d-ddc0dca7c1e4	70000000-0000-0000-0000-000000000035	ITEM	\N	Nước sạch đóng bình	bình	DONATE	7.000	\N	\N	Nước sạch đóng bình	APPROVED	\N
5b3fb6ab-bc27-454a-b12e-9e312d425fdf	0c540987-0407-445d-95e9-7c37debd0709	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	2.000	\N	\N	Nước sạch đóng bình	CONFIRMED	2026-05-04 17:47:30.377071+07
ece35120-ef00-4ad1-97d7-887707e0b34c	0c540987-0407-445d-95e9-7c37debd0709	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	1.000	\N	\N	Gạo tẻ	CONFIRMED	2026-05-04 17:47:31.854775+07
ef8385cf-ab01-4617-a2cf-437cd674015b	59bec807-10de-4c68-be78-24314c7e1cea	16350169-f565-4684-a9e9-ebe5577a8b97	CASH	\N	\N	\N	DONATE	\N	100000.00	\N	\N	CONFIRMED	2026-05-04 22:23:31.900262+07
4f4dabc9-9cc6-4228-ad23-540381ae0398	3ca0b1a1-94a2-4f62-b171-1de23c57c8f2	6b6895af-9f19-4ec1-b319-1e6edcc3c5c7	ITEM	\N	Cứu ng	người	DONATE	2.000	\N	\N	Cứu ng	PENDING	\N
1f393a25-964c-46ca-b3b0-37b140ba76ca	3ca0b1a1-94a2-4f62-b171-1de23c57c8f2	376fa536-7483-4d8f-8150-ef8709b90409	ITEM	\N	Điểm	Điểm	DONATE	10.000	\N	\N	Điểm	PENDING	\N
c11d9ef1-9759-4f95-a6e7-fa40df962f41	3ca0b1a1-94a2-4f62-b171-1de23c57c8f2	6b6895af-9f19-4ec1-b319-1e6edcc3c5c7	ITEM	\N	Có gửi thêm 1 ít gia vị	gói	DONATE	1.000	\N	\N	Có gửi thêm 1 ít gia vị	PENDING	\N
878923a8-361c-4743-b7ed-3105d5dd496d	7aa8aacc-e765-4c0d-8891-9bac81ea7451	150b3792-6b98-4744-8723-03246d597cef	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	PENDING	\N
9dcf4c0a-7aba-460f-8f41-3d68fa043311	68fe3041-c861-4a9f-be94-8742aff3f6c6	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	20.000	\N	\N	Gạo tẻ	CONFIRMED	2026-05-07 09:41:27.217945+07
aa33a3d2-66d9-4e0a-9f9c-b1e47c3a9c60	d498a64a-6863-43d8-8f02-fe895c30e9ab	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	10.000	\N	\N		CONFIRMED	2026-05-04 21:15:21.541877+07
a9408aac-10e6-4c64-8d54-13edb4b380c7	a43dd0f1-61a5-4e6b-a8b3-f88cc3488f8f	16350169-f565-4684-a9e9-ebe5577a8b97	CASH	\N	\N	\N	DONATE	\N	10000.00	\N	\N	CONFIRMED	2026-05-04 22:28:03.877337+07
7f149821-bf58-4f9b-bd68-5a41d46a238f	8c88f60c-c774-4c3a-8809-ffb22d46f62e	16350169-f565-4684-a9e9-ebe5577a8b97	CASH	\N	\N	\N	DONATE	\N	10000000.00	\N	\N	CONFIRMED	2026-05-04 22:32:48.303701+07
b7aba6d9-2254-4981-a040-893e0b9d81a1	16c7e8e0-eb42-4023-b90f-5baf8b6a2aea	f2d9d9af-5891-46e2-88a2-2aa018c2836c	CASH	\N	\N	\N	DONATE	\N	5000000.00	\N	\N	CONFIRMED	2026-05-06 19:06:49.776196+07
78f2cb19-bb48-49a5-8e40-3f485c14bd77	40e9c885-9b64-41c8-8303-4e2a17e05745	bc8678fc-55d1-44d1-9f29-08c3fca6bc27	ITEM	\N	Gạo	kg	DONATE	3.000	\N	\N	Gạo	CONFIRMED	2026-05-06 19:15:34.206863+07
95055a6e-76e6-4530-abf1-b342eed4a0f6	da815619-e234-4383-8c50-84872109961c	376fa536-7483-4d8f-8150-ef8709b90409	ITEM	\N	Điểm	Điểm	DONATE	10.000	\N	\N	Điểm	APPROVED	\N
a6428225-77a8-4daf-ab8d-cf770982411b	f3a06ebf-c3fa-4b92-88ff-df7011682373	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	10000.00	\N	\N	CONFIRMED	2026-05-04 21:26:45.476481+07
75bc7356-9ced-4392-9e5f-388c55ce6cff	727783a7-6ef5-427f-ba5f-08934f78aa56	16350169-f565-4684-a9e9-ebe5577a8b97	CASH	\N	\N	\N	DONATE	\N	10000.00	\N	\N	CONFIRMED	2026-05-04 22:15:56.201708+07
7adac60f-0540-480f-b970-7610cbf07581	739cac29-85ef-417b-b945-d23ff827c0e6	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	100000.00	\N	\N	CONFIRMED	2026-05-04 22:29:13.974152+07
9d003c84-7d1e-4bf0-802d-b7cb081b3139	9aecdf98-8f73-4c93-b23b-3af2b42d9973	f2d9d9af-5891-46e2-88a2-2aa018c2836c	CASH	\N	\N	\N	DONATE	\N	1000000.00	\N	\N	CONFIRMED	2026-05-06 19:31:36.305315+07
a2c7034c-bb1e-4f3e-b340-0ae6edcb858f	3e328972-a9d3-461d-a1d0-cb28f373e22a	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
81000000-0000-0000-0000-000000000001	80000000-0000-0000-0000-000000000001	70000000-0000-0000-0000-000000000001	CASH	\N	\N	\N	DONATE	\N	23000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
81000000-0000-0000-0000-000000000004	80000000-0000-0000-0000-000000000004	70000000-0000-0000-0000-000000000005	CASH	\N	\N	\N	DONATE	\N	26000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
81000000-0000-0000-0000-000000000007	80000000-0000-0000-0000-000000000007	70000000-0000-0000-0000-000000000009	CASH	\N	\N	\N	DONATE	\N	29000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
81000000-0000-0000-0000-000000000010	80000000-0000-0000-0000-000000000010	70000000-0000-0000-0000-000000000013	CASH	\N	\N	\N	DONATE	\N	32000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
81000000-0000-0000-0000-000000000013	80000000-0000-0000-0000-000000000013	70000000-0000-0000-0000-000000000017	CASH	\N	\N	\N	DONATE	\N	35000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
81000000-0000-0000-0000-000000000016	80000000-0000-0000-0000-000000000016	70000000-0000-0000-0000-000000000021	CASH	\N	\N	\N	DONATE	\N	38000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
81000000-0000-0000-0000-000000000019	80000000-0000-0000-0000-000000000019	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	41000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
81000000-0000-0000-0000-000000000022	80000000-0000-0000-0000-000000000022	70000000-0000-0000-0000-000000000029	CASH	\N	\N	\N	DONATE	\N	44000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
81000000-0000-0000-0000-000000000025	80000000-0000-0000-0000-000000000025	70000000-0000-0000-0000-000000000033	CASH	\N	\N	\N	DONATE	\N	47000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
81000000-0000-0000-0000-000000000028	80000000-0000-0000-0000-000000000028	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	50000000.00	\N	Chuyển khoản vào quỹ ứng cứu	REJECTED	\N
0cb583ee-c66a-4be4-a72a-c777cdca958a	a5565d6b-f1b9-4517-abc9-f1c2d94d9e2e	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	500000.00	\N	\N	REJECTED	\N
f6c71e64-5dc5-4858-853f-0f87bbf5333e	4b24a0dc-8a52-4d8f-9cd1-eac4bc171d04	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
d3d6176f-aa19-415d-8972-114d3d2cf46c	bf236916-1cd7-490a-8df7-8266ebd0fca3	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	500000.00	\N	\N	REJECTED	\N
fddc04bc-8026-4421-8b26-e27d538a6de4	663c09af-0517-41b8-bc42-dfeb0f1c7b23	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	500000.00	\N	\N	REJECTED	\N
a2a4bd42-dda6-43bf-b1df-f83e0ff8dbde	8a8cf076-89cf-4aa1-bf5e-380f2c5e0dd3	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	500000.00	\N	\N	REJECTED	\N
1b883807-08c0-430c-a93f-8e5135e3b2fa	2e1a95b1-8815-4e4b-95c0-cdd18cac9e6c	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	500000.00	\N	\N	REJECTED	\N
f847d4d0-8093-4c6a-945c-3a5464d50c2f	c8361736-757f-40ff-b164-04208d314a57	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	500000.00	\N	\N	REJECTED	\N
9cee5691-ca96-4f92-8db1-5be6bb02fbf8	dc7f79e6-54b9-4c5a-89a6-987c22179192	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
d3d5212e-8531-477f-a366-49691f572c09	052f70b4-8dfb-4ef0-8d7d-46409185f45b	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	500000.00	\N	\N	REJECTED	\N
9bd7a7f5-467b-4c8e-9419-2182e25e2027	066c329c-1890-442b-9528-ef2728726489	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
10528c70-44dd-4333-93c9-a0158d0568f4	f3dafa63-2ff3-424c-95c1-09fd5c1dc941	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	500000.00	\N	\N	REJECTED	\N
c403c718-1317-412f-a01e-fa2fdfccb2c9	30a42097-7318-4e2f-b4a7-4f0bc13f4467	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
40f3b4fa-15bc-4d77-9876-677a582fb63d	b8b95e7c-f7df-4cfb-993a-998ea757a4ff	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	200000.00	\N	\N	REJECTED	\N
0ed8ffdd-ef5e-4df1-b647-006e2df359b5	161a6b80-7114-4b6c-8d0f-0bb70c2e341a	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	200000.00	\N	\N	REJECTED	\N
130f9dca-80dc-4f3e-af91-76df5ac39e43	099fb330-8c62-437c-b8ed-15e5c40ea554	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
43f554fb-33dd-45a5-ba70-65ff827237aa	ca8cb8fc-f30b-4e86-8984-fb7c13c0e0fe	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	2000000.00	\N	\N	REJECTED	\N
c8d5873d-abe6-462d-907c-6d86d02e19ef	0e1f3e87-c280-4844-ba68-bc2c327d1002	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
5b4f54f7-b9cb-44f6-ab18-ebcec87a70ab	bf8eba1a-b093-47d6-9574-a28bfa6b9aed	70000000-0000-0000-0000-000000000025	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
078a16a1-8e79-4c83-a44f-decc93ff116f	25aa8b5d-41d1-407b-8a30-66d40fc9ab25	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	2000000.00	\N	\N	REJECTED	\N
a73a716a-df0d-4814-82b7-719082dbd6ee	68f32f17-375d-4d93-b82d-5fc48ddb8e25	70000000-0000-0000-0000-000000000033	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
08b8f91c-89ec-42b0-8111-17c6c491b7db	6334c2cc-53f1-4ce9-ba75-e93bf3a5056a	70000000-0000-0000-0000-000000000033	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
19cd39f3-1811-40e7-bccb-8276adcbef8a	4508419a-525c-4bed-8dca-7e72b4f2dbd2	70000000-0000-0000-0000-000000000033	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
17e4a757-9584-4d78-bf63-a0bf710c1648	edfa4f56-84b2-499b-9460-51f823867560	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	0.000	\N	\N	Gạo tẻ	REJECTED	\N
c1d7d3af-df6d-45b7-89dc-46d80d6dca20	c3fa6687-4798-49b7-915b-6d376e2e0e01	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	2000000.00	\N	\N	REJECTED	\N
e0675136-55b2-4eb6-b78f-cc21812caf40	312a1792-6e8c-489b-9561-aff5db64344d	70000000-0000-0000-0000-000000000037	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
939984ab-075d-462b-88c5-cc5c4ae2281e	ba5f94fe-af29-4264-a161-e5f7429bf9aa	70000000-0000-0000-0000-000000000033	CASH	\N	\N	\N	DONATE	\N	2000.00	\N	\N	REJECTED	\N
3f6eed3c-bef5-4964-bcf4-f211af96e809	4fbac223-b0e5-4c72-b6da-ee5f1dd65b11	70000000-0000-0000-0000-000000000035	ITEM	\N	Nước sạch đóng bình	bình	DONATE	0.000	\N	\N	Nước sạch đóng bình	REJECTED	\N
81000000-0000-0000-0000-000000000002	80000000-0000-0000-0000-000000000002	70000000-0000-0000-0000-000000000002	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	550.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
81000000-0000-0000-0000-000000000003	80000000-0000-0000-0000-000000000003	70000000-0000-0000-0000-000000000004	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	LOAN	1.000	\N	2026-03-21 11:00:00+07	Cho mượn thuyền phục vụ trung chuyển	CONFIRMED	\N
81000000-0000-0000-0000-000000000005	80000000-0000-0000-0000-000000000005	70000000-0000-0000-0000-000000000006	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	600.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
81000000-0000-0000-0000-000000000008	80000000-0000-0000-0000-000000000008	70000000-0000-0000-0000-000000000010	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	650.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
81000000-0000-0000-0000-000000000009	80000000-0000-0000-0000-000000000009	70000000-0000-0000-0000-000000000012	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	LOAN	1.000	\N	2026-03-23 11:00:00+07	Cho mượn thuyền phục vụ trung chuyển	CONFIRMED	\N
81000000-0000-0000-0000-000000000011	80000000-0000-0000-0000-000000000011	70000000-0000-0000-0000-000000000014	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	700.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
81000000-0000-0000-0000-000000000014	80000000-0000-0000-0000-000000000014	70000000-0000-0000-0000-000000000018	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	750.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
81000000-0000-0000-0000-000000000015	80000000-0000-0000-0000-000000000015	70000000-0000-0000-0000-000000000020	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	LOAN	1.000	\N	2026-03-25 11:00:00+07	Cho mượn thuyền phục vụ trung chuyển	CONFIRMED	\N
81000000-0000-0000-0000-000000000017	80000000-0000-0000-0000-000000000017	70000000-0000-0000-0000-000000000022	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	800.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
81000000-0000-0000-0000-000000000020	80000000-0000-0000-0000-000000000020	70000000-0000-0000-0000-000000000026	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	850.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
81000000-0000-0000-0000-000000000021	80000000-0000-0000-0000-000000000021	70000000-0000-0000-0000-000000000028	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	LOAN	1.000	\N	2026-03-27 11:00:00+07	Cho mượn thuyền phục vụ trung chuyển	CONFIRMED	\N
81000000-0000-0000-0000-000000000023	80000000-0000-0000-0000-000000000023	70000000-0000-0000-0000-000000000030	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	900.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
81000000-0000-0000-0000-000000000026	80000000-0000-0000-0000-000000000026	70000000-0000-0000-0000-000000000034	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	950.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
81000000-0000-0000-0000-000000000027	80000000-0000-0000-0000-000000000027	70000000-0000-0000-0000-000000000036	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	LOAN	1.000	\N	2026-03-29 11:00:00+07	Cho mượn thuyền phục vụ trung chuyển	CONFIRMED	\N
81000000-0000-0000-0000-000000000029	80000000-0000-0000-0000-000000000029	70000000-0000-0000-0000-000000000038	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	DONATE	1000.000	\N	\N	Gạo đóng bao 25kg	CONFIRMED	\N
585df61b-494b-4027-80bf-dda401d4f38c	86a15532-edb1-4f92-bc3e-e39273830313	70000000-0000-0000-0000-000000000034	ITEM	\N	Gạo tẻ	kg	DONATE	10.000	\N	\N	Gạo tẻ	CONFIRMED	\N
bcc68b05-85fa-4e15-ba45-a3bb3e0dedc5	86a15532-edb1-4f92-bc3e-e39273830313	70000000-0000-0000-0000-000000000035	ITEM	\N	Nước sạch đóng bình	bình	DONATE	10.000	\N	\N	Nước sạch đóng bình	CONFIRMED	\N
f80bb792-501c-485d-93be-3cae443edece	81ec3eb9-e11e-4e1e-a252-3d0ea53ab95d	70000000-0000-0000-0000-000000000023	ITEM	\N	Nước sạch đóng bình	bình	DONATE	5.000	\N	\N	Nước sạch đóng bình	CONFIRMED	\N
41626eec-9ca3-49f1-869a-278747a2bd68	d7aba048-f916-4f28-8f97-bf3779882d0b	70000000-0000-0000-0000-000000000030	ITEM	\N	Gạo tẻ	kg	DONATE	3.000	\N	\N	Gạo tẻ	CONFIRMED	\N
10be7650-47f0-4875-a5bb-19e7a92be7b2	0cdf59c7-00a2-47b4-b63c-e97f3a0b31e4	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	7.000	\N	\N	Gạo tẻ	CONFIRMED	\N
3e3fa15e-6989-432d-8dfc-5c9370f0d239	f5f33334-84a7-4a0d-9d89-6ffe46f14fb9	39a728b4-33e4-46bc-802c-d44444a04c2e	ITEM	\N	Lương thực	kg	DONATE	10.000	\N	\N	Lương thực	CONFIRMED	\N
5d74e2c2-4c86-4844-86f9-6f1a90137392	f5f33334-84a7-4a0d-9d89-6ffe46f14fb9	bbd78925-fca2-43c2-b2e4-4a6ec1a14d39	ITEM	\N	Điểm	Điểm	DONATE	10.000	\N	\N	Điểm	CONFIRMED	\N
56ce0244-6893-4d17-8e63-b098477d83be	2e865f31-aa9a-4b41-b9c2-dd8eb80d5b5e	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	4.000	\N	\N	Nước sạch đóng bình	CONFIRMED	\N
54fd3d0e-b9e2-44fc-b783-87a82f7791a2	813d0f10-223e-46a8-a3f4-dfdbf1452571	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	4.000	\N	\N	Gạo tẻ	CONFIRMED	\N
e34a6109-d605-4b43-b692-3cb0940e1f89	8c5be786-c150-48d2-92ec-031c7cafbb57	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	6.000	\N	\N	Nước sạch đóng bình	CONFIRMED	\N
9216cf30-6b09-4d5d-bf19-7d6d52060ce2	5e53065a-2398-409f-9411-d4cb50e89e9e	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	1.000	\N	\N	Nước sạch đóng bình	REJECTED	\N
34872e3e-a23d-408d-a1f0-123e0eca6b8d	c2fc33e8-7002-45bc-9fc9-9da3034a5063	70000000-0000-0000-0000-000000000023	ITEM	\N	Nước sạch đóng bình	bình	DONATE	5.000	\N	\N	Nước sạch đóng bình	REJECTED	\N
579c6864-769e-466f-ad5b-989ce22526d2	5e53065a-2398-409f-9411-d4cb50e89e9e	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	0.000	\N	\N	Gạo tẻ	REJECTED	\N
81000000-0000-0000-0000-000000000006	80000000-0000-0000-0000-000000000006	70000000-0000-0000-0000-000000000008	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	DONATE	1.000	\N	\N	Điều xe tải nhẹ trung chuyển hàng	APPROVED	\N
81000000-0000-0000-0000-000000000012	80000000-0000-0000-0000-000000000012	70000000-0000-0000-0000-000000000016	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	DONATE	1.000	\N	\N	Điều xe tải nhẹ trung chuyển hàng	APPROVED	\N
81000000-0000-0000-0000-000000000018	80000000-0000-0000-0000-000000000018	70000000-0000-0000-0000-000000000024	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	DONATE	1.000	\N	\N	Điều xe tải nhẹ trung chuyển hàng	APPROVED	\N
81000000-0000-0000-0000-000000000024	80000000-0000-0000-0000-000000000024	70000000-0000-0000-0000-000000000032	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	DONATE	1.000	\N	\N	Điều xe tải nhẹ trung chuyển hàng	APPROVED	\N
81000000-0000-0000-0000-000000000030	80000000-0000-0000-0000-000000000030	70000000-0000-0000-0000-000000000040	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	DONATE	1.000	\N	\N	Điều xe tải nhẹ trung chuyển hàng	APPROVED	\N
bfccdd5a-2e6e-415a-bfd5-7220c6cca51e	edfa4f56-84b2-499b-9460-51f823867560	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	2.000	\N	\N	Nước sạch đóng bình	APPROVED	\N
f1f57bbe-fde3-41dc-88e3-f778d56abafa	4ea7b88d-0080-4948-9963-aece8268d817	70000000-0000-0000-0000-000000000019	ITEM	\N	Nước sạch đóng bình	bình	DONATE	4.000	\N	\N	Nước sạch đóng bình	APPROVED	\N
9efb0515-540b-4449-bcff-a47d695819a8	0d41e5f3-6eb0-4907-b6e6-549162859c58	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	10.000	\N	\N	Gạo tẻ	APPROVED	\N
a30f536b-1996-4ca0-9f9b-0596c4dc4edc	f1b4429c-f45b-4c6a-9c02-7439cd11aefe	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	4.000	\N	\N	Gạo tẻ	APPROVED	\N
a6a48a09-6686-4338-a107-345b5c94937e	49e6f641-94bb-4a5a-8f31-da6f85e3dd7a	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	6.000	\N	\N	Gạo tẻ	APPROVED	\N
c0c02101-0c8f-471c-a67e-a20f6dae95c8	584b1e0c-54ff-4e9f-bb11-7d972cab8c0a	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	1.000	\N	\N	Gạo tẻ	APPROVED	\N
b46f579e-a028-46ff-ae42-95f3b2831090	a4cd8842-32fe-41ad-886d-a7f7008b46c9	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	1.000	\N	\N	Gạo tẻ	PENDING	\N
95b02dd9-9e4c-4944-a734-ec6634fa708a	a4cd8842-32fe-41ad-886d-a7f7008b46c9	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	1.000	\N	\N	Nước sạch đóng bình	PENDING	\N
c2c4575a-0993-46b9-9964-a083cebf6fcf	4807355f-c2fa-4fed-9ce6-dc98dcb43aaf	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	1.000	\N	\N	Gạo tẻ	PENDING	\N
8b682074-9b52-4a38-b1d0-d93a5020e848	4807355f-c2fa-4fed-9ce6-dc98dcb43aaf	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	1.000	\N	\N	Nước sạch đóng bình	PENDING	\N
317c0aae-8fd8-4535-9514-8c09770560c6	c3687962-567f-4453-af2d-3f271091875f	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	1.000	\N	\N	Gạo tẻ	PENDING	\N
c0f84f1f-8b63-4dc2-b479-11c9ad1c42e2	c3687962-567f-4453-af2d-3f271091875f	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	1.000	\N	\N	Nước sạch đóng bình	PENDING	\N
d4f7b8cd-9a35-4e02-a4d4-a6dafd345ce0	797006cb-f499-468d-a522-abfb6d02a143	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
5fde80d1-b9e3-4add-a89f-493912212d06	797006cb-f499-468d-a522-abfb6d02a143	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
70251f6d-5f25-423f-959d-c9e2be00abae	457df921-8f43-41cf-b534-4f67863d941b	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
1f3150e6-a92f-478e-b042-348396758fe7	457df921-8f43-41cf-b534-4f67863d941b	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
8ccc65d1-4776-4dfd-870f-b2f6b2f7cfaf	d8f6a280-a821-4faf-9bd4-181a8c9ed74d	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
35755e30-f96e-42b0-a1e7-3ce37eb1f956	d8f6a280-a821-4faf-9bd4-181a8c9ed74d	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
3b16448c-14bd-41ce-9bfa-5f9dfb0b71f1	f82d6027-7d30-4a41-9de1-98c6a82d491f	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
13a19ba6-3a3b-4d97-b593-413f5c83ae74	f82d6027-7d30-4a41-9de1-98c6a82d491f	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
368a4758-d57a-4d8c-8000-81b044e4b369	9df1354f-13bd-4fc0-ab69-336e2dd75fe0	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
52795415-0e5f-440f-8545-580779f09bab	9df1354f-13bd-4fc0-ab69-336e2dd75fe0	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
2ae3f8e2-b2fa-4b11-a885-80101cacf944	248b26ef-9828-4288-a324-170adb502562	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
5ea69f41-74cb-4616-8441-b6706b09d179	248b26ef-9828-4288-a324-170adb502562	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
5951d2de-a1f5-42dc-ac7d-82df7e884c27	51be7953-1215-4bfa-bf8f-37c78dcb3e6a	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
96e962fa-aa76-4a0b-83f2-9882f9c7f532	51be7953-1215-4bfa-bf8f-37c78dcb3e6a	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
75ed31a9-a1ca-45a2-b1a4-889ad4362a1c	6ee3b897-2fff-49d1-8c98-4a90e19e3c3b	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
e341dee7-acc4-462a-b0fd-5d5cb1dd2697	6ee3b897-2fff-49d1-8c98-4a90e19e3c3b	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
bcf2936e-bab8-4b55-9b29-07095f9dccd4	932940cc-13da-4ee8-afd3-83f4cbb8b66e	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
72c7f6ba-899f-444f-a770-1382d842c1be	932940cc-13da-4ee8-afd3-83f4cbb8b66e	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
5d520dfa-621e-42d7-b245-7bf90aa337e3	5976a7bc-d2ac-4887-b580-424b750cbc71	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
b572e834-d89f-49f3-b547-f8e5dd9013e1	5976a7bc-d2ac-4887-b580-424b750cbc71	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
98e098b1-d18e-4e1a-b30c-bf64d030137e	ba39d666-aad0-4769-b754-b3ebf44d452a	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
a30f52ea-f070-4486-a8f4-1d0300cedac3	ba39d666-aad0-4769-b754-b3ebf44d452a	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
c1624355-e233-4509-bd8c-e878feaea16c	b7ae9ac1-9b4d-4342-a5cc-90ba8e8d71df	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
822b185a-432a-4afe-8f3f-8ff01c23dd41	b7ae9ac1-9b4d-4342-a5cc-90ba8e8d71df	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
7597daa5-8de8-4d61-85f6-f51f041ab8c3	61487db1-4154-4547-a7f9-ac1254439ed2	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
83a0c475-5a74-476a-b5b8-84643a917fe2	61487db1-4154-4547-a7f9-ac1254439ed2	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
af582a33-6945-4d95-814b-812efb5432e4	69816e73-b976-420f-a7ec-9deb20863ad0	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
25f05fe7-7509-44c3-aee8-b7a7be5dcbb7	69816e73-b976-420f-a7ec-9deb20863ad0	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 09817471034	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 09817471034	PENDING	\N
d0952c06-3021-4fec-8e72-a083b1312006	8b34103a-37c7-4d3f-a4b1-0a8d72c98dac	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
d62f3a01-e9cd-4bb1-968f-826a8a244fc4	140cc587-997a-45bf-ba97-ac660de7b12b	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
091fb761-4602-425c-9ca5-186d99671a6d	140cc587-997a-45bf-ba97-ac660de7b12b	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 0981747104	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 0981747104	PENDING	\N
befd27a3-dc9c-4c5c-8923-716f529778dd	b0598feb-9ba2-4e3d-a0d5-89b669b919f6	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	5.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
3998d999-8171-4d25-aa7f-66c44f4d1e7b	b0598feb-9ba2-4e3d-a0d5-89b669b919f6	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: 0981747104	liên hệ	DONATE	1.000	\N	\N	Liên hệ: 0981747104	PENDING	\N
39e8c144-70e7-424d-93e3-5220df7852ad	89018278-5d01-4ad5-a7e8-832f8e48f971	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	3.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
63e8bd15-3af1-4ac9-82a3-aba32552e7f8	f6fa9f81-0835-4521-a6a4-c8d5aa749eb5	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	3.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
678c336b-3a9b-4eca-9d79-533abe34fcd8	d1972af5-f10d-421d-9236-bdbc6b9dc37e	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
b1451cbb-c3f0-4749-a8d7-1dd074d58021	ce7c3c3b-4aae-4fa9-a005-8440137bdf16	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
85a740b5-2f6b-4cb9-a221-d6ba31368a6b	2b94c646-68a6-4678-b316-8b3daa4f797c	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	5.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
98f73117-9baf-4dd6-9d6f-25c1f690b5ba	02d189c6-ed38-406b-8036-1b3819511b33	70000000-0000-0000-0000-000000000020	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	PENDING	\N
14f1062a-4e0c-4842-8fd1-dfd91b976c69	02d189c6-ed38-406b-8036-1b3819511b33	70000000-0000-0000-0000-000000000020	ASSET	\N	Liên hệ: cbcbv	liên hệ	DONATE	1.000	\N	\N	Liên hệ: cbcbv	PENDING	\N
cc51ccd5-a5bf-4755-993f-74ae0d973072	02d189c6-ed38-406b-8036-1b3819511b33	70000000-0000-0000-0000-000000000020	ASSET	\N	Tệp: 2.jpg	tệp	DONATE	1.000	\N	\N	Tệp: 2.jpg	PENDING	\N
756300c7-5c56-46f9-8e7c-e42e17870121	50a6e432-2779-4df3-ab09-3b5ee2f5871b	70000000-0000-0000-0000-000000000019	ITEM	\N	Nước sạch đóng bình	bình	DONATE	4.000	\N	\N	Nước sạch đóng bình	PENDING	\N
fc7efbf5-5dfb-46f6-9c39-5014a93e2cba	51432d59-a532-4a06-b43f-d7109832c25a	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	3.000	\N	\N	Gạo tẻ	PENDING	\N
111bf423-7e14-4b1d-a9eb-f6221095070d	51432d59-a532-4a06-b43f-d7109832c25a	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	2.000	\N	\N	Nước sạch đóng bình	PENDING	\N
af893c58-1bd3-4b8e-8d9e-82ef1853d81e	b3863f4b-f66b-4321-8d9e-0044188f5290	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	1.000	\N	\N	Gạo tẻ	PENDING	\N
a82952bb-2db3-4225-a98e-6f91647ed4c5	fc113993-c8ba-4de3-9930-8ed094697961	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	1.000	\N	\N	Gạo tẻ	PENDING	\N
5240abe4-4edb-49f3-9780-fc8514ddc0a4	58f7a8e3-d3ae-45c8-b131-a6c8b0523f44	70000000-0000-0000-0000-000000000030	ITEM	\N	Gạo tẻ	kg	DONATE	5.000	\N	\N	Gạo tẻ	PENDING	\N
b9a7bc38-02a0-4f92-8411-cf17aa124738	58f7a8e3-d3ae-45c8-b131-a6c8b0523f44	70000000-0000-0000-0000-000000000031	ITEM	\N	Nước sạch đóng bình	bình	DONATE	5.000	\N	\N	Nước sạch đóng bình	PENDING	\N
aa6e4c94-fb97-4fd7-9d9d-5a6d3549bb9d	f03f8934-3892-4cf4-9061-71d1980bce95	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	10.000	\N	\N	Gạo tẻ	PENDING	\N
cbad2c0b-bd25-4fce-9346-5acab040df90	f03f8934-3892-4cf4-9061-71d1980bce95	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	2.000	\N	\N	Nước sạch đóng bình	PENDING	\N
b31da141-af7a-4905-9bd6-5ddac32d292b	ef546cc6-9c66-4299-9ce8-61687845d8da	70000000-0000-0000-0000-000000000030	ITEM	\N	Gạo tẻ	kg	DONATE	3.000	\N	\N	Gạo tẻ	PENDING	\N
94e2b868-0e3a-4aca-bef0-ffb9df953598	fc113993-c8ba-4de3-9930-8ed094697961	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	1.000	\N	\N	Nước sạch đóng bình	PENDING	\N
bb3bf402-7496-475e-9709-6b039d66f0df	84aa39c7-aa12-4e5f-b592-a794a3e90da1	70000000-0000-0000-0000-000000000040	ASSET	\N	Chuyến xe tải 1.5 tấn	chuyến	DONATE	1.000	\N	\N	Chuyến xe tải 1.5 tấn	PENDING	\N
f5357075-5e36-4707-80fa-a347811e0986	89c2b6ce-86ce-4d01-9054-d30a4c7f5b52	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	1.000	\N	\N	Gạo tẻ	PENDING	\N
fe27a953-c79d-4e70-a671-afa52bcb809e	89c2b6ce-86ce-4d01-9054-d30a4c7f5b52	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	1.000	\N	\N	Nước sạch đóng bình	PENDING	\N
18e033f2-a5b5-4cbf-9c2e-9d0b151e87a8	b3863f4b-f66b-4321-8d9e-0044188f5290	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	1.000	\N	\N	Nước sạch đóng bình	PENDING	\N
d74e8cbc-34bc-4b24-a6f3-12bb0c78a91c	ef546cc6-9c66-4299-9ce8-61687845d8da	70000000-0000-0000-0000-000000000031	ITEM	\N	Nước sạch đóng bình	bình	DONATE	3.000	\N	\N	Nước sạch đóng bình	PENDING	\N
24e6e5c4-10d0-4859-9352-2c9420ae276a	f8552ea3-e266-42f7-8bdd-510d2f44f894	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	6.000	\N	\N	Gạo tẻ	PENDING	\N
671fcd97-340f-4027-850a-3a22571f71f0	b547eaf6-11dd-4a2b-9af6-a2d790d5f880	70000000-0000-0000-0000-000000000014	ITEM	\N	Gạo tẻ	kg	DONATE	10.000	\N	\N	Gạo tẻ	PENDING	\N
400a24e1-9b1c-4c2b-be7f-841d0b0cd82c	1b317c5b-cbb9-48c5-a899-c4913dc19858	70000000-0000-0000-0000-000000000030	ITEM	\N	Gạo tẻ	kg	DONATE	9.000	\N	\N	Gạo tẻ	PENDING	\N
e5b30f19-93c9-4e76-86e9-315e930a4699	4c69407b-aff9-4e3a-b891-43d5c85bbf5e	70000000-0000-0000-0000-000000000036	ASSET	\N	Thuyền composite 5 chỗ	chiếc	DONATE	1.000	\N	\N	Thuyền composite 5 chỗ	CONFIRMED	2026-05-03 22:08:24.729383+07
972329fa-30bb-4b5e-9b23-e2d687ef4e52	9264e41d-6b34-4058-9d28-a680f2fb3e15	70000000-0000-0000-0000-000000000035	ITEM	\N	Nước sạch đóng bình	bình	DONATE	1.000	\N	\N	Nước sạch đóng bình	APPROVED	\N
63cc73fa-a8ba-4a17-b6b5-d365ec307ca3	f6d0090b-01eb-414a-b1dd-1346f4679f93	16350169-f565-4684-a9e9-ebe5577a8b97	CASH	\N	\N	\N	DONATE	\N	100000.00	\N	\N	CONFIRMED	2026-05-04 22:21:08.880473+07
7017adde-ad7d-4b24-9f12-a47d6b4c68de	997d9359-4501-4b3a-a279-f0d091bacff2	16350169-f565-4684-a9e9-ebe5577a8b97	CASH	\N	\N	\N	DONATE	\N	123456.00	\N	\N	CONFIRMED	2026-05-04 22:30:14.729166+07
d267ad1c-1bf9-4dd1-a4a4-05c5148573ca	b065ceb8-ca61-4f6a-9b05-9c51b1ce0257	70000000-0000-0000-0000-000000000034	ITEM	\N	Gạo tẻ	kg	DONATE	10.000	\N	\N		CONFIRMED	2026-05-04 22:33:48.411426+07
ce67a44b-9748-4c44-9f55-9779ec3aaa90	3453d26b-5747-4473-956a-4fd94a29e814	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	2.000	\N	\N	Nước sạch đóng bình	APPROVED	\N
0408ac88-02d5-41a5-babb-7cad8f36c981	3453d26b-5747-4473-956a-4fd94a29e814	70000000-0000-0000-0000-000000000038	ITEM	\N	Gạo tẻ	kg	DONATE	4.000	\N	\N	Gạo tẻ	CONFIRMED	2026-05-03 21:20:43.578657+07
6204cf3c-2835-42d5-b843-908b831813af	0e2a9c47-93c1-4212-b07c-413c539e2f7d	70000000-0000-0000-0000-000000000039	ITEM	\N	Nước sạch đóng bình	bình	DONATE	3.000	\N	\N	Nước sạch đóng bình	CONFIRMED	2026-05-03 21:20:48.745606+07
\.


--
-- TOC entry 6662 (class 0 OID 30292)
-- Dependencies: 228
-- Data for Name: entity_attachment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.entity_attachment (id, entity_type, entity_id, attachment_id, created_at) FROM stdin;
11000000-0000-0000-0000-000000000001	yeu_cau	20000000-0000-0000-0000-000000000001	10000000-0000-0000-0000-000000000001	2026-02-02 09:00:00+07
11000000-0000-0000-0000-000000000002	yeu_cau	20000000-0000-0000-0000-000000000002	10000000-0000-0000-0000-000000000002	2026-02-03 09:00:00+07
11000000-0000-0000-0000-000000000003	yeu_cau	20000000-0000-0000-0000-000000000003	10000000-0000-0000-0000-000000000003	2026-02-04 09:00:00+07
11000000-0000-0000-0000-000000000004	yeu_cau	20000000-0000-0000-0000-000000000004	10000000-0000-0000-0000-000000000004	2026-02-05 09:00:00+07
11000000-0000-0000-0000-000000000005	yeu_cau	20000000-0000-0000-0000-000000000005	10000000-0000-0000-0000-000000000005	2026-02-06 09:00:00+07
11000000-0000-0000-0000-000000000006	yeu_cau	20000000-0000-0000-0000-000000000006	10000000-0000-0000-0000-000000000006	2026-02-07 09:00:00+07
11000000-0000-0000-0000-000000000007	yeu_cau	20000000-0000-0000-0000-000000000007	10000000-0000-0000-0000-000000000007	2026-02-08 09:00:00+07
11000000-0000-0000-0000-000000000008	yeu_cau	20000000-0000-0000-0000-000000000008	10000000-0000-0000-0000-000000000008	2026-02-09 09:00:00+07
11000000-0000-0000-0000-000000000009	yeu_cau	20000000-0000-0000-0000-000000000009	10000000-0000-0000-0000-000000000009	2026-02-10 09:00:00+07
11000000-0000-0000-0000-000000000010	yeu_cau	20000000-0000-0000-0000-000000000010	10000000-0000-0000-0000-000000000010	2026-02-11 09:00:00+07
11000000-0000-0000-0000-000000000101	giao_dich_tien	82000000-0000-0000-0000-000000000001	10000000-0000-0000-0000-000000000021	2026-02-27 09:21:00+07
11000000-0000-0000-0000-000000000201	tiep_nhan	90000000-0000-0000-0000-000000000001	10000000-0000-0000-0000-000000000031	2026-02-28 12:10:00+07
11000000-0000-0000-0000-000000000301	yeu_cau_hoan_tra	c0000000-0000-0000-0000-000000000001	10000000-0000-0000-0000-000000000011	2026-03-19 12:00:00+07
11000000-0000-0000-0000-000000000102	giao_dich_tien	82000000-0000-0000-0000-000000000002	10000000-0000-0000-0000-000000000022	2026-02-28 09:21:00+07
11000000-0000-0000-0000-000000000203	tiep_nhan	90000000-0000-0000-0000-000000000003	10000000-0000-0000-0000-000000000032	2026-03-01 12:10:00+07
11000000-0000-0000-0000-000000000103	giao_dich_tien	82000000-0000-0000-0000-000000000003	10000000-0000-0000-0000-000000000023	2026-03-01 09:21:00+07
11000000-0000-0000-0000-000000000204	tiep_nhan	90000000-0000-0000-0000-000000000004	10000000-0000-0000-0000-000000000033	2026-03-02 12:10:00+07
11000000-0000-0000-0000-000000000302	yeu_cau_hoan_tra	c0000000-0000-0000-0000-000000000002	10000000-0000-0000-0000-000000000013	2026-03-21 12:00:00+07
11000000-0000-0000-0000-000000000104	giao_dich_tien	82000000-0000-0000-0000-000000000004	10000000-0000-0000-0000-000000000024	2026-03-02 09:21:00+07
11000000-0000-0000-0000-000000000206	tiep_nhan	90000000-0000-0000-0000-000000000006	10000000-0000-0000-0000-000000000034	2026-03-03 12:10:00+07
11000000-0000-0000-0000-000000000105	giao_dich_tien	82000000-0000-0000-0000-000000000005	10000000-0000-0000-0000-000000000025	2026-03-03 09:21:00+07
11000000-0000-0000-0000-000000000207	tiep_nhan	90000000-0000-0000-0000-000000000007	10000000-0000-0000-0000-000000000035	2026-03-04 12:10:00+07
11000000-0000-0000-0000-000000000303	yeu_cau_hoan_tra	c0000000-0000-0000-0000-000000000003	10000000-0000-0000-0000-000000000015	2026-03-23 12:00:00+07
11000000-0000-0000-0000-000000000106	giao_dich_tien	82000000-0000-0000-0000-000000000006	10000000-0000-0000-0000-000000000026	2026-03-04 09:21:00+07
11000000-0000-0000-0000-000000000209	tiep_nhan	90000000-0000-0000-0000-000000000009	10000000-0000-0000-0000-000000000036	2026-03-05 12:10:00+07
11000000-0000-0000-0000-000000000107	giao_dich_tien	82000000-0000-0000-0000-000000000007	10000000-0000-0000-0000-000000000027	2026-03-05 09:21:00+07
11000000-0000-0000-0000-000000000210	tiep_nhan	90000000-0000-0000-0000-000000000010	10000000-0000-0000-0000-000000000037	2026-03-06 12:10:00+07
11000000-0000-0000-0000-000000000304	yeu_cau_hoan_tra	c0000000-0000-0000-0000-000000000004	10000000-0000-0000-0000-000000000017	2026-03-25 12:00:00+07
11000000-0000-0000-0000-000000000108	giao_dich_tien	82000000-0000-0000-0000-000000000008	10000000-0000-0000-0000-000000000028	2026-03-06 09:21:00+07
11000000-0000-0000-0000-000000000212	tiep_nhan	90000000-0000-0000-0000-000000000012	10000000-0000-0000-0000-000000000038	2026-03-07 12:10:00+07
11000000-0000-0000-0000-000000000109	giao_dich_tien	82000000-0000-0000-0000-000000000009	10000000-0000-0000-0000-000000000029	2026-03-07 09:21:00+07
11000000-0000-0000-0000-000000000213	tiep_nhan	90000000-0000-0000-0000-000000000013	10000000-0000-0000-0000-000000000039	2026-03-08 12:10:00+07
11000000-0000-0000-0000-000000000305	yeu_cau_hoan_tra	c0000000-0000-0000-0000-000000000005	10000000-0000-0000-0000-000000000019	2026-03-27 12:00:00+07
11000000-0000-0000-0000-000000000110	giao_dich_tien	82000000-0000-0000-0000-000000000010	10000000-0000-0000-0000-000000000030	2026-03-08 09:21:00+07
11000000-0000-0000-0000-000000000215	tiep_nhan	90000000-0000-0000-0000-000000000015	10000000-0000-0000-0000-000000000040	2026-03-09 12:10:00+07
11000000-0000-0000-0000-000000000401	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000001	10000000-0000-0000-0000-000000000001	2026-03-04 16:20:00+07
11000000-0000-0000-0000-000000000402	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000002	10000000-0000-0000-0000-000000000002	2026-03-05 16:20:00+07
11000000-0000-0000-0000-000000000403	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000003	10000000-0000-0000-0000-000000000003	2026-03-06 16:20:00+07
11000000-0000-0000-0000-000000000404	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000004	10000000-0000-0000-0000-000000000004	2026-03-07 16:20:00+07
11000000-0000-0000-0000-000000000405	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000005	10000000-0000-0000-0000-000000000005	2026-03-08 16:20:00+07
11000000-0000-0000-0000-000000000406	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000006	10000000-0000-0000-0000-000000000006	2026-03-09 16:20:00+07
11000000-0000-0000-0000-000000000407	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000007	10000000-0000-0000-0000-000000000007	2026-03-10 16:20:00+07
11000000-0000-0000-0000-000000000408	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000008	10000000-0000-0000-0000-000000000008	2026-03-11 16:20:00+07
11000000-0000-0000-0000-000000000409	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000009	10000000-0000-0000-0000-000000000009	2026-03-12 16:20:00+07
11000000-0000-0000-0000-000000000410	bao_cao_hien_truong	f1000000-0000-0000-0000-000000000010	10000000-0000-0000-0000-000000000010	2026-03-13 16:20:00+07
9977437f-6b97-4b92-a154-27821a9813c7	yeu_cau	3e9786ac-b26c-491f-a0dd-86d19d9510c1	8c8834d1-ba7b-4c90-913f-88bd660e9216	2026-04-15 15:11:47.000892+07
01bf95f9-5554-4683-88f3-5c10abdd8697	yeu_cau	818de5d1-8b03-4b3f-a4a4-abcafe69adf9	e05c24e9-f43c-4330-9224-30ff0aa4433a	2026-04-15 15:19:43.381194+07
9c5e99a4-4a33-4cbe-a181-9a55144c863b	yeu_cau	818de5d1-8b03-4b3f-a4a4-abcafe69adf9	db31f8cb-acac-4b08-b254-cad039eb0fb0	2026-04-15 15:19:43.381194+07
679e8a87-6c69-4e43-b27a-be939d53746a	yeu_cau	818de5d1-8b03-4b3f-a4a4-abcafe69adf9	b4f0ec23-3272-4ba0-b5ec-73633b8ebbf7	2026-04-15 15:19:43.381194+07
36b66f09-16bf-4e49-a30b-e0ae56aa703a	chien_dich	e54af040-8b14-4a06-bb61-a8657605c0fc	e019d4af-3731-4a0c-ae7d-9c32599fead8	2026-04-19 22:33:06.599753+07
f1a41306-b1f5-4fed-8c9c-f823b74292a8	yeu_cau	aee37eea-fe65-4811-8191-544e3302f224	d5885f19-582c-49fb-828a-b63651ea279d	2026-04-20 18:15:20.602857+07
11949e8d-8d52-4deb-b460-0527fd47e0cc	chien_dich	0ef4dfd2-080a-4354-97a9-604137a2d59a	3fab29de-7f40-4e3d-9c4c-853e5ce367ab	2026-04-20 20:05:14.012178+07
6d1809b5-993a-41cb-9aa9-827eeb706a47	chien_dich	f7d6c2a6-bc1a-4813-8813-636bfccc69dc	3652a5c9-6447-4194-962e-e7934ef52340	2026-04-20 20:10:38.090888+07
eaeac7ec-a212-4e73-823c-39eaf9b29b3a	chien_dich	67974a13-c44d-4b07-9615-b1ed0aca9698	fd815c43-a0b3-49aa-9a9a-b56c026bfb60	2026-04-20 20:18:57.365686+07
a421189b-5677-475f-90d0-ebfbeaf19eab	chien_dich	2ac632e3-9552-4f34-8998-c47c0724ea47	98e5bd15-96e5-4126-90d0-c1025d795c89	2026-04-20 20:24:26.04094+07
b68bd91b-a236-420b-98c8-dac1b0cbf219	chien_dich	c12e2a6c-6b36-4850-a77b-9e94be1ffb30	52e2ac22-79cf-4598-a2ce-9a27a8cbb89a	2026-04-21 19:23:48.95025+07
e318282a-4ef8-44a9-8197-df2a72a31c7e	yeu_cau	ea0af09c-e2dd-4b31-a593-7ec96fc3bd85	2d36a73b-ac10-46e9-bbf0-43ab072b15a6	2026-04-23 12:31:15.712814+07
a4051307-bad9-4bee-9852-53f512695010	yeu_cau	ea0af09c-e2dd-4b31-a593-7ec96fc3bd85	fcaa37c0-2ba3-44ec-b841-5ccd938e4098	2026-04-23 12:31:15.712814+07
43c01fe5-7303-41f3-8192-fc7bf4191396	chien_dich	60000000-0000-0000-0000-000000000004	77ac938c-a4d6-4699-9bfd-9a3baab6c5ae	2026-04-26 18:08:33.413902+07
cc88fb3f-2e7d-496d-944f-b29a6c6291bb	VOLUNTEER_USER	00000000-0000-0000-0000-000000000024	030170cc-3fdd-48e4-8b92-10c1383fe234	2026-04-28 08:08:02.734481+07
78c66160-a560-45b8-8440-d5b19030afc4	volunteer_user	301ca1a2-b667-44d6-862c-ebe926f86cf9	6e16dba2-390e-47e8-b8f1-b0b0971aae94	2026-04-29 21:28:35.989033+07
e3cf9291-ff5e-40a1-86e7-d261e724a97c	volunteer_user	301ca1a2-b667-44d6-862c-ebe926f86cf9	ed2a37f7-f6bc-4597-a83c-208f9f3551d5	2026-04-29 21:28:35.989033+07
29f76691-c7c0-4df1-be42-0a66bad096e0	volunteer_user	301ca1a2-b667-44d6-862c-ebe926f86cf9	dd66fb65-28e3-4f9f-bfb3-7baf36c5d81a	2026-04-29 21:28:35.989033+07
381cdc3a-a5ac-4409-88ec-81b552f893f2	volunteer_user	301ca1a2-b667-44d6-862c-ebe926f86cf9	287cbf45-248f-4818-b00e-85a2cf9d3529	2026-04-29 21:28:35.989033+07
4d545a77-403d-4b38-b1e8-0f41d3e1698b	volunteer_user	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	e8f1e94a-11b8-46e2-9973-71e3370b2593	2026-04-29 21:54:55.819668+07
dc0f8029-16a7-4fe8-8141-d83b3fb8a012	volunteer_user	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	7a21e052-1a45-4b52-9851-ff5983d7e352	2026-04-29 21:54:55.819668+07
769b4ff2-932e-4d3e-9d4e-3cc663471bdd	volunteer_user	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	da5de591-f16e-47e3-8b8c-49039871ff6f	2026-04-29 21:54:55.819668+07
da513e05-eb78-4bc3-88d8-f421e0224e03	volunteer_user	cbe97d9d-3c1f-4170-ab30-929edf8f17c2	7c04d2da-16c2-48a2-9ed0-954ea3129ffb	2026-04-29 21:54:55.819668+07
ce839266-7a7e-4029-b9eb-83c15bcb3465	yeu_cau	ea0af09c-e2dd-4b31-a593-7ec96fc3bd85	d5198be7-781f-4105-a7bd-8ff2133a2d0b	2026-05-02 17:07:33.245419+07
3a9383b7-e001-493f-a044-262edc8923fc	yeu_cau	ea0af09c-e2dd-4b31-a593-7ec96fc3bd85	d534fe4f-bd59-48dc-a1e3-b0e2b5154aad	2026-05-02 17:07:34.614332+07
fcf03d9a-b880-401a-8cd7-d1a622c0ca3d	volunteer_user	fd1b21d4-1bbe-4867-a88f-df4269478bda	f9221715-488b-453f-aa1e-a0c01508b739	2026-05-03 16:34:11.992911+07
72399879-a223-4410-87cd-617c7d0765b1	volunteer_user	fd1b21d4-1bbe-4867-a88f-df4269478bda	9cddb198-0f0c-4f43-b4bd-01d163984854	2026-05-03 16:34:11.992911+07
2100018f-08b2-4b0c-aae4-8023474ea0cc	volunteer_user	fd1b21d4-1bbe-4867-a88f-df4269478bda	a7be45b0-b28d-4470-bd35-733d9f51837a	2026-05-03 16:34:11.992911+07
498700d4-de36-4c31-9eac-c989358580f0	volunteer_user	fd1b21d4-1bbe-4867-a88f-df4269478bda	b6576715-fc84-4def-8f03-ddec1961c122	2026-05-03 16:34:11.992911+07
7dabdf33-80ed-48ed-a747-50be90723cd0	yeu_cau	988a00ff-e703-4218-bbc8-c9ad02ed1baa	9d4f7d61-0ab4-49d2-8006-c1822d1a6c71	2026-05-03 17:02:51.832802+07
906155a6-55b9-4799-befd-d4736f853609	yeu_cau	988a00ff-e703-4218-bbc8-c9ad02ed1baa	2932253b-d683-4ec5-8dd1-7136fbeb0e0e	2026-05-03 17:02:51.832802+07
4e349c72-6baa-4a64-b56a-ad0b2b9621af	yeu_cau	988a00ff-e703-4218-bbc8-c9ad02ed1baa	4ec8e953-9898-46fb-b68f-60db54ad6780	2026-05-03 17:33:14.582317+07
393e35dc-4591-44ea-bc4c-769f4faeb3c0	yeu_cau	988a00ff-e703-4218-bbc8-c9ad02ed1baa	3aed27d3-39dc-4021-8d40-af84ea990821	2026-05-03 17:33:14.582317+07
8d7beeea-a274-48cd-ae4b-7fcb66184b30	yeu_cau	988a00ff-e703-4218-bbc8-c9ad02ed1baa	747f94d8-c863-480e-ab68-9e94fdc5cae9	2026-05-03 17:33:14.582317+07
64acb7f7-6cf0-4dcc-b071-7b8866279cd8	yeu_cau	988a00ff-e703-4218-bbc8-c9ad02ed1baa	b39ae3d6-099c-4782-b5b4-804a55317578	2026-05-03 17:33:16.421554+07
be5788b4-fc35-41ba-92ca-9b7ac9faf592	yeu_cau	988a00ff-e703-4218-bbc8-c9ad02ed1baa	eb4d1f71-0023-4c51-9e80-f41a0472cbaa	2026-05-03 17:33:16.421554+07
288e3be2-c3b1-4201-bced-e38cb9fb909f	chien_dich	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	004cfa48-4144-4032-bcac-9f067e89eba9	2026-05-03 17:50:48.38189+07
6e23813e-55a1-4de2-ac91-5f3901065bcc	chien_dich	60000000-0000-0000-0000-000000000004	a978d4dc-8fac-468d-a11b-d7c54d5f4fa9	2026-05-03 18:53:02.20915+07
83288419-8973-4615-9753-57d08775538c	chien_dich	60000000-0000-0000-0000-000000000004	81ee65a0-8b60-4af8-aa50-24feb07deeaa	2026-05-03 18:53:02.20915+07
466ea0bd-3258-4833-9829-d50bb5672716	chien_dich	60000000-0000-0000-0000-000000000004	37b23b45-81bc-468c-b831-291ca16e1b55	2026-05-03 18:53:02.20915+07
96136fe1-d279-460e-8726-e21b459de7a2	chien_dich	60000000-0000-0000-0000-000000000004	6a7a5ce2-d0a5-4acf-98d9-2dab28430d0f	2026-05-03 18:53:02.20915+07
44c2d2fb-d14d-4bbc-93af-ff549375d5b9	yeu_cau	8eb42cdc-f4ed-4879-b926-799a88b0cae7	d433c0f9-2fa2-4737-bf5f-e20c2bf1bf47	2026-05-04 20:01:01.565986+07
bd65ecd7-6095-4b9a-8202-7f6f2a1b5d41	yeu_cau	8eb42cdc-f4ed-4879-b926-799a88b0cae7	4127fb88-aa90-4b0b-8f8b-4e3ca6daae4d	2026-05-04 20:01:02.326451+07
9114b72d-c406-4e23-8db3-63c089a40e8e	yeu_cau	ea0af09c-e2dd-4b31-a593-7ec96fc3bd85	2dbdf978-f1a7-4e48-8aa2-0a81c1afde39	2026-05-04 20:33:27.717586+07
5b9e8d54-ab2e-4ae1-8775-8a3d02d35589	yeu_cau	29ea3e2b-35c9-4d28-b00b-f697fe2c1a54	31210289-c717-468d-80a2-58e5c7021fee	2026-05-04 20:35:28.180419+07
8d95004c-4651-4e1f-83cb-b9e86a773863	chien_dich	dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	cd09283b-7856-4efa-82a9-54b70c5a2b1a	2026-05-04 20:42:00.704279+07
7c8af84d-5e2d-43b3-85dd-538f419484a2	yeu_cau	2923d803-dbac-4822-9400-b90e8b8d8f5e	56ee1484-ec6d-4637-ab4f-0c0e051f9b7c	2026-05-06 18:25:41.64439+07
ac178381-5dfb-4f15-bee3-51acb4fad4b4	yeu_cau	2923d803-dbac-4822-9400-b90e8b8d8f5e	161ab5f9-62d5-4f64-a098-83b5fd96c273	2026-05-06 18:25:41.64439+07
3f4a6da9-a726-4b87-a584-dd845fe486b9	yeu_cau	2923d803-dbac-4822-9400-b90e8b8d8f5e	dba5b255-2101-449c-8da8-0a85c1480fe3	2026-05-06 18:25:41.64439+07
6b73bd16-58c5-4985-9466-e1abb2a0e8f7	yeu_cau	2923d803-dbac-4822-9400-b90e8b8d8f5e	eb5a234d-cbcb-4db6-98fe-6184d73da0f8	2026-05-06 18:25:41.64439+07
674fb7e4-1f59-4d25-b19a-bd2a9ba10c19	yeu_cau	2923d803-dbac-4822-9400-b90e8b8d8f5e	a0a5b2d7-6731-4c58-b874-afa5156ec0a3	2026-05-06 18:58:08.751226+07
4c451506-6218-472a-81e7-3f6af2c2b29d	yeu_cau	2923d803-dbac-4822-9400-b90e8b8d8f5e	a428a991-0da1-481b-ab40-0a7c34260fa6	2026-05-06 18:58:08.751226+07
17bcf47a-50e3-451e-a222-1ea85c4c80b2	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	4ff276a2-4666-4873-8d61-6a341e951004	2026-05-06 19:28:38.800066+07
7fb07044-fd95-4b88-86d7-24907f96ab51	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	cec71249-5eb3-4918-b967-b116df0b9534	2026-05-06 19:28:38.800066+07
b45a6481-3a0f-4632-bf80-e8919fbf7266	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	457e9cb2-933a-4c00-82ca-009b4b3f067e	2026-05-06 19:28:38.800066+07
fcaee598-1897-438d-a031-925792eb7f62	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	babe1b78-b842-47f8-85bd-ee567e8bb700	2026-05-06 19:28:38.800066+07
852d8aa6-3424-4181-bbf5-676002fa9701	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	86b59bff-2dca-4533-9aa5-f16b690686d0	2026-05-06 19:28:38.800066+07
3a01ea73-a1d9-4ead-961e-3df9e450cb64	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	e88fe578-e056-4fe4-935c-922999b9c761	2026-05-06 19:28:38.800066+07
29e6e4b1-ab04-48f3-a7e5-f477b297b948	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	2f28b5b4-ff6a-4656-9d47-340145c4b208	2026-05-06 19:28:38.800066+07
6f25f0ca-9f55-4366-a424-35216dcb5a2a	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	a86d04ac-f35a-4c65-8c3e-96efc7800508	2026-05-06 19:28:38.800066+07
f272bef3-0db2-4cf2-9627-ad1dc2d1302c	chien_dich	94e902b4-6fd7-4085-b678-06577408b94a	0dad2342-c452-4364-94eb-ef16961ed4c0	2026-05-06 19:28:38.800066+07
3b66aa46-2609-4034-9273-1f4b5481ff33	yeu_cau	1fb83e1b-4abf-4a64-bfe4-33ef1799be76	f5947dfd-d48a-4b5d-b3ff-09120672abb1	2026-05-07 10:04:39.924005+07
781f79d1-d17e-4a47-9c12-e1de326bbe0f	yeu_cau	1fb83e1b-4abf-4a64-bfe4-33ef1799be76	944647ea-6945-41e4-b558-55470c2727ff	2026-05-07 10:04:39.924005+07
\.


--
-- TOC entry 6702 (class 0 OID 49501)
-- Dependencies: 274
-- Data for Name: flyway_schema_history; Type: TABLE DATA; Schema: public; Owner: cuutro_user
--

COPY public.flyway_schema_history (installed_rank, version, description, type, script, checksum, installed_by, installed_on, execution_time, success) FROM stdin;
1	0	<< Flyway Baseline >>	BASELINE	<< Flyway Baseline >>	\N	cuutro_user	2026-05-05 20:49:37.044824	0	t
2	1	create campaign report	SQL	V1__create_campaign_report.sql	1213599347	cuutro_user	2026-05-05 20:59:41.160459	131	t
3	2	add users address text	SQL	V2__add_users_address_text.sql	-1640553525	cuutro_user	2026-05-05 22:46:26.804703	69	t
\.


--
-- TOC entry 6675 (class 0 OID 30616)
-- Dependencies: 241
-- Data for Name: giao_dich_tien; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.giao_dich_tien (id, dong_gop_id, amount, method, bank_ref, evidence_attachment_id, status, paid_at, verified_by_admin, verified_at, counterparty_name) FROM stdin;
fe30a5d8-baf3-486b-81f4-949411a7dcd8	25aa8b5d-41d1-407b-8a30-66d40fc9ab25	2000000.00	BANK_TRANSFER	TN25AA8B5D41D1	\N	PENDING	\N	\N	\N	\N
5195ab5e-7dca-4f15-8533-39a0e0c9dbd6	3e328972-a9d3-461d-a1d0-cb28f373e22a	2000.00	BANK_TRANSFER	TN3E328972A9D3	\N	VERIFIED	2026-04-09 08:36:00+07	\N	2026-04-09 08:36:40.30179+07	\N
771979d0-50f9-45df-8574-b37b7f96ec59	c3fa6687-4798-49b7-915b-6d376e2e0e01	2000000.00	BANK_TRANSFER	TNC3FA66874798	\N	PENDING	\N	\N	\N	\N
2c841125-d886-4743-bd60-e726ace07fa5	4b24a0dc-8a52-4d8f-9cd1-eac4bc171d04	2000.00	BANK_TRANSFER	TN4B24A0DC8A52	\N	PENDING	\N	\N	\N	\N
d340dc68-875f-4771-bd56-ed11fb47e0d4	099fb330-8c62-437c-b8ed-15e5c40ea554	2000.00	BANK_TRANSFER	TN099FB3308C62	\N	PENDING	\N	\N	\N	\N
1d88e36b-a707-453c-8c58-b4a324665fc6	312a1792-6e8c-489b-9561-aff5db64344d	2000.00	BANK_TRANSFER	TN312A17926E8C	\N	PENDING	\N	\N	\N	\N
35cc1410-435b-4e08-9564-a0efd754f14b	ba5f94fe-af29-4264-a161-e5f7429bf9aa	2000.00	BANK_TRANSFER	TNBA5F94FEAF29	\N	PENDING	\N	\N	\N	\N
66603c90-5740-4789-8bcf-69b4f2999e08	f3a06ebf-c3fa-4b92-88ff-df7011682373	10000.00	BANK_TRANSFER	ONSITE-A642822577A8	\N	VERIFIED	\N	\N	\N	\N
41362f6a-1d17-4a57-84f9-9b1f999038b9	727783a7-6ef5-427f-ba5f-08934f78aa56	10000.00	BANK_TRANSFER	ONSITE-75BC73569CED	\N	VERIFIED	\N	\N	\N	\N
010ae566-0681-4f5a-a9f4-5465241b5027	f6d0090b-01eb-414a-b1dd-1346f4679f93	100000.00	BANK_TRANSFER	ONSITE-63CC73FAA8BA	\N	VERIFIED	\N	\N	\N	\N
1da4f8ae-c312-422d-bec3-1f1d9818826c	59bec807-10de-4c68-be78-24314c7e1cea	100000.00	BANK_TRANSFER	ONSITE-EF8385CFAB01	\N	VERIFIED	\N	\N	\N	\N
15dca2f7-a3bc-4026-8de1-6c3218e7353d	a43dd0f1-61a5-4e6b-a8b3-f88cc3488f8f	10000.00	BANK_TRANSFER	ONSITE-A9408AAC10E6	\N	VERIFIED	2026-05-04 22:28:03.877337+07	\N	2026-05-04 22:28:03.877337+07	\N
5e3942cb-c983-4baa-9658-545eeaee8a64	739cac29-85ef-417b-b945-d23ff827c0e6	100000.00	BANK_TRANSFER	ONSITE-7ADAC60F0540	\N	VERIFIED	2026-05-04 22:29:13.974152+07	\N	2026-05-04 22:29:13.974152+07	\N
cfc040c2-d0d9-4105-93dc-0ff198d9952b	997d9359-4501-4b3a-a279-f0d091bacff2	123456.00	BANK_TRANSFER	ONSITE-7017ADDEAD7D	\N	VERIFIED	2026-05-04 22:30:14.729166+07	\N	2026-05-04 22:30:14.729166+07	\N
872e9340-3ea3-44a3-8c2f-16a584ec3f27	8c88f60c-c774-4c3a-8809-ffb22d46f62e	10000000.00	BANK_TRANSFER	ONSITE-7F149821BF58	\N	VERIFIED	2026-05-04 22:32:48.303701+07	\N	2026-05-04 22:32:48.303701+07	\N
41c71d80-3f59-41a2-b5d3-25d7569db029	7aa8aacc-e765-4c0d-8891-9bac81ea7451	2000.00	BANK_TRANSFER	TN7AA8AACCE765	\N	PENDING	\N	\N	\N	\N
2f833291-7dca-4042-b746-4f9f26c8ba21	16c7e8e0-eb42-4023-b90f-5baf8b6a2aea	5000000.00	BANK_TRANSFER	ONSITE-B7ABA6D92254	\N	VERIFIED	2026-05-06 19:06:49.776196+07	\N	2026-05-06 19:06:49.776196+07	\N
9b7337d6-2365-4532-b03a-8e2301071be2	9aecdf98-8f73-4c93-b23b-3af2b42d9973	1000000.00	BANK_TRANSFER	ONSITE-9D003C847D1E	\N	VERIFIED	2026-05-06 19:31:36.305315+07	\N	2026-05-06 19:31:36.305315+07	\N
82000000-0000-0000-0000-000000000001	80000000-0000-0000-0000-000000000001	23000000.00	BANK_TRANSFER	VCBDEM001	10000000-0000-0000-0000-000000000021	VERIFIED	2026-02-27 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-02-27 09:45:00+07	\N
82000000-0000-0000-0000-000000000002	80000000-0000-0000-0000-000000000004	26000000.00	BANK_TRANSFER	VCBDEM002	10000000-0000-0000-0000-000000000022	VERIFIED	2026-02-28 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-02-28 09:45:00+07	\N
82000000-0000-0000-0000-000000000003	80000000-0000-0000-0000-000000000007	29000000.00	BANK_TRANSFER	VCBDEM003	10000000-0000-0000-0000-000000000023	VERIFIED	2026-03-01 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-03-01 09:45:00+07	\N
82000000-0000-0000-0000-000000000004	80000000-0000-0000-0000-000000000010	32000000.00	BANK_TRANSFER	VCBDEM004	10000000-0000-0000-0000-000000000024	VERIFIED	2026-03-02 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-03-02 09:45:00+07	\N
82000000-0000-0000-0000-000000000005	80000000-0000-0000-0000-000000000013	35000000.00	BANK_TRANSFER	VCBDEM005	10000000-0000-0000-0000-000000000025	VERIFIED	2026-03-03 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-03-03 09:45:00+07	\N
82000000-0000-0000-0000-000000000006	80000000-0000-0000-0000-000000000016	38000000.00	BANK_TRANSFER	VCBDEM006	10000000-0000-0000-0000-000000000026	VERIFIED	2026-03-04 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-03-04 09:45:00+07	\N
82000000-0000-0000-0000-000000000007	80000000-0000-0000-0000-000000000019	41000000.00	BANK_TRANSFER	VCBDEM007	10000000-0000-0000-0000-000000000027	VERIFIED	2026-03-05 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-03-05 09:45:00+07	\N
82000000-0000-0000-0000-000000000008	80000000-0000-0000-0000-000000000022	44000000.00	BANK_TRANSFER	VCBDEM008	10000000-0000-0000-0000-000000000028	VERIFIED	2026-03-06 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-03-06 09:45:00+07	\N
82000000-0000-0000-0000-000000000009	80000000-0000-0000-0000-000000000025	47000000.00	BANK_TRANSFER	VCBDEM009	10000000-0000-0000-0000-000000000029	VERIFIED	2026-03-07 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-03-07 09:45:00+07	\N
82000000-0000-0000-0000-000000000010	80000000-0000-0000-0000-000000000028	50000000.00	BANK_TRANSFER	VCBDEM010	10000000-0000-0000-0000-000000000030	VERIFIED	2026-03-08 09:20:00+07	00000000-0000-0000-0000-000000000001	2026-03-08 09:45:00+07	\N
916f5c2f-9e7e-4d01-90c6-7cbe4e88fb75	a5565d6b-f1b9-4517-abc9-f1c2d94d9e2e	500000.00	BANK_TRANSFER	\N	\N	PENDING	\N	\N	\N	\N
b1c14a6b-20de-4373-8768-00adcfb799e7	bf236916-1cd7-490a-8df7-8266ebd0fca3	500000.00	BANK_TRANSFER	\N	\N	PENDING	\N	\N	\N	\N
cd78615d-2d69-4cac-9f2b-bb4625e1da9d	663c09af-0517-41b8-bc42-dfeb0f1c7b23	500000.00	BANK_TRANSFER	\N	\N	PENDING	\N	\N	\N	\N
be854deb-7c65-477c-93ba-c3bfe16f9595	8a8cf076-89cf-4aa1-bf5e-380f2c5e0dd3	500000.00	BANK_TRANSFER	\N	\N	PENDING	\N	\N	\N	\N
5ee1e969-83c9-49da-9f57-d19b45b7f20e	2e1a95b1-8815-4e4b-95c0-cdd18cac9e6c	500000.00	BANK_TRANSFER	\N	\N	PENDING	\N	\N	\N	\N
aa58d549-2e58-4cf9-a020-1f01561811cc	c8361736-757f-40ff-b164-04208d314a57	500000.00	BANK_TRANSFER	\N	\N	PENDING	\N	\N	\N	\N
9a3a9bc8-788c-4a03-93f5-08b8fe8e3b9c	dc7f79e6-54b9-4c5a-89a6-987c22179192	2000.00	BANK_TRANSFER	\N	\N	PENDING	\N	\N	\N	\N
eb83a487-25f4-4917-9582-ef76518e7723	052f70b4-8dfb-4ef0-8d7d-46409185f45b	500000.00	BANK_TRANSFER	TN052F70B48DFB	\N	PENDING	\N	\N	\N	\N
e0e03045-1fce-4e77-90c1-de6d3341ab43	066c329c-1890-442b-9528-ef2728726489	2000.00	BANK_TRANSFER	TN066C329C1890	\N	VERIFIED	2026-03-28 18:26:00+07	\N	2026-03-28 18:26:25.608653+07	\N
81e5f7ab-ab6c-4b80-bbe4-13c3ceadc93c	f3dafa63-2ff3-424c-95c1-09fd5c1dc941	500000.00	BANK_TRANSFER	TNF3DAFA632FF3	\N	PENDING	\N	\N	\N	\N
91805a79-5faa-4b3c-80e7-c7f0ef310b3c	30a42097-7318-4e2f-b4a7-4f0bc13f4467	2000.00	BANK_TRANSFER	TN30A420977318	\N	VERIFIED	2026-03-28 18:34:00+07	\N	2026-03-28 18:34:57.103392+07	\N
77f2a4cd-8f7a-4676-9ad2-2cfa8023c892	b8b95e7c-f7df-4cfb-993a-998ea757a4ff	200000.00	BANK_TRANSFER	TNB8B95E7CF7DF	\N	PENDING	\N	\N	\N	\N
3661df7d-16f1-4378-b063-74ba9e1b4cd3	161a6b80-7114-4b6c-8d0f-0bb70c2e341a	200000.00	BANK_TRANSFER	TN161A6B807114	\N	PENDING	\N	\N	\N	\N
a57de510-3669-4921-835c-76978d487a42	ca8cb8fc-f30b-4e86-8984-fb7c13c0e0fe	2000000.00	BANK_TRANSFER	TNCA8CB8FCF30B	\N	PENDING	\N	\N	\N	\N
5b6547f9-f6e7-45c5-94e8-1ff0108386d3	0e1f3e87-c280-4844-ba68-bc2c327d1002	2000.00	BANK_TRANSFER	TN0E1F3E87C280	\N	VERIFIED	2026-03-28 18:44:00+07	\N	2026-03-28 18:45:04.991172+07	\N
72856b1e-4329-465e-9094-eda7a43ab590	bf8eba1a-b093-47d6-9574-a28bfa6b9aed	2000.00	BANK_TRANSFER	TNBF8EBA1AB093	\N	VERIFIED	2026-03-28 18:49:00+07	\N	2026-03-28 18:49:45.776045+07	\N
e8522cbd-525e-4db3-aa7e-e604311a5a8e	68f32f17-375d-4d93-b82d-5fc48ddb8e25	2000.00	BANK_TRANSFER	TN68F32F17375D	\N	VERIFIED	2026-03-31 16:39:00+07	\N	2026-03-31 16:39:19.047926+07	\N
e2a7abb5-eba1-421e-a862-b79b490fcfea	6334c2cc-53f1-4ce9-ba75-e93bf3a5056a	2000.00	BANK_TRANSFER	TN6334C2CC53F1	\N	VERIFIED	2026-03-31 18:01:00+07	\N	2026-03-31 18:01:24.155624+07	\N
cadc4606-d45c-4628-95ff-99479abcca52	4508419a-525c-4bed-8dca-7e72b4f2dbd2	2000.00	BANK_TRANSFER	TN4508419A525C	\N	VERIFIED	2026-03-31 18:04:00+07	\N	2026-03-31 18:04:21.720475+07	\N
\.


--
-- TOC entry 6687 (class 0 OID 30975)
-- Dependencies: 253
-- Data for Name: hoat_dong; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.hoat_dong (id, chien_dich_id, title, description, start_at, end_at, status, created_by, created_at) FROM stdin;
f0000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	Hoạt động cấp phát đợt 2	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-04 08:00:00+07	2026-03-04 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-03 20:00:00+07
f0000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000002	Hoạt động cấp phát đợt 1	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-05 08:00:00+07	2026-03-05 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-04 20:00:00+07
f0000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000003	Hoạt động cấp phát đợt 2	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-06 08:00:00+07	2026-03-06 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-05 20:00:00+07
f0000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000004	Hoạt động cấp phát đợt 1	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-07 08:00:00+07	2026-03-07 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-06 20:00:00+07
f0000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000005	Hoạt động cấp phát đợt 2	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-08 08:00:00+07	2026-03-08 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-07 20:00:00+07
f0000000-0000-0000-0000-000000000006	60000000-0000-0000-0000-000000000006	Hoạt động cấp phát đợt 1	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-09 08:00:00+07	2026-03-09 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-08 20:00:00+07
f0000000-0000-0000-0000-000000000007	60000000-0000-0000-0000-000000000007	Hoạt động cấp phát đợt 2	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-10 08:00:00+07	2026-03-10 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-09 20:00:00+07
f0000000-0000-0000-0000-000000000008	60000000-0000-0000-0000-000000000008	Hoạt động cấp phát đợt 1	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-11 08:00:00+07	2026-03-11 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-10 20:00:00+07
f0000000-0000-0000-0000-000000000009	60000000-0000-0000-0000-000000000009	Hoạt động cấp phát đợt 2	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-12 08:00:00+07	2026-03-12 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-11 20:00:00+07
f0000000-0000-0000-0000-000000000010	60000000-0000-0000-0000-000000000010	Hoạt động cấp phát đợt 1	Cấp phát gạo, nước sạch và túi nhu yếu phẩm cho các hộ dân trong khu vực ưu tiên.	2026-03-13 08:00:00+07	2026-03-13 16:00:00+07	COMPLETED	00000000-0000-0000-0000-000000000001	2026-03-12 20:00:00+07
\.


--
-- TOC entry 6678 (class 0 OID 30713)
-- Dependencies: 244
-- Data for Name: kho; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.kho (id, chien_dich_id, kho_type, diem_tap_ket_id, diem_cuu_tro_id, created_at) FROM stdin;
a0000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	TAP_KET	62000000-0000-0000-0000-000000000001	\N	2026-02-22 08:00:00+07
a0000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000001	CUU_TRO	\N	61000000-0000-0000-0000-000000000001	2026-02-22 08:00:00+07
a0000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000002	TAP_KET	62000000-0000-0000-0000-000000000002	\N	2026-02-23 08:00:00+07
a0000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000002	CUU_TRO	\N	61000000-0000-0000-0000-000000000002	2026-02-23 08:00:00+07
a0000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000003	TAP_KET	62000000-0000-0000-0000-000000000003	\N	2026-02-24 08:00:00+07
a0000000-0000-0000-0000-000000000006	60000000-0000-0000-0000-000000000003	CUU_TRO	\N	61000000-0000-0000-0000-000000000003	2026-02-24 08:00:00+07
a0000000-0000-0000-0000-000000000007	60000000-0000-0000-0000-000000000004	TAP_KET	62000000-0000-0000-0000-000000000004	\N	2026-02-25 08:00:00+07
a0000000-0000-0000-0000-000000000008	60000000-0000-0000-0000-000000000004	CUU_TRO	\N	61000000-0000-0000-0000-000000000004	2026-02-25 08:00:00+07
a0000000-0000-0000-0000-000000000009	60000000-0000-0000-0000-000000000005	TAP_KET	62000000-0000-0000-0000-000000000005	\N	2026-02-26 08:00:00+07
a0000000-0000-0000-0000-000000000010	60000000-0000-0000-0000-000000000005	CUU_TRO	\N	61000000-0000-0000-0000-000000000005	2026-02-26 08:00:00+07
a0000000-0000-0000-0000-000000000011	60000000-0000-0000-0000-000000000006	TAP_KET	62000000-0000-0000-0000-000000000006	\N	2026-02-27 08:00:00+07
a0000000-0000-0000-0000-000000000012	60000000-0000-0000-0000-000000000006	CUU_TRO	\N	61000000-0000-0000-0000-000000000006	2026-02-27 08:00:00+07
a0000000-0000-0000-0000-000000000013	60000000-0000-0000-0000-000000000007	TAP_KET	62000000-0000-0000-0000-000000000007	\N	2026-02-28 08:00:00+07
a0000000-0000-0000-0000-000000000014	60000000-0000-0000-0000-000000000007	CUU_TRO	\N	61000000-0000-0000-0000-000000000007	2026-02-28 08:00:00+07
a0000000-0000-0000-0000-000000000015	60000000-0000-0000-0000-000000000008	TAP_KET	62000000-0000-0000-0000-000000000008	\N	2026-03-01 08:00:00+07
a0000000-0000-0000-0000-000000000016	60000000-0000-0000-0000-000000000008	CUU_TRO	\N	61000000-0000-0000-0000-000000000008	2026-03-01 08:00:00+07
a0000000-0000-0000-0000-000000000017	60000000-0000-0000-0000-000000000009	TAP_KET	62000000-0000-0000-0000-000000000009	\N	2026-03-02 08:00:00+07
a0000000-0000-0000-0000-000000000018	60000000-0000-0000-0000-000000000009	CUU_TRO	\N	61000000-0000-0000-0000-000000000009	2026-03-02 08:00:00+07
a0000000-0000-0000-0000-000000000019	60000000-0000-0000-0000-000000000010	TAP_KET	62000000-0000-0000-0000-000000000010	\N	2026-03-03 08:00:00+07
a0000000-0000-0000-0000-000000000020	60000000-0000-0000-0000-000000000010	CUU_TRO	\N	61000000-0000-0000-0000-000000000010	2026-03-03 08:00:00+07
\.


--
-- TOC entry 6680 (class 0 OID 30763)
-- Dependencies: 246
-- Data for Name: kho_giao_dich; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.kho_giao_dich (id, kho_id, tx_type, vat_pham_id, qty, ref_type, ref_id, created_by, created_at, note) FROM stdin;
a1000000-0000-0000-0000-000000000001	a0000000-0000-0000-0000-000000000001	IN	30000000-0000-0000-0000-000000000001	550.000	tiep_nhan	90000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000006	2026-02-28 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000101	a0000000-0000-0000-0000-000000000002	TRANSFER_IN	30000000-0000-0000-0000-000000000001	550.000	van_chuyen	a2000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000007	2026-03-01 10:00:00+07	Nhận gạo tại điểm cứu trợ
a1000000-0000-0000-0000-000000000003	a0000000-0000-0000-0000-000000000003	IN	30000000-0000-0000-0000-000000000001	600.000	tiep_nhan	90000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000007	2026-03-01 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000103	a0000000-0000-0000-0000-000000000004	TRANSFER_IN	30000000-0000-0000-0000-000000000001	600.000	van_chuyen	a2000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000015	2026-03-02 10:00:00+07	Nhận gạo tại điểm cứu trợ
a1000000-0000-0000-0000-000000000004	a0000000-0000-0000-0000-000000000005	IN	30000000-0000-0000-0000-000000000001	650.000	tiep_nhan	90000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000015	2026-03-02 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000104	a0000000-0000-0000-0000-000000000006	TRANSFER_IN	30000000-0000-0000-0000-000000000001	650.000	van_chuyen	a2000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000016	2026-03-03 10:00:00+07	Nhận gạo tại điểm cứu trợ
a1000000-0000-0000-0000-000000000006	a0000000-0000-0000-0000-000000000007	IN	30000000-0000-0000-0000-000000000001	700.000	tiep_nhan	90000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000016	2026-03-03 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000106	a0000000-0000-0000-0000-000000000008	TRANSFER_IN	30000000-0000-0000-0000-000000000001	700.000	van_chuyen	a2000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000017	2026-03-04 10:00:00+07	Nhận gạo tại điểm cứu trợ
a1000000-0000-0000-0000-000000000007	a0000000-0000-0000-0000-000000000009	IN	30000000-0000-0000-0000-000000000001	750.000	tiep_nhan	90000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000017	2026-03-04 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000107	a0000000-0000-0000-0000-000000000010	TRANSFER_IN	30000000-0000-0000-0000-000000000001	750.000	van_chuyen	a2000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000022	2026-03-05 10:00:00+07	Nhận gạo tại điểm cứu trợ
a1000000-0000-0000-0000-000000000009	a0000000-0000-0000-0000-000000000011	IN	30000000-0000-0000-0000-000000000001	800.000	tiep_nhan	90000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000022	2026-03-05 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000109	a0000000-0000-0000-0000-000000000012	TRANSFER_IN	30000000-0000-0000-0000-000000000001	800.000	van_chuyen	a2000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000023	2026-03-06 10:00:00+07	Nhận gạo tại điểm cứu trợ
a1000000-0000-0000-0000-000000000010	a0000000-0000-0000-0000-000000000013	IN	30000000-0000-0000-0000-000000000001	850.000	tiep_nhan	90000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000023	2026-03-06 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000110	a0000000-0000-0000-0000-000000000014	TRANSFER_IN	30000000-0000-0000-0000-000000000001	850.000	van_chuyen	a2000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000024	2026-03-07 10:00:00+07	Nhận gạo tại điểm cứu trợ
a1000000-0000-0000-0000-000000000012	a0000000-0000-0000-0000-000000000015	IN	30000000-0000-0000-0000-000000000001	900.000	tiep_nhan	90000000-0000-0000-0000-000000000012	00000000-0000-0000-0000-000000000024	2026-03-07 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000112	a0000000-0000-0000-0000-000000000016	TRANSFER_IN	30000000-0000-0000-0000-000000000001	900.000	van_chuyen	a2000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000025	2026-03-08 10:00:00+07	Nhận gạo tại điểm cứu trợ
a1000000-0000-0000-0000-000000000013	a0000000-0000-0000-0000-000000000017	IN	30000000-0000-0000-0000-000000000001	950.000	tiep_nhan	90000000-0000-0000-0000-000000000013	00000000-0000-0000-0000-000000000025	2026-03-08 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000113	a0000000-0000-0000-0000-000000000018	TRANSFER_IN	30000000-0000-0000-0000-000000000001	950.000	van_chuyen	a2000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000026	2026-03-09 10:00:00+07	Nhận gạo tại điểm cứu trợ
a1000000-0000-0000-0000-000000000015	a0000000-0000-0000-0000-000000000019	IN	30000000-0000-0000-0000-000000000001	1000.000	tiep_nhan	90000000-0000-0000-0000-000000000015	00000000-0000-0000-0000-000000000026	2026-03-09 12:00:00+07	Nhập gạo vào điểm tập kết
a1000000-0000-0000-0000-000000000115	a0000000-0000-0000-0000-000000000020	TRANSFER_IN	30000000-0000-0000-0000-000000000001	1000.000	van_chuyen	a2000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000006	2026-03-10 10:00:00+07	Nhận gạo tại điểm cứu trợ
\.


--
-- TOC entry 6691 (class 0 OID 31569)
-- Dependencies: 257
-- Data for Name: lich_su_bien_dong_tk; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lich_su_bien_dong_tk (id, ma_gd_ngoai, so_tai_khoan, mo_ta, so_tien, thoi_diem, nguon_sync, created_at, updated_at) FROM stdin;
a8995cf9-b8bc-4767-9074-f057e363f6a4	13906642	5909123688888	TRUONG NGOC Y NHI chuyen tien   Ma giao dich  Trace966664 Trace 966664	2000.00	2026-03-28 17:46:00+07	GOOGLE_APPS_SCRIPT	2026-03-28 18:05:36.285925+07	2026-03-28 18:26:20.251795+07
7260c584-536f-43a0-bc77-825129d7950a	13906785	5909123688888	QR   TNDC7F79E654B9 Ho tro tien mat khan cap   Ma giao dich  Trace042828 Trace 042828	2000.00	2026-03-28 18:05:00+07	GOOGLE_APPS_SCRIPT	2026-03-28 18:05:36.588084+07	2026-03-28 18:34:51.299231+07
ab8ee5ec-c997-40c4-b023-8c77b1083e0d	13932722	5909123688888	QR   TN6334C2CC53F1 Ho tro tien mat khan cap   Ma giao dich  Trace305657 Trace 305657	2000.00	2026-03-31 18:01:00+07	GOOGLE_APPS_SCRIPT	2026-03-31 18:01:20.311958+07	2026-04-09 08:36:27.298543+07
3586d2c6-0e3f-48b8-937e-0305936f9ef0	13932753	5909123688888	QR   TN4508419A525C Ho tro tien mat khan cap   Ma giao dich  Trace316529 Trace 316529	2000.00	2026-03-31 18:04:00+07	GOOGLE_APPS_SCRIPT	2026-03-31 18:04:15.560303+07	2026-05-06 19:13:53.17708+07
e82a0f1a-0c50-4eca-bb7f-b3d5c4d403fc	13906921	5909123688888	QR   TN066C329C1890 Ho tro tien mat khan cap   Ma giao dich  Trace109525 Trace 109525	2000.00	2026-03-28 18:26:00+07	GOOGLE_APPS_SCRIPT	2026-03-28 18:26:23.005679+07	2026-03-28 18:44:59.006988+07
0942de34-8f21-4526-91fa-1348ca226bcf	14010851	5909123688888	QR   TN3E328972A9D3 Quy ung cuu khan cap   Ma giao dich  Trace433608 Trace 433608	2000.00	2026-04-09 08:36:00+07	GOOGLE_APPS_SCRIPT	2026-04-09 08:36:34.473182+07	2026-05-06 19:13:53.17708+07
29fb6714-db6c-4873-bbb2-5ea0d28edf60	13931544	5909123688888	QR   TN45A91636EBC8 Ho tro tien mat khan cap   Ma giao dich  Trace926583 Trace 926583	2000.00	2026-03-31 16:23:00+07	GOOGLE_APPS_SCRIPT	2026-03-31 16:38:34.902187+07	2026-03-31 18:01:11.626007+07
355192e1-7e01-4db5-8c53-c3ad50a83d48	13907030	5909123688888	QR   TN0E1F3E87C280 Ho tro tien mat khan cap   Ma giao dich  Trace168814 Trace 168814	2000.00	2026-03-28 18:44:00+07	GOOGLE_APPS_SCRIPT	2026-03-28 18:45:01.999608+07	2026-03-30 18:05:10.408449+07
193e00c2-92bc-489c-9564-078a5b3d439c	13907055	5909123688888	QR   TNBF8EBA1AB093 Ho tro tien mat khan cap   Ma giao dich  Trace184670 Trace 184670	2000.00	2026-03-28 18:49:00+07	GOOGLE_APPS_SCRIPT	2026-03-28 18:49:43.097195+07	2026-03-30 18:05:10.408449+07
ad667398-cd8d-4df6-86bf-411512047244	13906972	5909123688888	QR   TN30A420977318 Ho tro tien mat khan cap   Ma giao dich  Trace137248 Trace 137248	2000.00	2026-03-28 18:34:00+07	GOOGLE_APPS_SCRIPT	2026-03-28 18:34:54.308088+07	2026-03-28 18:49:40.090643+07
b4129ab7-49e2-44fc-bf75-0bd020e9bce9	13928742	5909123688888	QR   TN80BE8A5A7221 Ho tro tien mat khan cap   Ma giao dich  Trace193961 Trace 193961	2000.00	2026-03-31 11:31:00+07	GOOGLE_APPS_SCRIPT	2026-03-31 16:38:34.902187+07	2026-03-31 16:39:13.31288+07
ceed8dd4-a494-41c0-8d84-2d768a43a566	13931835	5909123688888	QR   TN68F32F17375D Ho tro tien mat khan cap   Ma giao dich  Trace977832 Trace 977832	2000.00	2026-03-31 16:39:00+07	GOOGLE_APPS_SCRIPT	2026-03-31 16:39:16.230007+07	2026-03-31 18:04:07.157107+07
\.


--
-- TOC entry 6672 (class 0 OID 30517)
-- Dependencies: 238
-- Data for Name: nhu_cau; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.nhu_cau (id, chien_dich_id, kind, vat_pham_id, ten_tu_do, unit, required_qty, required_amount, estimated_unit_value, allow_partial, allow_cash_equivalent, allow_substitution, return_required, priority, status, created_at) FROM stdin;
70000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	87000000.00	\N	t	f	f	f	1	PARTIAL	2026-02-12 08:30:00+07
70000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000001	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1350.000	\N	18000.00	t	t	f	f	1	PARTIAL	2026-02-12 08:31:00+07
70000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000001	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	120.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-12 08:32:00+07
70000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000001	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	2.000	\N	45000000.00	t	f	f	t	3	OPEN	2026-02-12 08:33:00+07
70000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000002	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	94000000.00	\N	t	f	f	f	1	PARTIAL	2026-02-13 08:30:00+07
70000000-0000-0000-0000-000000000006	60000000-0000-0000-0000-000000000002	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1500.000	\N	18000.00	t	t	f	f	1	PARTIAL	2026-02-13 08:31:00+07
70000000-0000-0000-0000-000000000007	60000000-0000-0000-0000-000000000002	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	140.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-13 08:32:00+07
70000000-0000-0000-0000-000000000008	60000000-0000-0000-0000-000000000002	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	3.000	\N	2500000.00	t	f	f	f	3	OPEN	2026-02-13 08:33:00+07
70000000-0000-0000-0000-000000000009	60000000-0000-0000-0000-000000000003	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	101000000.00	\N	t	f	f	f	1	PARTIAL	2026-02-14 08:30:00+07
70000000-0000-0000-0000-000000000010	60000000-0000-0000-0000-000000000003	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1650.000	\N	18000.00	t	t	f	f	1	PARTIAL	2026-02-14 08:31:00+07
70000000-0000-0000-0000-000000000011	60000000-0000-0000-0000-000000000003	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	160.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-14 08:32:00+07
70000000-0000-0000-0000-000000000012	60000000-0000-0000-0000-000000000003	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	1.000	\N	45000000.00	t	f	f	t	3	OPEN	2026-02-14 08:33:00+07
70000000-0000-0000-0000-000000000013	60000000-0000-0000-0000-000000000004	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	108000000.00	\N	t	f	f	f	1	PARTIAL	2026-02-15 08:30:00+07
70000000-0000-0000-0000-000000000014	60000000-0000-0000-0000-000000000004	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1800.000	\N	18000.00	t	t	f	f	1	PARTIAL	2026-02-15 08:31:00+07
70000000-0000-0000-0000-000000000015	60000000-0000-0000-0000-000000000004	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	180.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-15 08:32:00+07
70000000-0000-0000-0000-000000000016	60000000-0000-0000-0000-000000000004	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	2.000	\N	2500000.00	t	f	f	f	3	OPEN	2026-02-15 08:33:00+07
70000000-0000-0000-0000-000000000017	60000000-0000-0000-0000-000000000005	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	115000000.00	\N	t	f	f	f	1	PARTIAL	2026-02-16 08:30:00+07
70000000-0000-0000-0000-000000000018	60000000-0000-0000-0000-000000000005	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1950.000	\N	18000.00	t	t	f	f	1	PARTIAL	2026-02-16 08:31:00+07
70000000-0000-0000-0000-000000000019	60000000-0000-0000-0000-000000000005	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	200.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-16 08:32:00+07
70000000-0000-0000-0000-000000000020	60000000-0000-0000-0000-000000000005	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	3.000	\N	45000000.00	t	f	f	t	3	OPEN	2026-02-16 08:33:00+07
70000000-0000-0000-0000-000000000021	60000000-0000-0000-0000-000000000006	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	122000000.00	\N	t	f	f	f	1	PARTIAL	2026-02-17 08:30:00+07
70000000-0000-0000-0000-000000000022	60000000-0000-0000-0000-000000000006	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	2100.000	\N	18000.00	t	t	f	f	1	PARTIAL	2026-02-17 08:31:00+07
70000000-0000-0000-0000-000000000023	60000000-0000-0000-0000-000000000006	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	220.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-17 08:32:00+07
70000000-0000-0000-0000-000000000024	60000000-0000-0000-0000-000000000006	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	1.000	\N	2500000.00	t	f	f	f	3	OPEN	2026-02-17 08:33:00+07
70000000-0000-0000-0000-000000000025	60000000-0000-0000-0000-000000000007	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	129000000.00	\N	t	f	f	f	1	OPEN	2026-02-18 08:30:00+07
70000000-0000-0000-0000-000000000026	60000000-0000-0000-0000-000000000007	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	2250.000	\N	18000.00	t	t	f	f	1	OPEN	2026-02-18 08:31:00+07
70000000-0000-0000-0000-000000000027	60000000-0000-0000-0000-000000000007	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	240.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-18 08:32:00+07
70000000-0000-0000-0000-000000000028	60000000-0000-0000-0000-000000000007	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	2.000	\N	45000000.00	t	f	f	t	3	OPEN	2026-02-18 08:33:00+07
70000000-0000-0000-0000-000000000029	60000000-0000-0000-0000-000000000008	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	136000000.00	\N	t	f	f	f	1	OPEN	2026-02-19 08:30:00+07
70000000-0000-0000-0000-000000000030	60000000-0000-0000-0000-000000000008	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	2400.000	\N	18000.00	t	t	f	f	1	OPEN	2026-02-19 08:31:00+07
70000000-0000-0000-0000-000000000031	60000000-0000-0000-0000-000000000008	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	260.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-19 08:32:00+07
70000000-0000-0000-0000-000000000032	60000000-0000-0000-0000-000000000008	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	3.000	\N	2500000.00	t	f	f	f	3	OPEN	2026-02-19 08:33:00+07
70000000-0000-0000-0000-000000000033	60000000-0000-0000-0000-000000000009	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	143000000.00	\N	t	f	f	f	1	OPEN	2026-02-20 08:30:00+07
70000000-0000-0000-0000-000000000034	60000000-0000-0000-0000-000000000009	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	2550.000	\N	18000.00	t	t	f	f	1	OPEN	2026-02-20 08:31:00+07
70000000-0000-0000-0000-000000000035	60000000-0000-0000-0000-000000000009	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	280.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-20 08:32:00+07
70000000-0000-0000-0000-000000000036	60000000-0000-0000-0000-000000000009	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	1.000	\N	45000000.00	t	f	f	t	3	OPEN	2026-02-20 08:33:00+07
70000000-0000-0000-0000-000000000037	60000000-0000-0000-0000-000000000010	CASH	\N	Quỹ ứng cứu khẩn cấp	\N	\N	150000000.00	\N	t	f	f	f	1	OPEN	2026-02-21 08:30:00+07
70000000-0000-0000-0000-000000000038	60000000-0000-0000-0000-000000000010	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	2700.000	\N	18000.00	t	t	f	f	1	OPEN	2026-02-21 08:31:00+07
70000000-0000-0000-0000-000000000039	60000000-0000-0000-0000-000000000010	ITEM	30000000-0000-0000-0000-000000000006	\N	bình	300.000	\N	45000.00	t	t	t	f	2	OPEN	2026-02-21 08:32:00+07
70000000-0000-0000-0000-000000000040	60000000-0000-0000-0000-000000000010	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	2.000	\N	2500000.00	t	f	f	f	3	OPEN	2026-02-21 08:33:00+07
16350169-f565-4684-a9e9-ebe5577a8b97	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	CASH	\N	Tiền đăng ký đồ án	đ	\N	14000000.00	\N	t	f	f	f	3	OPEN	2026-05-03 17:53:10.312778+07
39a728b4-33e4-46bc-802c-d44444a04c2e	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	ITEM	\N	Lương thực	kg	99.000	\N	\N	t	f	f	f	3	OPEN	2026-05-03 17:53:10.312778+07
bbd78925-fca2-43c2-b2e4-4a6ec1a14d39	7b932b14-6bfc-4620-bd4d-15cc16ae16eb	ITEM	\N	Điểm	Điểm	10.000	\N	\N	t	f	f	f	3	OPEN	2026-05-03 17:53:10.312778+07
6b6895af-9f19-4ec1-b319-1e6edcc3c5c7	dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	HUMAN	\N	Cứu ng	người	2.000	\N	\N	t	f	f	f	3	OPEN	2026-05-04 20:43:21.829715+07
150b3792-6b98-4744-8723-03246d597cef	dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	CASH	\N	đồ ăn	đ	\N	100000.00	\N	t	f	f	f	3	OPEN	2026-05-04 20:43:21.829715+07
376fa536-7483-4d8f-8150-ef8709b90409	dc7ef7b3-a40a-4a20-9b90-94a6ca1af7b2	ITEM	\N	Điểm	Điểm	10.000	\N	\N	t	f	f	f	3	OPEN	2026-05-04 20:43:21.829715+07
bc8678fc-55d1-44d1-9f29-08c3fca6bc27	94e902b4-6fd7-4085-b678-06577408b94a	ITEM	\N	Gạo	kg	10.000	\N	\N	t	f	f	f	3	OPEN	2026-05-06 19:00:28.537125+07
2d38a520-85b4-4e71-909d-391364822fa6	94e902b4-6fd7-4085-b678-06577408b94a	ITEM	\N	Tủ lạnh	Cái	2.000	\N	\N	t	f	f	f	3	OPEN	2026-05-06 19:00:28.537125+07
01ab6629-1fb9-4d21-96bf-01077b3c7c57	94e902b4-6fd7-4085-b678-06577408b94a	ITEM	\N	Tivi	Cái	2.000	\N	\N	t	f	f	f	3	OPEN	2026-05-06 19:00:28.537125+07
f2d9d9af-5891-46e2-88a2-2aa018c2836c	94e902b4-6fd7-4085-b678-06577408b94a	CASH	\N	Tiền	đ	\N	100000000.00	\N	t	f	f	f	3	OPEN	2026-05-06 19:00:28.537125+07
\.


--
-- TOC entry 6685 (class 0 OID 30920)
-- Dependencies: 251
-- Data for Name: phieu_hoan_tra; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.phieu_hoan_tra (id, return_request_id, processed_by_user_id, returned_at, status, note) FROM stdin;
c2000000-0000-0000-0000-000000000001	c0000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000015	2026-03-19 12:00:00+07	COMPLETED	Bàn giao tài sản cho chủ sở hữu, có biên bản đầy đủ
c2000000-0000-0000-0000-000000000002	c0000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000017	2026-03-21 12:00:00+07	COMPLETED	Bàn giao tài sản cho chủ sở hữu, có biên bản đầy đủ
c2000000-0000-0000-0000-000000000003	c0000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000023	2026-03-23 12:00:00+07	COMPLETED	Bàn giao tài sản cho chủ sở hữu, có biên bản đầy đủ
c2000000-0000-0000-0000-000000000004	c0000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000025	2026-03-25 12:00:00+07	COMPLETED	Bàn giao tài sản cho chủ sở hữu, có biên bản đầy đủ
c2000000-0000-0000-0000-000000000005	c0000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000006	2026-03-27 12:00:00+07	COMPLETED	Bàn giao tài sản cho chủ sở hữu, có biên bản đầy đủ
\.


--
-- TOC entry 6690 (class 0 OID 31051)
-- Dependencies: 256
-- Data for Name: public_share; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.public_share (id, chien_dich_id, token, content_type, expires_at, revoked_at, created_by_admin, created_at) FROM stdin;
e0000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	ledger-demo-01-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-12 09:00:00+07
e0000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000002	ledger-demo-02-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-13 09:00:00+07
e0000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000003	ledger-demo-03-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-14 09:00:00+07
e0000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000004	ledger-demo-04-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-15 09:00:00+07
e0000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000005	ledger-demo-05-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-16 09:00:00+07
e0000000-0000-0000-0000-000000000006	60000000-0000-0000-0000-000000000006	ledger-demo-06-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-17 09:00:00+07
e0000000-0000-0000-0000-000000000007	60000000-0000-0000-0000-000000000007	ledger-demo-07-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-18 09:00:00+07
e0000000-0000-0000-0000-000000000008	60000000-0000-0000-0000-000000000008	ledger-demo-08-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-19 09:00:00+07
e0000000-0000-0000-0000-000000000009	60000000-0000-0000-0000-000000000009	ledger-demo-09-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-20 09:00:00+07
e0000000-0000-0000-0000-000000000010	60000000-0000-0000-0000-000000000010	ledger-demo-10-tini-public-01	LEDGER	\N	\N	00000000-0000-0000-0000-000000000001	2026-02-21 09:00:00+07
\.


--
-- TOC entry 6062 (class 0 OID 31910)
-- Dependencies: 259
-- Data for Name: spatial_ref_sys; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.spatial_ref_sys (srid, auth_name, auth_srid, srtext, proj4text) FROM stdin;
\.


--
-- TOC entry 6686 (class 0 OID 30943)
-- Dependencies: 252
-- Data for Name: su_co_tai_san; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.su_co_tai_san (id, chien_dich_id, tai_san_id, issue_type, description, status, created_at, resolved_by_admin, resolved_at, resolution_note) FROM stdin;
c3000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	b0000000-0000-0000-0000-000000000001	CHECKED_OK	Tài sản được kiểm tra và hoàn trả trong tình trạng tốt.	RESOLVED	2026-03-19 12:30:00+07	00000000-0000-0000-0000-000000000001	2026-03-19 13:00:00+07	Đóng hồ sơ sau khi chủ sở hữu xác nhận.
c3000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000003	b0000000-0000-0000-0000-000000000002	CHECKED_OK	Tài sản được kiểm tra và hoàn trả trong tình trạng tốt.	RESOLVED	2026-03-21 12:30:00+07	00000000-0000-0000-0000-000000000001	2026-03-21 13:00:00+07	Đóng hồ sơ sau khi chủ sở hữu xác nhận.
c3000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000005	b0000000-0000-0000-0000-000000000003	CHECKED_OK	Tài sản được kiểm tra và hoàn trả trong tình trạng tốt.	RESOLVED	2026-03-23 12:30:00+07	00000000-0000-0000-0000-000000000001	2026-03-23 13:00:00+07	Đóng hồ sơ sau khi chủ sở hữu xác nhận.
c3000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000007	b0000000-0000-0000-0000-000000000004	CHECKED_OK	Tài sản được kiểm tra và hoàn trả trong tình trạng tốt.	RESOLVED	2026-03-25 12:30:00+07	00000000-0000-0000-0000-000000000001	2026-03-25 13:00:00+07	Đóng hồ sơ sau khi chủ sở hữu xác nhận.
c3000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000009	b0000000-0000-0000-0000-000000000005	CHECKED_OK	Tài sản được kiểm tra và hoàn trả trong tình trạng tốt.	RESOLVED	2026-03-27 12:30:00+07	00000000-0000-0000-0000-000000000001	2026-03-27 13:00:00+07	Đóng hồ sơ sau khi chủ sở hữu xác nhận.
\.


--
-- TOC entry 6681 (class 0 OID 30793)
-- Dependencies: 247
-- Data for Name: tai_san; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tai_san (id, vat_pham_id, owner_user_id, dong_gop_item_id, asset_tag, serial_no, status, condition_note, current_kho_id, created_at) FROM stdin;
b0000000-0000-0000-0000-000000000001	30000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000005	81000000-0000-0000-0000-000000000003	TS-THUYEN-0001	SX-BOAT-2026-001	RETURNED	Đã hoàn trả đúng hẹn	\N	2026-03-01 12:05:00+07
b0000000-0000-0000-0000-000000000002	30000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000005	81000000-0000-0000-0000-000000000009	TS-THUYEN-0003	SX-BOAT-2026-003	RETURNED	Đã hoàn trả đúng hẹn	\N	2026-03-03 12:05:00+07
b0000000-0000-0000-0000-000000000003	30000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000005	81000000-0000-0000-0000-000000000015	TS-THUYEN-0005	SX-BOAT-2026-005	RETURNED	Đã hoàn trả đúng hẹn	\N	2026-03-05 12:05:00+07
b0000000-0000-0000-0000-000000000004	30000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000005	81000000-0000-0000-0000-000000000021	TS-THUYEN-0007	SX-BOAT-2026-007	RETURNED	Đã hoàn trả đúng hẹn	\N	2026-03-07 12:05:00+07
b0000000-0000-0000-0000-000000000005	30000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000005	81000000-0000-0000-0000-000000000027	TS-THUYEN-0009	SX-BOAT-2026-009	RETURNED	Đã hoàn trả đúng hẹn	\N	2026-03-09 12:05:00+07
\.


--
-- TOC entry 6682 (class 0 OID 30831)
-- Dependencies: 248
-- Data for Name: tai_san_di_chuyen; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tai_san_di_chuyen (id, tai_san_id, from_kho_id, to_kho_id, moved_by, moved_at, note) FROM stdin;
b1000000-0000-0000-0000-000000000001	b0000000-0000-0000-0000-000000000001	a0000000-0000-0000-0000-000000000001	a0000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000007	2026-03-01 13:00:00+07	Điều chuyển tài sản ra điểm cứu trợ
b1000000-0000-0000-0000-000000000101	b0000000-0000-0000-0000-000000000001	a0000000-0000-0000-0000-000000000002	\N	00000000-0000-0000-0000-000000000015	2026-03-19 11:00:00+07	Bàn giao hoàn trả tài sản cho chủ sở hữu
b1000000-0000-0000-0000-000000000002	b0000000-0000-0000-0000-000000000002	a0000000-0000-0000-0000-000000000005	a0000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000016	2026-03-03 13:00:00+07	Điều chuyển tài sản ra điểm cứu trợ
b1000000-0000-0000-0000-000000000102	b0000000-0000-0000-0000-000000000002	a0000000-0000-0000-0000-000000000006	\N	00000000-0000-0000-0000-000000000017	2026-03-21 11:00:00+07	Bàn giao hoàn trả tài sản cho chủ sở hữu
b1000000-0000-0000-0000-000000000003	b0000000-0000-0000-0000-000000000003	a0000000-0000-0000-0000-000000000009	a0000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000022	2026-03-05 13:00:00+07	Điều chuyển tài sản ra điểm cứu trợ
b1000000-0000-0000-0000-000000000103	b0000000-0000-0000-0000-000000000003	a0000000-0000-0000-0000-000000000010	\N	00000000-0000-0000-0000-000000000023	2026-03-23 11:00:00+07	Bàn giao hoàn trả tài sản cho chủ sở hữu
b1000000-0000-0000-0000-000000000004	b0000000-0000-0000-0000-000000000004	a0000000-0000-0000-0000-000000000013	a0000000-0000-0000-0000-000000000014	00000000-0000-0000-0000-000000000024	2026-03-07 13:00:00+07	Điều chuyển tài sản ra điểm cứu trợ
b1000000-0000-0000-0000-000000000104	b0000000-0000-0000-0000-000000000004	a0000000-0000-0000-0000-000000000014	\N	00000000-0000-0000-0000-000000000025	2026-03-25 11:00:00+07	Bàn giao hoàn trả tài sản cho chủ sở hữu
b1000000-0000-0000-0000-000000000005	b0000000-0000-0000-0000-000000000005	a0000000-0000-0000-0000-000000000017	a0000000-0000-0000-0000-000000000018	00000000-0000-0000-0000-000000000026	2026-03-09 13:00:00+07	Điều chuyển tài sản ra điểm cứu trợ
b1000000-0000-0000-0000-000000000105	b0000000-0000-0000-0000-000000000005	a0000000-0000-0000-0000-000000000018	\N	00000000-0000-0000-0000-000000000006	2026-03-27 11:00:00+07	Bàn giao hoàn trả tài sản cho chủ sở hữu
\.


--
-- TOC entry 6666 (class 0 OID 30384)
-- Dependencies: 232
-- Data for Name: tien_tram; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tien_tram (id, yeu_cau_id, assigned_user_id, authority_contact, result_json, status, created_at, verified_by_admin, verified_at) FROM stdin;
bafe0437-9a2e-4b23-bd04-cd2756659b5a	988a00ff-e703-4218-bbc8-c9ad02ed1baa	fd1b21d4-1bbe-4867-a88f-df4269478bda		{"dueAt": "2026-05-04T17:25", "ghi_chu": "Hiện trường như mô tả của người gửi yêu cầu", "priority": "HIGH", "assignedAt": "2026-05-03T17:28:50.885336100+07:00", "safetyNote": "Địa điểm di chuyển rộng thoáng", "checklistDone": 7, "assignmentNote": "Nhiệm vụ khẩn, cần ưu tiên thực hiện", "checklistTotal": 7, "recommendation": "READY_TO_OPEN", "requiredEvidence": [], "adminVerifyStatus": "IN_FIELD", "assignedByAdminId": "301ca1a2-b667-44d6-862c-ebe926f86cf9", "volunteerChecklist": [{"code": "contactedRequester", "done": true}, {"code": "contactedAuthority", "done": true}, {"code": "locationVerified", "done": true}, {"code": "evidenceEnough", "done": true}, {"code": "needsQuantified", "done": true}, {"code": "duplicateChecked", "done": true}, {"code": "safetyChecked", "done": true}], "volunteerReportSubmittedAt": "2026-05-03T17:36:45.614956100+07:00"}	IN_PROGRESS	2026-05-03 17:28:50.887204+07	\N	\N
5423bd7f-d0ef-4118-a69e-36610f05dff4	6772c0bb-29ff-4765-9eac-44567ff26835	cbe97d9d-3c1f-4170-ab30-929edf8f17c2		{"dueAt": "2026-05-09T01:33", "ghi_chu": "", "priority": "MEDIUM", "assignedAt": "2026-05-02T01:33:50.975388+07:00", "safetyNote": "", "assignmentNote": "", "requiredEvidence": [], "adminVerifyStatus": "IN_FIELD", "assignedByAdminId": "301ca1a2-b667-44d6-862c-ebe926f86cf9"}	ASSIGNED	2026-05-02 01:33:50.976985+07	\N	\N
4f0d1456-e3d5-4ac9-acf9-e0ca30f511d8	2923d803-dbac-4822-9400-b90e8b8d8f5e	fd1b21d4-1bbe-4867-a88f-df4269478bda		{"dueAt": "2026-05-07T18:41", "ghi_chu": "Đã xác minh đầy đủ và liên hệ chính quyền", "priority": "MEDIUM", "assignedAt": "2026-05-06T18:42:04.071771400+07:00", "safetyNote": "Cầu nhỏ, yếu", "checklistDone": 7, "assignmentNote": "Điện thoại người đại diện, có thể đi khảo sát thực địa để nắm rõ hơn tình hình", "checklistTotal": 7, "recommendation": "READY_TO_OPEN", "requiredEvidence": [], "adminVerifyStatus": "IN_FIELD", "assignedByAdminId": "301ca1a2-b667-44d6-862c-ebe926f86cf9", "volunteerChecklist": [{"code": "contactedRequester", "done": true}, {"code": "contactedAuthority", "done": true}, {"code": "locationVerified", "done": true}, {"code": "evidenceEnough", "done": true}, {"code": "needsQuantified", "done": true}, {"code": "duplicateChecked", "done": true}, {"code": "safetyChecked", "done": true}], "volunteerReportSubmittedAt": "2026-05-06T18:58:22.988563700+07:00"}	ASSIGNED	2026-05-06 18:42:04.074457+07	\N	\N
68920923-fd1b-4fb1-a6da-1d56bd4994a4	8eb42cdc-f4ed-4879-b926-799a88b0cae7	fd1b21d4-1bbe-4867-a88f-df4269478bda		{"dueAt": "2026-05-04T19:58", "ghi_chu": "", "priority": "HIGH", "assignedAt": "2026-05-04T20:00:16.176886600+07:00", "safetyNote": "", "checklistDone": 7, "assignmentNote": "", "checklistTotal": 7, "recommendation": "READY_TO_OPEN", "requiredEvidence": [], "adminVerifyStatus": "IN_FIELD", "assignedByAdminId": "301ca1a2-b667-44d6-862c-ebe926f86cf9", "volunteerChecklist": [{"code": "contactedRequester", "done": true}, {"code": "contactedAuthority", "done": true}, {"code": "locationVerified", "done": true}, {"code": "evidenceEnough", "done": true}, {"code": "needsQuantified", "done": true}, {"code": "duplicateChecked", "done": true}, {"code": "safetyChecked", "done": true}], "volunteerReportSubmittedAt": "2026-05-04T20:01:10.652071800+07:00"}	ASSIGNED	2026-05-04 19:58:25.216991+07	\N	\N
9a8dcd3b-90a2-4ff5-a3fe-f51844c22746	3e9786ac-b26c-491f-a0dd-86d19d9510c1	cbe97d9d-3c1f-4170-ab30-929edf8f17c2		{"dueAt": "2026-05-14T03:23", "ghi_chu": "", "priority": "MEDIUM", "assignedAt": "2026-05-02T01:22:41.755962+07:00", "safetyNote": "", "assignmentNote": "", "recommendation": "", "requiredEvidence": [], "adminVerifyStatus": "WAITING_MORE_INFO", "assignedByAdminId": "301ca1a2-b667-44d6-862c-ebe926f86cf9"}	ASSIGNED	2026-04-19 15:07:06.015825+07	\N	\N
50000000-0000-0000-0000-000000000001	20000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000006	Cán bộ địa phương phụ trách điểm 1 - 0900000082	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 140, "muc_do_thiet_hai": "mức_1"}	VERIFIED	2026-02-03 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-04 08:00:00+07
50000000-0000-0000-0000-000000000002	20000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000007	Cán bộ địa phương phụ trách điểm 2 - 0900000083	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 42, "muc_do_thiet_hai": "mức_2"}	VERIFIED	2026-02-04 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-05 08:00:00+07
50000000-0000-0000-0000-000000000003	20000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000015	Cán bộ địa phương phụ trách điểm 3 - 0900000084	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 62, "muc_do_thiet_hai": "mức_3"}	VERIFIED	2026-02-05 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-06 08:00:00+07
50000000-0000-0000-0000-000000000004	20000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000016	Cán bộ địa phương phụ trách điểm 4 - 0900000085	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 77, "muc_do_thiet_hai": "mức_4"}	VERIFIED	2026-02-06 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-07 08:00:00+07
50000000-0000-0000-0000-000000000005	20000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000017	Cán bộ địa phương phụ trách điểm 5 - 0900000086	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 101, "muc_do_thiet_hai": "mức_5"}	VERIFIED	2026-02-07 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-08 08:00:00+07
50000000-0000-0000-0000-000000000006	20000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000022	Cán bộ địa phương phụ trách điểm 6 - 0900000087	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 47, "muc_do_thiet_hai": "mức_6"}	VERIFIED	2026-02-08 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-09 08:00:00+07
50000000-0000-0000-0000-000000000007	20000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000023	Cán bộ địa phương phụ trách điểm 7 - 0900000088	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 57, "muc_do_thiet_hai": "mức_7"}	VERIFIED	2026-02-09 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-10 08:00:00+07
50000000-0000-0000-0000-000000000008	20000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000024	Cán bộ địa phương phụ trách điểm 8 - 0900000089	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 70, "muc_do_thiet_hai": "mức_8"}	VERIFIED	2026-02-10 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-11 08:00:00+07
50000000-0000-0000-0000-000000000009	20000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000025	Cán bộ địa phương phụ trách điểm 9 - 0900000090	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 82, "muc_do_thiet_hai": "mức_9"}	VERIFIED	2026-02-11 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-12 08:00:00+07
50000000-0000-0000-0000-000000000010	20000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000026	Cán bộ địa phương phụ trách điểm 10 - 0900000091	{"ghi_chu": "Đã xác minh nhu cầu và đề xuất chuyển chiến dịch", "so_ho_anh_huong": 63, "muc_do_thiet_hai": "mức_10"}	VERIFIED	2026-02-12 10:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-13 08:00:00+07
436f2e3b-8cb7-4650-9417-d60111d088dd	122f201c-4c03-4208-b4e0-710cadfd1434	\N		{"ghi_chu": "", "adminVerifyStatus": "NOT_STARTED"}	SUBMITTED	2026-04-19 16:31:07.076559+07	\N	\N
9e2d4388-0784-4f3d-b08a-b454113d7995	ea0af09c-e2dd-4b31-a593-7ec96fc3bd85	cbe97d9d-3c1f-4170-ab30-929edf8f17c2		{"dueAt": "2026-05-14T18:36", "ghi_chu": "ko", "priority": "HIGH", "assignedAt": "2026-05-02T15:35:08.806936700+07:00", "safetyNote": "", "checklistDone": 7, "assignmentNote": "", "checklistTotal": 7, "recommendation": "READY_TO_OPEN", "requiredEvidence": [], "adminVerifyStatus": "IN_FIELD", "assignedByAdminId": "301ca1a2-b667-44d6-862c-ebe926f86cf9", "volunteerChecklist": [{"code": "contactedRequester", "done": true}, {"code": "contactedAuthority", "done": true}, {"code": "locationVerified", "done": true}, {"code": "evidenceEnough", "done": true}, {"code": "needsQuantified", "done": true}, {"code": "duplicateChecked", "done": true}, {"code": "safetyChecked", "done": true}], "volunteerReportSubmittedAt": "2026-05-02T17:16:07.825832100+07:00"}	ASSIGNED	2026-05-02 15:35:08.808845+07	\N	\N
1de48100-1bd7-4b81-b701-4a87b8ef17bc	aee37eea-fe65-4811-8191-544e3302f224	cbe97d9d-3c1f-4170-ab30-929edf8f17c2		{"dueAt": "2026-05-04T20:16", "ghi_chu": "", "priority": "MEDIUM", "assignedAt": "2026-05-04T20:16:11.240272700+07:00", "safetyNote": "", "assignmentNote": "", "requiredEvidence": [], "adminVerifyStatus": "IN_FIELD", "assignedByAdminId": "301ca1a2-b667-44d6-862c-ebe926f86cf9"}	ASSIGNED	2026-05-04 20:16:11.241489+07	\N	\N
d8217fa0-2fb6-4017-92ec-b6bd1eff5d4b	29ea3e2b-35c9-4d28-b00b-f697fe2c1a54	cbe97d9d-3c1f-4170-ab30-929edf8f17c2		{"dueAt": "2026-05-04T20:39", "ghi_chu": "", "priority": "MEDIUM", "assignedAt": "2026-05-04T20:34:41.598894200+07:00", "safetyNote": "", "checklistDone": 4, "assignmentNote": "", "checklistTotal": 7, "recommendation": "READY_TO_OPEN", "requiredEvidence": [], "adminVerifyStatus": "IN_FIELD", "assignedByAdminId": "301ca1a2-b667-44d6-862c-ebe926f86cf9", "volunteerChecklist": [{"code": "contactedRequester", "done": true}, {"code": "contactedAuthority", "done": true}, {"code": "locationVerified", "done": true}, {"code": "evidenceEnough", "done": true}, {"code": "needsQuantified", "done": false}, {"code": "duplicateChecked", "done": false}, {"code": "safetyChecked", "done": false}], "volunteerReportSubmittedAt": "2026-05-04T20:40:12.860396+07:00"}	ASSIGNED	2026-05-04 20:34:41.60066+07	\N	\N
\.


--
-- TOC entry 6676 (class 0 OID 30646)
-- Dependencies: 242
-- Data for Name: tiep_nhan; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tiep_nhan (id, chien_dich_id, diem_tap_ket_id, received_by_user_id, received_at, admin_confirmed_by, admin_confirmed_at, status, note) FROM stdin;
075d30b6-279b-482a-bb31-5d8bdbf3b5d6	60000000-0000-0000-0000-000000000009	62000000-0000-0000-0000-000000000009	fd1b21d4-1bbe-4867-a88f-df4269478bda	2026-05-03 23:02:00+07	\N	\N	RECEIVED_PENDING_CONFIRM	Donor: Quách Tĩnh · Phone: 0981444444
90000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	62000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000006	2026-02-28 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-02-28 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
90000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000001	62000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000007	2026-03-01 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-01 12:20:00+07	CONFIRMED	Tiếp nhận tài sản cho mượn
90000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000002	62000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000007	2026-03-01 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-01 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
90000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000003	62000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000015	2026-03-02 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-02 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
90000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000003	62000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000016	2026-03-03 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-03 12:20:00+07	CONFIRMED	Tiếp nhận tài sản cho mượn
90000000-0000-0000-0000-000000000006	60000000-0000-0000-0000-000000000004	62000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000016	2026-03-03 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-03 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
90000000-0000-0000-0000-000000000007	60000000-0000-0000-0000-000000000005	62000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000017	2026-03-04 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-04 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
90000000-0000-0000-0000-000000000008	60000000-0000-0000-0000-000000000005	62000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000022	2026-03-05 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-05 12:20:00+07	CONFIRMED	Tiếp nhận tài sản cho mượn
90000000-0000-0000-0000-000000000009	60000000-0000-0000-0000-000000000006	62000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000022	2026-03-05 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-05 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
90000000-0000-0000-0000-000000000010	60000000-0000-0000-0000-000000000007	62000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000023	2026-03-06 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-06 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
90000000-0000-0000-0000-000000000011	60000000-0000-0000-0000-000000000007	62000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000024	2026-03-07 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-07 12:20:00+07	CONFIRMED	Tiếp nhận tài sản cho mượn
90000000-0000-0000-0000-000000000012	60000000-0000-0000-0000-000000000008	62000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000024	2026-03-07 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-07 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
90000000-0000-0000-0000-000000000013	60000000-0000-0000-0000-000000000009	62000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000025	2026-03-08 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-08 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
90000000-0000-0000-0000-000000000014	60000000-0000-0000-0000-000000000009	62000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000026	2026-03-09 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-09 12:20:00+07	CONFIRMED	Tiếp nhận tài sản cho mượn
90000000-0000-0000-0000-000000000015	60000000-0000-0000-0000-000000000010	62000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000026	2026-03-09 12:00:00+07	00000000-0000-0000-0000-000000000001	2026-03-09 12:30:00+07	CONFIRMED	Tiếp nhận gạo tại điểm tập kết
\.


--
-- TOC entry 6677 (class 0 OID 30683)
-- Dependencies: 243
-- Data for Name: tiep_nhan_item; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tiep_nhan_item (id, tiep_nhan_id, dong_gop_item_id, kind, vat_pham_id, ten_tu_do, unit, received_qty, condition_note, mode, expected_return_at) FROM stdin;
0f6982ef-2cce-4f2b-aa82-e2e23bab9abb	075d30b6-279b-482a-bb31-5d8bdbf3b5d6	\N	ITEM	30000000-0000-0000-0000-000000000001	Gạo tẻ	kg	10.000	\N	DONATE	\N
91000000-0000-0000-0000-000000000001	90000000-0000-0000-0000-000000000001	81000000-0000-0000-0000-000000000002	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	550.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
91000000-0000-0000-0000-000000000002	90000000-0000-0000-0000-000000000002	81000000-0000-0000-0000-000000000003	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	1.000	Tình trạng tốt, đủ phụ kiện	LOAN	2026-03-21 11:00:00+07
91000000-0000-0000-0000-000000000003	90000000-0000-0000-0000-000000000003	81000000-0000-0000-0000-000000000005	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	600.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
91000000-0000-0000-0000-000000000004	90000000-0000-0000-0000-000000000004	81000000-0000-0000-0000-000000000008	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	650.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
91000000-0000-0000-0000-000000000005	90000000-0000-0000-0000-000000000005	81000000-0000-0000-0000-000000000009	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	1.000	Tình trạng tốt, đủ phụ kiện	LOAN	2026-03-23 11:00:00+07
91000000-0000-0000-0000-000000000006	90000000-0000-0000-0000-000000000006	81000000-0000-0000-0000-000000000011	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	700.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
91000000-0000-0000-0000-000000000007	90000000-0000-0000-0000-000000000007	81000000-0000-0000-0000-000000000014	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	750.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
91000000-0000-0000-0000-000000000008	90000000-0000-0000-0000-000000000008	81000000-0000-0000-0000-000000000015	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	1.000	Tình trạng tốt, đủ phụ kiện	LOAN	2026-03-25 11:00:00+07
91000000-0000-0000-0000-000000000009	90000000-0000-0000-0000-000000000009	81000000-0000-0000-0000-000000000017	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	800.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
91000000-0000-0000-0000-000000000010	90000000-0000-0000-0000-000000000010	81000000-0000-0000-0000-000000000020	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	850.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
91000000-0000-0000-0000-000000000011	90000000-0000-0000-0000-000000000011	81000000-0000-0000-0000-000000000021	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	1.000	Tình trạng tốt, đủ phụ kiện	LOAN	2026-03-27 11:00:00+07
91000000-0000-0000-0000-000000000012	90000000-0000-0000-0000-000000000012	81000000-0000-0000-0000-000000000023	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	900.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
91000000-0000-0000-0000-000000000013	90000000-0000-0000-0000-000000000013	81000000-0000-0000-0000-000000000026	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	950.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
91000000-0000-0000-0000-000000000014	90000000-0000-0000-0000-000000000014	81000000-0000-0000-0000-000000000027	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	1.000	Tình trạng tốt, đủ phụ kiện	LOAN	2026-03-29 11:00:00+07
91000000-0000-0000-0000-000000000015	90000000-0000-0000-0000-000000000015	81000000-0000-0000-0000-000000000029	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1000.000	Hàng nguyên bao, chất lượng tốt	DONATE	\N
\.


--
-- TOC entry 6679 (class 0 OID 30741)
-- Dependencies: 245
-- Data for Name: ton_kho; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ton_kho (kho_id, vat_pham_id, qty, updated_at) FROM stdin;
a0000000-0000-0000-0000-000000000001	30000000-0000-0000-0000-000000000001	0.000	2026-03-14 08:00:00+07
a0000000-0000-0000-0000-000000000002	30000000-0000-0000-0000-000000000001	420.000	2026-03-16 08:00:00+07
a0000000-0000-0000-0000-000000000003	30000000-0000-0000-0000-000000000001	0.000	2026-03-15 08:00:00+07
a0000000-0000-0000-0000-000000000004	30000000-0000-0000-0000-000000000001	440.000	2026-03-17 08:00:00+07
a0000000-0000-0000-0000-000000000005	30000000-0000-0000-0000-000000000001	0.000	2026-03-16 08:00:00+07
a0000000-0000-0000-0000-000000000006	30000000-0000-0000-0000-000000000001	460.000	2026-03-18 08:00:00+07
a0000000-0000-0000-0000-000000000007	30000000-0000-0000-0000-000000000001	0.000	2026-03-17 08:00:00+07
a0000000-0000-0000-0000-000000000008	30000000-0000-0000-0000-000000000001	480.000	2026-03-19 08:00:00+07
a0000000-0000-0000-0000-000000000009	30000000-0000-0000-0000-000000000001	0.000	2026-03-18 08:00:00+07
a0000000-0000-0000-0000-000000000010	30000000-0000-0000-0000-000000000001	500.000	2026-03-20 08:00:00+07
a0000000-0000-0000-0000-000000000011	30000000-0000-0000-0000-000000000001	0.000	2026-03-19 08:00:00+07
a0000000-0000-0000-0000-000000000012	30000000-0000-0000-0000-000000000001	520.000	2026-03-21 08:00:00+07
a0000000-0000-0000-0000-000000000013	30000000-0000-0000-0000-000000000001	0.000	2026-03-20 08:00:00+07
a0000000-0000-0000-0000-000000000014	30000000-0000-0000-0000-000000000001	540.000	2026-03-22 08:00:00+07
a0000000-0000-0000-0000-000000000015	30000000-0000-0000-0000-000000000001	0.000	2026-03-21 08:00:00+07
a0000000-0000-0000-0000-000000000016	30000000-0000-0000-0000-000000000001	560.000	2026-03-23 08:00:00+07
a0000000-0000-0000-0000-000000000017	30000000-0000-0000-0000-000000000001	0.000	2026-03-22 08:00:00+07
a0000000-0000-0000-0000-000000000018	30000000-0000-0000-0000-000000000001	580.000	2026-03-24 08:00:00+07
a0000000-0000-0000-0000-000000000019	30000000-0000-0000-0000-000000000001	0.000	2026-03-23 08:00:00+07
a0000000-0000-0000-0000-000000000020	30000000-0000-0000-0000-000000000001	600.000	2026-03-25 08:00:00+07
\.


--
-- TOC entry 6659 (class 0 OID 30245)
-- Dependencies: 225
-- Data for Name: user_account_role; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_account_role (user_id, role) FROM stdin;
00000000-0000-0000-0000-000000000001	ADMIN
00000000-0000-0000-0000-000000000002	USER
00000000-0000-0000-0000-000000000003	USER
00000000-0000-0000-0000-000000000008	USER
00000000-0000-0000-0000-000000000009	USER
00000000-0000-0000-0000-000000000010	USER
00000000-0000-0000-0000-000000000011	USER
00000000-0000-0000-0000-000000000018	USER
00000000-0000-0000-0000-000000000019	USER
00000000-0000-0000-0000-000000000020	USER
00000000-0000-0000-0000-000000000021	USER
00000000-0000-0000-0000-000000000004	USER
00000000-0000-0000-0000-000000000005	USER
00000000-0000-0000-0000-000000000012	USER
00000000-0000-0000-0000-000000000013	USER
00000000-0000-0000-0000-000000000014	USER
00000000-0000-0000-0000-000000000006	VOLUNTEER
00000000-0000-0000-0000-000000000007	VOLUNTEER
00000000-0000-0000-0000-000000000015	VOLUNTEER
00000000-0000-0000-0000-000000000016	VOLUNTEER
00000000-0000-0000-0000-000000000017	VOLUNTEER
00000000-0000-0000-0000-000000000022	VOLUNTEER
00000000-0000-0000-0000-000000000023	VOLUNTEER
00000000-0000-0000-0000-000000000024	VOLUNTEER
00000000-0000-0000-0000-000000000025	VOLUNTEER
00000000-0000-0000-0000-000000000026	VOLUNTEER
a074c75b-200d-4dab-abb9-512d219b96ba	USER
17397242-96da-45e9-9fc5-4df74e43338a	USER
96b02b85-3731-480c-90f4-1752791c17ab	ADMIN
cbe97d9d-3c1f-4170-ab30-929edf8f17c2	VOLUNTEER
fd1b21d4-1bbe-4867-a88f-df4269478bda	VOLUNTEER
c424be11-7a00-4efa-9f60-4778e1c8f209	VOLUNTEER
301ca1a2-b667-44d6-862c-ebe926f86cf9	ADMIN
2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	USER
8598eefe-b038-4d68-9cd4-b350a6e492d6	VOLUNTEER
b30e576c-b7b2-4c26-8aed-27dccbe657e6	USER
d10719a0-d639-4671-bda2-9d9a07b38157	USER
\.


--
-- TOC entry 6658 (class 0 OID 30223)
-- Dependencies: 224
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, phone, password_hash, full_name, avatar_url, status, created_at, updated_at, dob, address_text) FROM stdin;
00000000-0000-0000-0000-000000000001	admin@tini.vn	0901000001	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Nguyễn Thị Minh Châu	\N	ACTIVE	2026-01-07 08:00:00+07	2026-01-07 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000002	requester.hue@tini.vn	0901000002	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Lê Thị Thanh Hà	\N	ACTIVE	2026-01-08 08:00:00+07	2026-01-08 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000003	requester.quangnam@tini.vn	0901000003	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Trần Văn Đức	\N	ACTIVE	2026-01-09 08:00:00+07	2026-01-09 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000008	requester.quangtri@tini.vn	0901000008	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Hoàng Thị Bích Ngọc	\N	ACTIVE	2026-01-10 08:00:00+07	2026-01-10 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000009	requester.quangngai@tini.vn	0901000009	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Phạm Văn Khoa	\N	ACTIVE	2026-01-11 08:00:00+07	2026-01-11 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000010	requester.quangbinh@tini.vn	0901000010	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Nguyễn Thị Thu Huyền	\N	ACTIVE	2026-01-12 08:00:00+07	2026-01-12 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000011	requester.phuyen@tini.vn	0901000011	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Trần Quốc Bảo	\N	ACTIVE	2026-01-13 08:00:00+07	2026-01-13 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000018	requester.danang@tini.vn	0901000018	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Bùi Thị Ngọc Hà	\N	ACTIVE	2026-01-14 08:00:00+07	2026-01-14 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000019	requester.quangtri2@tini.vn	0901000019	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Ngô Văn Thành	\N	ACTIVE	2026-01-15 08:00:00+07	2026-01-15 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000020	requester.hue2@tini.vn	0901000020	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Đặng Thị Mỹ Linh	\N	ACTIVE	2026-01-16 08:00:00+07	2026-01-16 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000021	requester.quangnam2@tini.vn	0901000021	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Lương Văn Hải	\N	ACTIVE	2026-01-17 08:00:00+07	2026-01-17 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000004	minh.donor@tini.vn	0901000004	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Nguyễn Hoàng Minh	\N	ACTIVE	2026-01-18 08:00:00+07	2026-01-18 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000005	songxanh@tini.vn	0901000005	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Công ty TNHH Sóng Xanh	\N	ACTIVE	2026-01-19 08:00:00+07	2026-01-19 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000012	donor.anphat@tini.vn	0901000012	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Công ty Cổ phần An Phát Logistics	\N	ACTIVE	2026-01-20 08:00:00+07	2026-01-20 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000013	donor.binhminh@tini.vn	0901000013	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Quỹ Bình Minh	\N	ACTIVE	2026-01-21 08:00:00+07	2026-01-21 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000014	donor.kimlong@tini.vn	0901000014	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Hợp tác xã Kim Long	\N	ACTIVE	2026-01-22 08:00:00+07	2026-01-22 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000006	volunteer.lan@tini.vn	0901000006	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Phạm Thị Lan	\N	ACTIVE	2026-01-23 08:00:00+07	2026-01-23 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000007	volunteer.khang@tini.vn	0901000007	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Võ Quốc Khang	\N	ACTIVE	2026-01-24 08:00:00+07	2026-01-24 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000015	volunteer.thao@tini.vn	0901000015	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Trần Thị Thảo	\N	ACTIVE	2026-01-25 08:00:00+07	2026-01-25 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000016	volunteer.tuan@tini.vn	0901000016	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Lê Minh Tuấn	\N	ACTIVE	2026-01-26 08:00:00+07	2026-01-26 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000017	volunteer.hai@tini.vn	0901000017	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Nguyễn Văn Hải	\N	ACTIVE	2026-01-27 08:00:00+07	2026-01-27 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000022	volunteer.ngoc@tini.vn	0901000022	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Phan Ngọc Châu	\N	ACTIVE	2026-01-28 08:00:00+07	2026-01-28 08:00:00+07	\N	\N
00000000-0000-0000-0000-000000000023	volunteer.phuc@tini.vn	0901000023	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Đỗ Minh Phúc	\N	ACTIVE	2026-01-29 08:00:00+07	2026-01-29 08:00:00+07	\N	\N
cbe97d9d-3c1f-4170-ab30-929edf8f17c2	tinh@gmail.com	0981747103	$2a$10$E3FxiQsU4NOqQ/Gmloknt.o75XPLQmaUCHNPEAclusMVN3lUZXVme	Quách Tĩnh Trần Dương	/media/avatars/cbe97d9d-3c1f-4170-ab30-929edf8f17c2/avatar-76798ef7-77ac-407f-a54a-78954e5d1deb.jpg	ACTIVE	2026-04-29 21:25:26.263387+07	2026-05-03 20:08:43.268587+07	2004-11-15	\N
00000000-0000-0000-0000-000000000025	volunteer.hung@tini.vn	0901000025	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Đinh Quốc Hùng	\N	ACTIVE	2026-01-31 08:00:00+07	2026-04-29 21:04:20.864427+07	\N	\N
00000000-0000-0000-0000-000000000024	volunteer.quynh@tini.vn	0901000024	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Lâm Quỳnh Anh	\N	ACTIVE	2026-01-30 08:00:00+07	2026-04-29 21:04:20.864745+07	\N	\N
17397242-96da-45e9-9fc5-4df74e43338a	a1@gmail.com	0981747105	$2a$10$PKVnB2t2fsFCyPFFZJ16k.W2pWhDK9Eo.2oz0WGZeFWHnHEUFm722	Tinh Quach	/media/avatars/17397242-96da-45e9-9fc5-4df74e43338a/avatar-2a839ab7-4283-4c8d-a748-981b0f20903d.png	ACTIVE	2026-04-29 21:24:31.074164+07	2026-05-03 20:11:16.988812+07	\N	\N
a074c75b-200d-4dab-abb9-512d219b96ba	a@gmail.com	0987123456	$2a$10$VGLindvI1Fmo3kPWNahQ0uq78NzhvhQyiGC7KwasEGRXENhPvuXru	Trần B	\N	ACTIVE	2026-04-28 15:38:53.306578+07	2026-04-29 21:04:20.865222+07	\N	\N
96b02b85-3731-480c-90f4-1752791c17ab	quachtinh@gmail.com	0981747444	$2a$10$VaVKBlNLymClbXBwxSz7re3YfVh6W01fyJh8ZdmgTfpkO67mmKBhW	Trần A	/media/avatars/96b02b85-3731-480c-90f4-1752791c17ab/avatar-556b4bf0-311a-4ce7-9652-9cf91336cfe7.jpg	ACTIVE	2026-04-28 08:36:34.390309+07	2026-05-03 18:38:55.011616+07	2004-02-28	\N
00000000-0000-0000-0000-000000000026	volunteer.mai@tini.vn	0901000026	$2a$10$7EqJtq98hPqEX7fNZaFWoOHi6XW1DgYdExgkt1PyfuzMdGII4XESy	Tạ Hoài Mai	\N	ACTIVE	2026-02-01 08:00:00+07	2026-04-29 21:04:20.86565+07	\N	\N
8598eefe-b038-4d68-9cd4-b350a6e492d6	volunteer@gmail.com	0981777444	$2a$10$ynTWEsPJ0kQkrxn2e0GIruL3mSgNryrfGAxAQ7qi0/cTweTj.rrCG	Trần Văn Vo	\N	ACTIVE	2026-04-28 15:41:14.974461+07	2026-05-05 22:48:50.991659+07	2004-11-15	1234 abc
2c2258cb-ab39-4ce2-83f3-08bd8ddf9e53	quachtinhdeptrai123@gmail.com	0981456789	$2a$10$C1a58YXPyIPW/x7Y9TXvH.uSWeyYtJjqKYw.rb5Je6bVLacI4SsLK	QuachTinhSieuLy	\N	ACTIVE	2026-05-03 18:32:25.929949+07	2026-05-05 22:48:34.845884+07	2000-05-19	abc
c424be11-7a00-4efa-9f60-4778e1c8f209	abc@gmail.com	0987666777	$2a$10$Qa5/bK69YyX84KoIhYcApe3tptcoINj8tr4gp8RV9jiTYncWvFB5G	a	\N	ACTIVE	2026-05-04 17:54:07.772484+07	2026-05-04 18:06:33.843896+07	2004-05-04	\N
301ca1a2-b667-44d6-862c-ebe926f86cf9	quachtinhit04@gmail.com	0981747104	$2a$10$/Qq2mb3nVEAXKJJDjlaAHus586pBAzm.nIzfREUIYpBAaPDfeG.Ze	Quách Tĩnh Siêu Lỳ	/media/avatars/301ca1a2-b667-44d6-862c-ebe926f86cf9/avatar-8a1256ab-f6d8-483a-a5c0-6a00f38e180e.jpg	ACTIVE	2026-03-27 16:00:07.034417+07	2026-05-06 18:36:13.893492+07	2004-11-15	\N
b30e576c-b7b2-4c26-8aed-27dccbe657e6	nhi@gmail.com	0378945612	$2a$10$gLClYDRdTk3j/PQGUTus9OMZpLo0/Gw5jS8O4v83uzNKQFVgTXI0S	Nhi	\N	ACTIVE	2026-04-29 17:01:45.54358+07	2026-05-05 22:51:34.809207+07	2015-02-19	123
fd1b21d4-1bbe-4867-a88f-df4269478bda	nhitruongngocy@gmail.com	0374685406	$2a$10$7BIU9pQdzk/6TXBpraRwNe62oXwjVmBS5LhTfKDkCId2UB8JZ1hga	Nhi	/media/avatars/fd1b21d4-1bbe-4867-a88f-df4269478bda/avatar-ffef7c0c-6987-4aa3-b885-64bf833ac129.jpg	ACTIVE	2026-05-03 15:31:22.237977+07	2026-05-06 18:43:41.591781+07	2004-10-13	\N
d10719a0-d639-4671-bda2-9d9a07b38157	nhitruong043@gmail.com	0912345678	$2a$10$uH.BAUU6XKIRWhU1JbxM1OjeddzOKaIuUAuKtOsEubWlNddmPWfpa	Trương Nhi	/media/avatars/d10719a0-d639-4671-bda2-9d9a07b38157/avatar-632f0f64-5478-4d99-b6df-2dca9eb70418.jpg	ACTIVE	2026-05-06 17:49:33.395218+07	2026-05-06 17:50:39.867695+07	2001-09-20	\N
\.


--
-- TOC entry 6664 (class 0 OID 30343)
-- Dependencies: 230
-- Data for Name: vat_pham; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vat_pham (id, code, name, kind_default, unit_default, tracking, default_estimated_value, is_active) FROM stdin;
30000000-0000-0000-0000-000000000001	GAO_25KG	Gạo tẻ	ITEM	kg	BULK	18000.00	t
30000000-0000-0000-0000-000000000002	MI_THUNG	Mì tôm thùng 30 gói	ITEM	thùng	BULK	95000.00	t
30000000-0000-0000-0000-000000000003	THUYEN_COMPOSITE	Thuyền composite 5 chỗ	ASSET	chiếc	SERIAL	45000000.00	t
30000000-0000-0000-0000-000000000004	CHUYEN_XE_TAI	Chuyến xe tải 1.5 tấn	SERVICE	chuyến	BULK	2500000.00	t
30000000-0000-0000-0000-000000000005	TNV_HO_TRO	Ca tình nguyện viên	HUMAN	ca	BULK	0.00	t
30000000-0000-0000-0000-000000000006	NUOC_SACH	Nước sạch đóng bình	ITEM	bình	BULK	45000.00	t
30000000-0000-0000-0000-000000000007	AO_PHAO	Áo phao cứu sinh	ITEM	chiếc	BULK	220000.00	t
30000000-0000-0000-0000-000000000008	CHAN_MONG	Chăn mỏng	ITEM	cái	BULK	180000.00	t
30000000-0000-0000-0000-000000000009	THUOC_CO_BAN	Túi thuốc cơ bản	ITEM	túi	BULK	120000.00	t
30000000-0000-0000-0000-000000000010	MAY_PHAT_DIEN	Máy phát điện mini	ASSET	chiếc	SERIAL	12000000.00	t
\.


--
-- TOC entry 6660 (class 0 OID 30258)
-- Dependencies: 226
-- Data for Name: volunteer_profile; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.volunteer_profile (user_id, dob, address_text, cccd_number, driver_license_no, emergency_name, emergency_phone, skills_note, area_note, available_status, verified_status, updated_at, driver_license_class, experience_note, available_days, available_slots, preferred_shift, skills_codes, skills_other, area_codes, area_other, consent_truth, consent_safety, consent_privacy, consent_contact, consents_accepted_at) FROM stdin;
00000000-0000-0000-0000-000000000006	1995-01-01	Huế	046199900000	\N	Người liên hệ 1	0900000090	Tiếp nhận hàng, kiểm đếm, báo cáo hiện trường	Huế	AVAILABLE	VERIFIED	2026-02-01 08:00:00+07	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
00000000-0000-0000-0000-000000000007	1996-02-02	Đà Nẵng	046199900001	B2-4601234511	Người liên hệ 2	0900000091	Lái xe tải nhẹ, vận chuyển, bàn giao tài sản	Đà Nẵng	AVAILABLE	VERIFIED	2026-02-02 08:00:00+07	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
00000000-0000-0000-0000-000000000015	1997-03-03	Quảng Trị	046199900002	\N	Người liên hệ 3	0900000092	Điều phối đội hình, lập biên bản hiện trường	Quảng Trị	AVAILABLE	VERIFIED	2026-02-03 08:00:00+07	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
00000000-0000-0000-0000-000000000016	1998-04-04	Quảng Nam	046199900003	B2-4601234513	Người liên hệ 4	0900000093	Sơ cứu cơ bản, hỗ trợ y tế cộng đồng	Quảng Nam	AVAILABLE	VERIFIED	2026-02-04 08:00:00+07	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
00000000-0000-0000-0000-000000000017	1999-05-05	Quảng Ngãi	046199900004	\N	Người liên hệ 5	0900000094	Vận hành thuyền nhỏ trong vùng ngập	Quảng Ngãi	AVAILABLE	VERIFIED	2026-02-05 08:00:00+07	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
00000000-0000-0000-0000-000000000022	1995-06-06	Quảng Bình	046199900005	B2-4601234515	Người liên hệ 6	0900000095	Điều phối kho và giao nhận	Quảng Bình	AVAILABLE	VERIFIED	2026-02-06 08:00:00+07	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
00000000-0000-0000-0000-000000000023	1996-07-07	Phú Yên	046199900006	\N	Người liên hệ 7	0900000096	Nấu ăn tập trung, chuẩn bị suất ăn nóng	Phú Yên	AVAILABLE	VERIFIED	2026-02-07 08:00:00+07	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
00000000-0000-0000-0000-000000000025	1998-09-09	Quảng Trị	046199900008	\N	Người liên hệ 9	0900000098	Kiểm kê vật tư và nhập kho	Quảng Trị	AVAILABLE	VERIFIED	2026-02-09 08:00:00+07	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
00000000-0000-0000-0000-000000000026	1999-10-10	Quảng Nam	046199900009	B2-4601234519	Người liên hệ 10	0900000099	Hỗ trợ khảo sát thực địa và xác minh	Quảng Nam	AVAILABLE	VERIFIED	2026-02-10 08:00:00+07	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N
00000000-0000-0000-0000-000000000024	1998-06-12	Phường Thuận Hóa, TP Huế	046199900123	B2-4601234511	Nguyễn Thị Lan	0900000090	Từng hỗ trợ kiểm đếm hàng, có xe bán tải nhỏ, biết lập biên bản hiện trường.	Quen đường khu vực Thuận Hóa, Hương Long, có thể đi vùng ngập nếu đi theo đội.	AVAILABLE	PENDING	2026-04-28 08:08:02.734481+07	B2	Đã tham gia đội thanh niên tình nguyện địa phương 2 năm.	["Thứ hai", "Thứ ba", "Thứ tư", "Chủ nhật"]	["Buổi sáng", "Buổi chiều"]	MORNING	["FIELD_VERIFY", "WAREHOUSE", "DRIVER", "REPORTING"]	\N	["Huế", "Quảng Trị"]	\N	t	t	t	t	2026-04-28 08:08:02.734481+07
96b02b85-3731-480c-90f4-1752791c17ab	2004-02-28	123	123123123123	\N	a	0981747104	\N	\N	AVAILABLE	PENDING	2026-04-28 09:04:27.401626+07	NO	\N	["Thứ bảy"]	["Cả ngày"]	ANY	["FIELD_VERIFY", "OTHER"]	abc	["Đà Nẵng"]	\N	t	t	t	t	2026-04-28 09:04:27.401626+07
301ca1a2-b667-44d6-862c-ebe926f86cf9	2004-11-15	124	123412341244	\N	anc	0378110821	\N	\N	AVAILABLE	PENDING	2026-04-29 21:28:36.001212+07	NO	\N	["Thứ tư"]	["Buổi tối"]	EVENING	["BOAT"]	\N	["Đà Nẵng"]	\N	t	t	t	t	2026-04-29 21:28:36.001212+07
cbe97d9d-3c1f-4170-ab30-929edf8f17c2	2004-11-15	Vỹ Dạ, Thành phố huế	046025478978	B1-0111666	Quách Tĩnh	0677894665		Trung tâm thành phố Huế.	AVAILABLE	VERIFIED	2026-05-03 15:41:58.518196+07	A1		["Thứ bảy", "Chủ nhật"]	["Buổi tối", "Buổi chiều"]	AFTERNOON	["FIELD_VERIFY", "DRIVER", "COORDINATION"]	\N	["Huế", "Đà Nẵng"]	\N	t	t	t	t	2026-04-29 21:54:55.822349+07
fd1b21d4-1bbe-4867-a88f-df4269478bda	2004-10-13	Vỹ dạ, thành phố huế	123456789789	dhhehfefef134	Trần Dương Quách Tĩnh	0981747104	\N	\N	AVAILABLE	VERIFIED	2026-05-03 17:14:21.918301+07	A1	Từng tham gia nhiều chiến dịch tình nguyện của Huế	["Thứ hai", "Thứ ba", "Thứ tư"]	["Cả ngày"]	ANY	["FIELD_VERIFY", "DRIVER", "COORDINATION", "COOKING", "OTHER"]	Bơi	["Huế", "Đà Nẵng"]	\N	t	t	t	t	2026-05-03 16:34:11.997227+07
c424be11-7a00-4efa-9f60-4778e1c8f209	2004-05-04	abc	123123123123	\N	Nhi	0924111111	\N	\N	AVAILABLE	PENDING	2026-05-04 18:06:33.887899+07	NO	\N	["Thứ hai"]	["Cả ngày"]	ANY	["FIELD_VERIFY"]	\N	["Đà Nẵng"]	\N	t	t	t	t	2026-05-04 18:06:33.887899+07
8598eefe-b038-4d68-9cd4-b350a6e492d6	2004-11-15	1234 abc	123412341234		abc	0981747104			AVAILABLE	PENDING	2026-05-05 22:48:50.991659+07	NO		["Thứ hai", "Thứ bảy", "Chủ nhật"]	["Buổi sáng"]	MORNING	["FIELD_VERIFY"]	\N	["Huế"]	\N	t	t	t	t	2026-04-28 15:45:47.897793+07
\.


--
-- TOC entry 6663 (class 0 OID 30312)
-- Dependencies: 229
-- Data for Name: yeu_cau; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.yeu_cau (id, requester_user_id, created_by_user_id, title, description, severity, status, contact_name, contact_phone, address_text, lat, lng, affected_people, vulnerable_json, created_at, updated_at, geom, geo, verified_by_admin, verified_at, support_status, support_status_updated_at, is_sos, normalized_address, location_hash, duplicate_of_id, merged_at, merge_note, request_submitter_type) FROM stdin;
eb7e65ce-da68-4601-904c-b7fc033ec7ed	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	sfvddsfvds dsfvfds	dsfgdsv dfdfsbv  sdfvdsfv dfvgdsfgdsf sdfgdfsgds 	MEDIUM	CONVERTED_TO_CAMPAIGN	thgf	0981747104	Vị trí GPS hiện tại	16.4592541	107.5933510	123	{"urgent": true, "evidence": {"note": "", "docNames": ["link_anh.txt"], "imageNames": ["2.jpg", "134134528361596517.jpg"]}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "thien_tai", "locationNote": "Lấy tự động từ thiết bị", "contactAddress": "gfd", "vulnerableGroups": ["tre_em", "nguoi_gia"]}	2026-04-01 20:28:42.622604+07	2026-05-04 20:15:31.413434+07	0101000020E610000021037976F9E55A40CD0D3CAD91753040	0101000020E610000021037976F9E55A40CD0D3CAD91753040	\N	2026-05-04 20:15:29.320697+07	UNASSIGNED	2026-04-01 20:28:42.622604+07	t	vị trí gps hiện tại	cf618b25ee3cc81d035c9d64cb2f43881dde1643f2bda888f244589294b29800	\N	\N	\N	SELF
29ea3e2b-35c9-4d28-b00b-f697fe2c1a54	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Cứu hộ	Cứu ng mắc kẹt Cứu ng mắc kẹt Cứu ng mắc kẹt	HIGH	CONVERTED_TO_CAMPAIGN	Ý Nhi	0312345677	125 Bà Triệu	16.4591876	107.5934201	2	{"urgent": false, "evidence": {"note": "ngập sâu gần 2m", "docNames": ["link_anh.txt"], "imageNames": ["2.jpg"]}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "lu_lut", "locationNote": "Ngập sâu", "contactAddress": "123 Bà Triệu", "vulnerableGroups": ["nguoi_gia"]}	2026-04-01 20:39:37.741791+07	2026-05-04 20:41:08.924379+07	0101000020E610000080924C98FAE55A408EBA8C518D753040	0101000020E610000080924C98FAE55A408EBA8C518D753040	\N	2026-05-04 20:40:53.985549+07	UNASSIGNED	2026-04-01 20:39:37.741791+07	f	125 bà triệu	980c5fdcfaac3f56d62430d3aaa9474e2a11020fc6384ad78b8b92f194c73403	\N	\N	\N	SELF
a3fc9863-9394-4c59-b237-b929177619fc	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	sdf ágfsgv àdsv 	sdf ágfsgv àdsv sdf ágfsgv àdsv sdf ágfsgv àdsv 	MEDIUM	REJECTED	gdd	12321	33 adjfsfd   vfv	16.4592541	107.5933510	123	{"urgent": false, "evidence": {"note": "", "docNames": [], "imageNames": []}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "lu_lut", "locationNote": "Lấy tự động từ thiết bị", "contactAddress": "rè", "vulnerableGroups": ["phu_nu_mang_thai", "nguoi_gia"]}	2026-04-02 09:19:59.598261+07	2026-04-07 18:09:06.614104+07	0101000020E610000021037976F9E55A40CD0D3CAD91753040	0101000020E610000021037976F9E55A40CD0D3CAD91753040	\N	\N	UNASSIGNED	2026-04-02 09:19:59.598261+07	f	33 adjfsfd vfv	bfa4fb4f50d5cac40eb73e3c6225f9d87624dc9a028dbda36ecac150b58900f7	\N	\N	\N	SELF
5727c3cd-4382-4d92-8571-07785b31bde9	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	afasdvagdfg gfbsd	ágf ágf ágf ágf ágf ágf ágf ágf ágf ágf ágf 	MEDIUM	CONVERTED_TO_CAMPAIGN	tưav	0981747104	22 ưdsv	16.4593370	107.5934588	13	{"urgent": false, "evidence": {"note": "", "docNames": [], "imageNames": []}, "senderType": "individual", "contactNote": "ádf", "otpVerified": true, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "lu_lut", "locationNote": "sdf", "contactAddress": "á", "vulnerableGroups": ["nguoi_gia"]}	2026-04-02 09:14:13.661052+07	2026-04-21 19:23:18.661873+07	0101000020E61000007F619E3AFBE55A40BFD7101C97753040	0101000020E61000007F619E3AFBE55A40BFD7101C97753040	\N	2026-04-21 19:23:16.127281+07	UNASSIGNED	2026-04-02 09:14:13.661052+07	f	22 ưdsv	c4f32d21dac1e913b6fb6bd14498dba829a6304dc1e4a7b56f4ae99144b179fa	\N	\N	\N	SELF
6772c0bb-29ff-4765-9eac-44567ff26835	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Ludfsaf	ádf svfsdf ádf svfsdf ádf svfsdf ádf svfsdf 	MEDIUM	FIELD_VERIFYING	abc	0981747104	70 Nguyễn Huệ	16.4590428	107.5933056	123	{"urgent": false, "evidence": {"note": "", "docNames": [], "imageNames": []}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "thien_tai", "locationNote": "Lấy tự động từ thiết bị", "contactAddress": "df", "vulnerableGroups": ["nguoi_gia"]}	2026-04-02 09:06:16.255614+07	2026-05-02 01:33:51.204745+07	0101000020E610000027220DB8F8E55A40DA7635D483753040	0101000020E610000027220DB8F8E55A40DA7635D483753040	\N	\N	UNASSIGNED	2026-04-02 09:06:16.255614+07	f	70 nguyễn huệ	3f4e7cea7f80dbe248da20541bf38d180512ed2844de66d51966accb7e2ad400	\N	\N	\N	SELF
ded7322b-d6ac-445c-b2b4-3edf7ed2e8ba	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Cứu trợ đồ ăn	một thôn bị cô lập,không có lương thực cứu đói	CRITICAL	REJECTED	Trần A	0923456789	Cầu Thanh, Thôn B, Phường Thủy Thanh	16.4595855	107.5935686	70	{"urgent": true, "evidence": {"note": "", "docNames": [], "imageNames": ["volunteer-team-people-stacking-hands-260nw-2540653651.webp"]}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "a@gmail.com", "displayLevel": "public", "incidentType": "khac", "locationNote": "Ngập sâu hơn 1m5, nhiều cây", "contactAddress": "thôn B, Thủy Thanh", "vulnerableGroups": ["nguoi_gia", "ho_ngheo"]}	2026-04-02 14:19:50.367874+07	2026-04-07 18:08:59.601735+07	0101000020E6100000AE3B2707FDE55A403F373465A7753040	0101000020E6100000AE3B2707FDE55A403F373465A7753040	\N	\N	UNASSIGNED	2026-04-02 14:19:50.367874+07	t	cầu thanh, thôn b, phường thủy thanh	5d998a7546bcafbc4b2167f62fd76b0de09b7828e14ad3448a6b22db8bf14344	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000003	Hỗ trợ 35 hộ dân bị sạt lở tại Trà Leng, Nam Trà My	Sau mưa lớn, một số điểm sạt lở làm chia cắt đường đi, người dân cần nhu yếu phẩm, áo ấm và hỗ trợ vận chuyển.	HIGH	CONVERTED_TO_CAMPAIGN	Trần Văn Đức	0901000003	Thôn 1, Trà Leng, Nam Trà My, Quảng Nam	15.3398700	108.0901500	128	{"ghi_chu": "Cần theo dõi các hộ ở khu vực sạt lở", "nhom_uu_tien": ["phụ_nữ_mang_thai", "trẻ_em"]}	2026-02-03 08:00:00+07	2026-02-06 08:00:00+07	0101000020E6100000006F8104C5055B4075C8CD7003AE2E40	0101000020E6100000006F8104C5055B4075C8CD7003AE2E40	00000000-0000-0000-0000-000000000001	2026-02-08 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	f	thôn 1, trà leng, nam trà my, quảng nam	f98ce6c4050a1951b3a94afd19f37de83cf8613c429ec4f92ecc14de12b5f9ca	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000008	Hỗ trợ nước sạch và thực phẩm cho xã Gio Hải	Nước lũ rút chậm, nguồn nước sinh hoạt bị nhiễm bẩn, nhiều hộ dân thiếu nước sạch và gạo.	HIGH	CONVERTED_TO_CAMPAIGN	Hoàng Thị Bích Ngọc	0901000008	Xã Gio Hải, Gio Linh, Quảng Trị	16.9324100	107.1523300	186	{"ghi_chu": "Ưu tiên nước sạch và thuốc cơ bản", "nhom_uu_tien": ["người_già"]}	2026-02-04 08:00:00+07	2026-02-07 08:00:00+07	0101000020E6100000C80C54C6BFC95A409F76F86BB2EE3040	0101000020E6100000C80C54C6BFC95A409F76F86BB2EE3040	00000000-0000-0000-0000-000000000001	2026-02-09 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	f	xã gio hải, gio linh, quảng trị	c9391047ed869d830a38d581ca7b35c6934b432af2deea27985e6e61226a13a7	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000004	00000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000009	Hỗ trợ khẩn cấp cho 60 hộ dân xã Minh Long	Khu vực miền núi bị cô lập do mưa lớn, đường tạm bị sạt, người dân cần mì, thuốc cơ bản và chuyến xe trung chuyển.	HIGH	CONVERTED_TO_CAMPAIGN	Phạm Văn Khoa	0901000009	Xã Long Môn, Minh Long, Quảng Ngãi	14.9543100	108.6961100	233	{"ghi_chu": "Cần hàng khô dễ bảo quản", "nhom_uu_tien": ["trẻ_em"]}	2026-02-05 08:00:00+07	2026-02-08 08:00:00+07	0101000020E6100000CA1AF5108D2C5B40D47D00529BE82D40	0101000020E6100000CA1AF5108D2C5B40D47D00529BE82D40	00000000-0000-0000-0000-000000000001	2026-02-10 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	f	xã long môn, minh long, quảng ngãi	47368b014e477563b2d25021cc151dec8cbafbd775ca490f064a722308966654	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000010	Hỗ trợ 90 hộ dân huyện Lệ Thủy sau mưa trái mùa	Mưa lớn gây ngập cục bộ, nhiều hộ dân cần gạo, chăn mỏng và hỗ trợ vận chuyển vào vùng trũng.	MEDIUM	CONVERTED_TO_CAMPAIGN	Nguyễn Thị Thu Huyền	0901000010	Xã An Thủy, Lệ Thủy, Quảng Bình	17.0857600	106.7053400	305	{"ghi_chu": "Bố trí giao tận nơi khi cần", "nhom_uu_tien": ["người_khuyết_tật"]}	2026-02-06 08:00:00+07	2026-02-09 08:00:00+07	0101000020E6100000E223624A24AD5A40124E0B5EF4153140	0101000020E6100000E223624A24AD5A40124E0B5EF4153140	00000000-0000-0000-0000-000000000001	2026-02-11 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	f	xã an thủy, lệ thủy, quảng bình	540cda3dfbbe5a51f258a947d326996b585babc651fafdc41af40dada5e94a41	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000006	00000000-0000-0000-0000-000000000011	00000000-0000-0000-0000-000000000011	Hỗ trợ ngư dân xã An Ninh Đông sau áp thấp nhiệt đới	Một số hộ dân ven biển bị tốc mái nhà tạm, cần lương thực, nước uống đóng chai và nhân lực dọn dẹp.	HIGH	CONVERTED_TO_CAMPAIGN	Trần Quốc Bảo	0901000011	Xã An Ninh Đông, Tuy An, Phú Yên	13.2711100	109.3012200	142	{"ghi_chu": "Cần thêm dụng cụ vệ sinh và nước uống", "nhom_uu_tien": ["ngư_dân"]}	2026-02-07 08:00:00+07	2026-02-10 08:00:00+07	0101000020E6100000AC39403047535B40B43C0FEECE8A2A40	0101000020E6100000AC39403047535B40B43C0FEECE8A2A40	00000000-0000-0000-0000-000000000001	2026-02-12 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	f	xã an ninh đông, tuy an, phú yên	aa1f8320491be5ad1d5214deed6a4556794c170cf5e582b519ce2d68de0dab4d	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000018	00000000-0000-0000-0000-000000000018	Hỗ trợ 45 hộ dân xã Hòa Bắc bị chia cắt	Nước suối dâng cao làm cô lập thôn vùng núi, cần ca nô nhỏ, nước sạch và thực phẩm khô.	HIGH	CONVERTED_TO_CAMPAIGN	Bùi Thị Ngọc Hà	0901000018	Xã Hòa Bắc, Hòa Vang, Đà Nẵng	16.1955500	107.9928700	171	{"ghi_chu": "Khu vực tiếp cận khó, cần thuyền nhỏ", "nhom_uu_tien": ["trẻ_em", "người_già"]}	2026-02-08 08:00:00+07	2026-02-11 08:00:00+07	0101000020E61000007DCB9C2E8BFF5A4099BB96900F323040	0101000020E61000007DCB9C2E8BFF5A4099BB96900F323040	00000000-0000-0000-0000-000000000001	2026-02-13 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	f	xã hòa bắc, hòa vang, đà nẵng	9158fbfeadb3b3e831c05d3985ba05e65725aa594159fbca3b9c2ecc988a9d98	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000008	00000000-0000-0000-0000-000000000019	00000000-0000-0000-0000-000000000019	Hỗ trợ khu tái định cư vùng ngập Hải Lăng	Nhiều hộ dân mới di dời thiếu nhu yếu phẩm và dụng cụ vệ sinh sau đợt mưa kéo dài.	MEDIUM	CONVERTED_TO_CAMPAIGN	Ngô Văn Thành	0901000019	Xã Hải Trường, Hải Lăng, Quảng Trị	16.7011100	107.1967300	210	{"ghi_chu": "Cần hỗ trợ nhiều nhóm nhu yếu phẩm", "nhom_uu_tien": ["hộ_tái_định_cư"]}	2026-02-09 08:00:00+07	2026-02-12 08:00:00+07	0101000020E610000018096D3997CC5A4008E6E8F17BB33040	0101000020E610000018096D3997CC5A4008E6E8F17BB33040	00000000-0000-0000-0000-000000000001	2026-02-14 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	f	xã hải trường, hải lăng, quảng trị	a4482784c530e91299a3b27a74a6160c52c4162922e33aa60719fad4a2d2059a	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000020	00000000-0000-0000-0000-000000000020	Hỗ trợ 70 hộ dân Phú Mậu sau triều cường	Triều cường làm ngập nhà dân ven sông Hương, cần gạo, nước sạch và thuyền trung chuyển ngắn hạn.	HIGH	CONVERTED_TO_CAMPAIGN	Đặng Thị Mỹ Linh	0901000020	Xã Phú Mậu, Phú Vang, TP Huế	16.5032100	107.6489100	248	{"ghi_chu": "Ưu tiên hộ sống ven sông và nhà thấp", "nhom_uu_tien": ["người_già"]}	2026-02-10 08:00:00+07	2026-02-13 08:00:00+07	0101000020E61000000803CFBD87E95A402905DD5ED2803040	0101000020E61000000803CFBD87E95A402905DD5ED2803040	00000000-0000-0000-0000-000000000001	2026-02-15 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	f	xã phú mậu, phú vang, tp huế	8a71ea915cd5e924698e5dead43ecc5a22d7e6c9160e4a7c65bc99fd5cfb7782	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000010	00000000-0000-0000-0000-000000000021	00000000-0000-0000-0000-000000000021	Hỗ trợ 50 hộ dân xã Phước Sơn bị cô lập	Đường vào xã bị sạt lở cục bộ, cần gói nhu yếu phẩm, xe tải nhẹ và nhóm tình nguyện viên hiện trường.	HIGH	CONVERTED_TO_CAMPAIGN	Lương Văn Hải	0901000021	Xã Phước Thành, Phước Sơn, Quảng Nam	15.3918200	107.8732500	190	{"ghi_chu": "Cần nhóm tình nguyện viên hỗ trợ trực tiếp", "nhom_uu_tien": ["trẻ_em", "người_khuyết_tật"]}	2026-02-11 08:00:00+07	2026-02-14 08:00:00+07	0101000020E6100000D9CEF753E3F75A4062D68BA19CC82E40	0101000020E6100000D9CEF753E3F75A4062D68BA19CC82E40	00000000-0000-0000-0000-000000000001	2026-02-16 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	f	xã phước thành, phước sơn, quảng nam	ee3ecfeb2b0a4b3f84ffd50949cb41cffa608cf0ba857fbadd8d18ec6936a84b	\N	\N	\N	SELF
20000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000002	00000000-0000-0000-0000-000000000002	Hỗ trợ khẩn cấp cho 120 hộ dân phường Thuận An, TP Huế sau lũ	Khu vực ven phá Tam Giang bị ngập sâu sau mưa lớn, nhiều hộ gia đình thiếu lương thực và phương tiện di chuyển tạm thời.	CRITICAL	CONVERTED_TO_CAMPAIGN	Lê Thị Thanh Hà	0901000002	Phường Thuận An, quận Thuận Hóa, TP Huế	16.5701200	107.6375100	420	{"ghi_chu": "Ưu tiên các hộ có trẻ nhỏ và người cao tuổi", "nhom_uu_tien": ["trẻ_em", "người_già"]}	2026-02-02 08:00:00+07	2026-02-05 08:00:00+07	0101000020E6100000DF37BEF6CCE85A40A7CB6262F3913040	0101000020E6100000DF37BEF6CCE85A40A7CB6262F3913040	00000000-0000-0000-0000-000000000001	2026-02-07 08:00:00+07	TEAM_EN_ROUTE	2026-03-29 10:40:14.06589+07	t	phường thuận an, quận thuận hóa, tp huế	0d1259cfd1198b03ab9ff0dddd9c32742f7158a02ede5700eb7619f47223e912	\N	\N	\N	SELF
b3cca5f2-9035-44a8-ac49-a08bb4de1f27	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Abvgdfb	sáv adfvasdvsavsvvasvdsaaaaaaaaaa  ẻges sagf gdsfb dsfgdsfg sdgfdfb	LOW	CONVERTED_TO_CAMPAIGN	test	0910342344	Phường Thuận Hoá, 54000, Việt Nam	16.4605186	107.5804977	123	{"urgent": false, "deadline": "", "editedBy": "admin", "evidence": {"note": "", "docNames": ["admin-request-form-pages.zip"], "imageNames": ["DN26_CPL_KHH_KS_01_Trần Dương Quách Tĩnh.jpg"]}, "households": 0, "senderType": "individual", "contactNote": "", "otpVerified": false, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "thien_tai", "locationNote": "", "sourceChannel": "MANUAL", "contactAddress": "", "editReasonNote": "sdf", "editReasonType": "CALLBACK_UPDATE", "editedFromStatus": "SUBMITTED", "vulnerableGroups": ["nguoi_gia", "tre_em", "phu_nu_mang_thai"], "editedAfterSubmit": true}	2026-04-14 09:49:25.740305+07	2026-04-20 20:10:10.104571+07	0101000020E6100000CE39D3DF26E55A402033068CE4753040	0101000020E6100000CE39D3DF26E55A402033068CE4753040	\N	2026-04-20 20:10:09.419573+07	UNASSIGNED	2026-04-14 09:49:25.740305+07	f	phường thuận hoá, 54000, việt nam	fb4f06d83dfb688c5f5c48c90da51fe53c2d265eaac4d409a59e82fae99e492b	\N	\N	\N	SELF
e4801e17-b110-4e97-b698-aee6aa523703	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Abvgdfb	sáv adfvasdvsavsvvasvdsaaaaaaaaaa  ẻges sagf gdsfb dsfgdsfg sdgfdfb   	LOW	CONVERTED_TO_CAMPAIGN	abcvsfd	0910342344	Phường Thuận Hoá, 54000, Việt Nam	16.4605186	107.5804977	123	{"urgent": true, "editMode": "FULL", "editedAt": "2026-04-14T15:06:04.382758+07:00", "evidence": {"note": "", "docNames": [], "imageNames": []}, "senderType": "individual", "contactNote": "", "otpVerified": true, "_description": "sáv adfvasdvsavsvvasvdsaaaaaaaaaa  ẻges sagf gdsfb dsfgdsfg sdgfdfb", "contactEmail": "", "displayLevel": "public", "incidentType": "thien_tai", "locationNote": "Rẽ phỉa", "contactAddress": "fsdf", "editedAtStatus": "SUBMITTED", "vulnerableGroups": ["tre_em", "nguoi_gia"], "editedAfterSubmit": true, "editedByRequesterId": "301ca1a2-b667-44d6-862c-ebe926f86cf9", "notifyAdminPendingReview": true}	2026-04-11 15:28:20.797959+07	2026-04-20 20:18:29.512984+07	0101000020E6100000CE39D3DF26E55A402033068CE4753040	0101000020E6100000CE39D3DF26E55A402033068CE4753040	\N	2026-04-20 20:18:27.297376+07	UNASSIGNED	2026-04-11 15:28:20.797959+07	t	phường thuận hoá, 54000, việt nam	fb4f06d83dfb688c5f5c48c90da51fe53c2d265eaac4d409a59e82fae99e492b	\N	\N	\N	SELF
d8e3987f-f012-4c28-90c4-46c9c1e85f49	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Ngaapj nuwa nha	ahhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhdd	HIGH	CONVERTED_TO_CAMPAIGN	abc	0981747104	Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam	15.9795612	108.2618362	12	{"urgent": true, "evidence": {"note": "", "docNames": [], "imageNames": []}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "lu_lut", "locationNote": "Lấy tự động từ thiết bị", "contactAddress": "123 ABc", "vulnerableGroups": []}	2026-04-15 14:51:48.357064+07	2026-04-20 20:04:54.583586+07	0101000020E61000002CFA9EECC1105B406CDCAC0B89F52F40	0101000020E61000002CFA9EECC1105B406CDCAC0B89F52F40	\N	2026-04-20 20:04:52.504417+07	UNASSIGNED	2026-04-15 14:51:48.357064+07	t	phân hiệu học viện hành chính và quản trị công tại tỉnh quảng nam, 794, đường trần hưng đạo, phường điện bàn đông, việt nam	6624bdaa1f36df80858885b843733b07cbb7f5fabe6fa351d3a491efaf95a583	\N	\N	\N	SELF
7489cd7a-6a27-4d16-a9ba-2305f8530c68	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Ngaapj nuwa nha	ahhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhdd	HIGH	VERIFIED	Tinh	0912389890	Ưng Bình, Phường Vỹ Dạ, 54000, Việt Nam	16.4819845	107.5932336	12	{"urgent": true, "evidence": {"note": "", "docNames": [], "imageNames": ["erd.pgerd.png"]}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "lu_lut", "locationNote": "", "contactAddress": "12 Uwng Binh", "vulnerableGroups": ["tre_em", "nguoi_gia"]}	2026-04-09 16:26:42.687703+07	2026-04-20 20:21:48.147542+07	0101000020E6100000DBB80F8AF7E55A40CDAD1056637B3040	0101000020E6100000DBB80F8AF7E55A40CDAD1056637B3040	\N	2026-04-20 20:21:48.147542+07	UNASSIGNED	2026-04-09 16:26:42.687703+07	t	ưng bình, phường vỹ dạ, 54000, việt nam	a0864765fd89fa3d03dbbbeb649fe4c01dcb17d1d2d7466ce31c4917c2aafe28	\N	\N	\N	SELF
122f201c-4c03-4208-b4e0-710cadfd1434	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Lũ ngập mái nhà, có ng già và trẻ nhỏ	Nước ngập quá nữa nhà, Nước ngập quá nữa nhà	HIGH	CONVERTED_TO_CAMPAIGN	Nguyễn Hoàng Minh	0345678910	12, Ưng Bình, Phường Vỹ Dạ, 54000, Việt Nam	16.4819845	107.5932336	10	{"urgent": false, "evidence": {"note": "", "docNames": [], "imageNames": ["erd.pgerd.png"]}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "minh@gmail.com", "displayLevel": "public", "incidentType": "lu_lut", "locationNote": "Đường nhỏ, nước xoáy, ngập sâu", "contactAddress": "12 Ưng Bình", "vulnerableGroups": ["tre_em", "nguoi_gia"]}	2026-04-09 09:55:51.777833+07	2026-04-20 20:23:56.672659+07	0101000020E6100000DBB80F8AF7E55A40CDAD1056637B3040	0101000020E6100000DBB80F8AF7E55A40CDAD1056637B3040	\N	2026-04-20 20:23:55.7316+07	UNASSIGNED	2026-04-09 09:55:51.777833+07	f	12, ưng bình, phường vỹ dạ, 54000, việt nam	0c97e020b04b00a11fe4b756906ee065df326db219ea6033e34a39668593f0a3	\N	\N	\N	SELF
3e9786ac-b26c-491f-a0dd-86d19d9510c1	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Yêu cầu ok	jrkjfhshfrgjruyrdg	HIGH	FIELD_VERIFYING	Quách Tĩnh Vô Tâm (không)	0987126261	Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam	15.9520452	108.2921659	14	{"urgent": false, "deadline": "", "editedBy": "admin", "evidence": {"note": "", "docNames": [], "imageNames": ["963cb4b8-88a3-489d-83da-487c45fa4dbe.jpg"]}, "households": 0, "senderType": "individual", "contactNote": "", "otpVerified": false, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "lu_lut", "locationNote": "Lấy tự động từ thiết bị", "sourceChannel": "MANUAL", "contactAddress": "242 Huỳnh Văn Nghệ", "editReasonNote": "Cập nhật bởi admin", "editReasonType": "STANDARDIZE", "editedFromStatus": "FIELD_VERIFYING", "vulnerableGroups": ["tre_em", "nguoi_gia"], "editedAfterSubmit": true}	2026-04-15 15:05:01.220976+07	2026-05-02 01:22:41.944108+07	0101000020E610000069609AD8B2125B40A8A0EC7772E72F40	0101000020E610000069609AD8B2125B40A8A0EC7772E72F40	\N	2026-04-19 16:36:49.919114+07	UNASSIGNED	2026-04-15 15:05:01.220976+07	f	phân hiệu học viện hành chính và quản trị công tại tỉnh quảng nam, 794, đường trần hưng đạo, phường điện bàn đông, việt nam	49ce2f62620c7f44715d5b33dadacc1db021cb48589bdb52d458c4116d9087e4	\N	\N	\N	SELF
818de5d1-8b03-4b3f-a4a4-abcafe69adf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	adscajsdhf	jrkjfhshfrgjruyrdg	HIGH	VERIFIED	qd	0987126261	Phân hiệu Học viện Hành chính và Quản trị công tại tỉnh Quảng Nam, 794, Đường Trần Hưng Đạo, Phường Điện Bàn Đông, Việt Nam	15.9520452	108.2921659	14	{"urgent": false, "editMode": "FULL", "editedAt": "2026-04-15T15:19:43.381194+07:00", "evidence": {"note": "", "docNames": ["/media/requests/doc/2026/04/5eb7a2ed-7eb7-4753-980f-0636da0098b2.docx", "/media/requests/doc/2026/04/0cab9a1e-2765-477b-a25c-4a5fd41a44f6.docx"], "imageNames": ["/media/requests/image/2026/04/a44e0caa-249e-4aab-ade4-b682e6ea16fc.jpg"]}, "senderType": "individual", "contactNote": "", "otpVerified": true, "_description": "jrkjfhshfrgjruyrdg", "contactEmail": "", "displayLevel": "public", "incidentType": "lu_lut", "locationNote": "Lấy tự động từ thiết bị", "contactAddress": "242 Huỳnh Văn Nghệ", "editedAtStatus": "SUBMITTED", "vulnerableGroups": ["tre_em", "nguoi_gia"], "editedAfterSubmit": true, "editedByRequesterId": "301ca1a2-b667-44d6-862c-ebe926f86cf9", "notifyAdminPendingReview": true}	2026-04-15 15:19:15.063566+07	2026-04-20 17:58:05.154613+07	0101000020E610000069609AD8B2125B40A8A0EC7772E72F40	0101000020E610000069609AD8B2125B40A8A0EC7772E72F40	\N	2026-04-20 17:58:05.154613+07	UNASSIGNED	2026-04-15 15:19:15.063566+07	f	phân hiệu học viện hành chính và quản trị công tại tỉnh quảng nam, 794, đường trần hưng đạo, phường điện bàn đông, việt nam	49ce2f62620c7f44715d5b33dadacc1db021cb48589bdb52d458c4116d9087e4	\N	\N	\N	SELF
ea0af09c-e2dd-4b31-a593-7ec96fc3bd85	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	test 1		HIGH	VERIFIED	ababc	0385843994	Đường Xuân Canh, Hà Nội, HI 12323, Việt Nam	15.9795647	108.2618392	123	{"urgent": true, "evidence": {"note": "", "docNames": ["/media/requests/doc/2026/04/920d3dbc-f011-4323-aa36-0130d26a9e2a.webp"], "imageNames": ["/media/requests/image/2026/04/6d1be44e-d281-4136-810f-ac4a7617f66e.jpg"]}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "", "displayLevel": "public", "incidentType": "thien_tai", "locationNote": "Lấy tự động từ thiết bị", "contactAddress": "", "vulnerableGroups": ["tre_em", "nguoi_gia"]}	2026-04-23 12:31:15.712814+07	2026-05-04 20:11:34.656847+07	0101000020E6100000E43334F9C1105B40D1A11D8189F52F40	0101000020E6100000E43334F9C1105B40D1A11D8189F52F40	\N	2026-05-04 20:11:34.656847+07	UNASSIGNED	2026-04-23 12:31:15.712814+07	t	đường xuân canh, hà nội, hi 12323, việt nam	029c542dd957874a0908e4b140f6edbb8e7ed8cecc0bcd6a0daf127e2c4ce051	\N	\N	\N	SELF
aee37eea-fe65-4811-8191-544e3302f224	301ca1a2-b667-44d6-862c-ebe926f86cf9	301ca1a2-b667-44d6-862c-ebe926f86cf9	Ngaapj nuwa nha	ahhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhdd	HIGH	FIELD_VERIFYING	abcd	0981747104	123, 132, Đường Cô Giang, Phước Ninh, Phường Hải Châu, 02363, Việt Nam	16.0615153	108.2214678	12	{"urgent": true, "evidence": {"note": "", "docNames": [], "imageNames": ["/media/requests/image/2026/04/387fddd4-cd9e-42c8-9fc1-fa55ff1c5b6e.jpg"]}, "senderType": "individual", "contactNote": "", "otpVerified": true, "contactEmail": "quachtinhit04@gmail.com", "displayLevel": "public", "incidentType": "lu_lut", "locationNote": "Lấy tự động từ thiết bị", "contactAddress": "123 ABc", "vulnerableGroups": ["tre_em", "nguoi_gia"]}	2026-04-20 18:15:20.602857+07	2026-05-04 20:16:11.342946+07	0101000020E61000007E8747872C0E5B4021B47977BF0F3040	0101000020E61000007E8747872C0E5B4021B47977BF0F3040	\N	2026-04-20 18:15:39.003757+07	UNASSIGNED	2026-04-20 18:15:20.602857+07	t	123, 132, đường cô giang, phước ninh, phường hải châu, 02363, việt nam	ba654b656d5e756ca55835b5860341b0eede91bbca86e2aed561d59776a4fa11	\N	\N	\N	SELF
988a00ff-e703-4218-bbc8-c9ad02ed1baa	fd1b21d4-1bbe-4867-a88f-df4269478bda	fd1b21d4-1bbe-4867-a88f-df4269478bda	Cứu trợ đồ án tốt nghiệp	Deadline dí sát đít mà vẫn chưa hoàn thành, cứu giá	CRITICAL	VERIFIED	Trương Ngọc Ý Nhi	0374685406	77, Nguyễn Huệ, Phú Nhuận, Phường Thuận Hoá, TT 54000, Việt Nam	16.4597330	107.5929610	2	{"urgent": false, "evidence": {"note": "", "docNames": ["/media/requests/doc/2026/05/5bb2f5d2-baf8-45d2-b8aa-911f899ff7c7.pdf"], "imageNames": ["/media/requests/image/2026/05/7ba30a7c-489c-4ad7-8a90-e6f8ffdc993e.png"]}, "senderType": "individual", "contactNote": "", "contactRole": "", "otpVerified": true, "contactEmail": "", "incidentType": "hoa_hoan", "locationNote": "Không thấy điểm cuối", "contactAddress": "Đường Ưng Bình, phường Vỹ Dạ, thành phố Huế", "vulnerableGroups": ["tre_em"]}	2026-05-03 17:02:51.832802+07	2026-05-06 18:50:41.069099+07	0101000020E61000006CB3B112F3E55A4058E4D70FB1753040	0101000020E61000006CB3B112F3E55A4058E4D70FB1753040	\N	2026-05-06 18:50:41.069099+07	UNASSIGNED	2026-05-03 17:02:51.832802+07	f	77, nguyễn huệ, phú nhuận, phường thuận hoá, tt 54000, việt nam	16798c3ef8a9247676039f13431ba545ccb9a57342a16abeadbfe201b0b8a500	\N	\N	\N	REPRESENTATIVE
8eb42cdc-f4ed-4879-b926-799a88b0cae7	c424be11-7a00-4efa-9f60-4778e1c8f209	c424be11-7a00-4efa-9f60-4778e1c8f209	yêu cầu tesst		MEDIUM	CONVERTED_TO_CAMPAIGN	ádf	0987312321	123, 132, Đường Cô Giang, Phước Ninh, Phường Hải Châu, 02363, Việt Nam	16.0615153	108.2214678	123	{"urgent": false, "evidence": {"note": "", "docNames": [], "imageNames": []}, "senderType": "individual", "contactNote": "", "contactRole": "", "otpVerified": true, "contactEmail": "", "incidentType": "thien_tai", "locationNote": "", "contactAddress": "adf", "vulnerableGroups": ["nguoi_gia", "tre_em"]}	2026-05-04 19:36:57.910475+07	2026-05-06 18:51:20.527693+07	0101000020E61000007E8747872C0E5B4021B47977BF0F3040	0101000020E61000007E8747872C0E5B4021B47977BF0F3040	\N	2026-05-06 18:51:18.902324+07	UNASSIGNED	2026-05-04 19:36:57.910475+07	f	123, 132, đường cô giang, phước ninh, phường hải châu, 02363, việt nam	ba654b656d5e756ca55835b5860341b0eede91bbca86e2aed561d59776a4fa11	\N	\N	\N	REPRESENTATIVE
2923d803-dbac-4822-9400-b90e8b8d8f5e	d10719a0-d639-4671-bda2-9d9a07b38157	d10719a0-d639-4671-bda2-9d9a07b38157	Cứu trợ hỏa hoạn	Bất cẩn làm bén lửa trong lúc đang nấu ăn. Dẫn đến bùng cháy	HIGH	CONVERTED_TO_CAMPAIGN	Trương Nhi	0912345678	20, Ưng Bình, Phường Vỹ Dạ, 54000, Việt Nam	16.4819845	107.5932336	1	{"urgent": false, "evidence": {"note": "", "docNames": ["/media/requests/doc/2026/05/cb3878fc-4e11-4ee1-88c7-02f56ff97c7f.pdf"], "imageNames": ["/media/requests/image/2026/05/e99b0f61-dd51-49ad-84fc-fc97562efd5c.jpg", "/media/requests/image/2026/05/84b5784c-979d-496a-979f-80e11ff07674.jpg", "/media/requests/image/2026/05/dd5fedf3-51e8-4c68-bf3f-f01323e808aa.jpg"]}, "senderType": "individual", "contactNote": "", "contactRole": "", "otpVerified": true, "contactEmail": "", "incidentType": "hoa_hoan", "locationNote": "Đường nhỏ, cầu yếu", "contactAddress": "12 Ưng Bình, phường Vỹ Dạ", "vulnerableGroups": ["nguoi_gia"]}	2026-05-06 18:25:41.64439+07	2026-05-06 18:59:31.590278+07	0101000020E6100000DBB80F8AF7E55A40CDAD1056637B3040	0101000020E6100000DBB80F8AF7E55A40CDAD1056637B3040	\N	2026-05-06 18:59:28.996855+07	UNASSIGNED	2026-05-06 18:25:41.64439+07	f	20, ưng bình, phường vỹ dạ, 54000, việt nam	de32f6892bffdd02056234094eb5d1fd7ea22ca06c35d38586f58cf3f533f06c	\N	\N	\N	REPRESENTATIVE
1fb83e1b-4abf-4a64-bfe4-33ef1799be76	d10719a0-d639-4671-bda2-9d9a07b38157	d10719a0-d639-4671-bda2-9d9a07b38157	Cứu trợ lũ lụt	Ngập sâu, cần cứu trợ lương thực	HIGH	SUBMITTED	abc	0378110288	FPT Shop, Đường Điện Biên Phủ, Đà Nẵng, 84236, Việt Nam	16.0656320	108.1838189	10	{"urgent": true, "evidence": {"note": "", "docNames": [], "imageNames": ["/media/requests/image/2026/05/735f6708-4853-4884-9b0f-a334d999bf4a.jpg", "/media/requests/image/2026/05/b05363d0-8f93-46b0-9843-a9eed284f743.jpg"]}, "senderType": "individual", "contactNote": "", "contactRole": "", "otpVerified": true, "contactEmail": "", "incidentType": "lu_lut", "locationNote": "Lấy tự động từ thiết bị", "contactAddress": "124", "vulnerableGroups": ["tre_em", "nguoi_gia"]}	2026-05-07 10:04:39.924005+07	2026-05-07 10:04:39.924005+07	0101000020E6100000C0F858B0C30B5B4032923D42CD103040	0101000020E6100000C0F858B0C30B5B4032923D42CD103040	\N	\N	UNASSIGNED	2026-05-07 10:04:39.924005+07	t	fpt shop, đường điện biên phủ, đà nẵng, 84236, việt nam	c81f9a1b5f96e019da6f2611c1795b7b83486926e0b4c7ac10c7016ff3c800af	\N	\N	\N	SELF
\.


--
-- TOC entry 6700 (class 0 OID 41207)
-- Dependencies: 272
-- Data for Name: yeu_cau_beneficiary; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.yeu_cau_beneficiary (id, yeu_cau_id, kind, name, phone, address_text, affected_people, relation, note, is_primary, created_at, updated_at) FROM stdin;
dc072e86-5e56-4b24-bc74-aa6b18928271	988a00ff-e703-4218-bbc8-c9ad02ed1baa	HOUSEHOLD	Trần Dương Quách Tĩnh	0978456123	ahvnd	2	xyz	\N	t	2026-05-03 17:02:51.832802+07	2026-05-03 17:02:51.832802+07
53d2f860-8b67-4caf-9674-9f00dee9c0de	8eb42cdc-f4ed-4879-b926-799a88b0cae7	INDIVIDUAL	abc	0915555555	\N	\N	\N	\N	t	2026-05-04 19:36:57.910475+07	2026-05-04 19:36:57.910475+07
ea0c4c71-8f28-473e-9b9f-6b69806b9b10	2923d803-dbac-4822-9400-b90e8b8d8f5e	INDIVIDUAL	Nguyễn Thị B	0378945612	20 Ưng Bình, phường Vỹ Dạ, Huế	\N	\N	\N	t	2026-05-06 18:25:41.64439+07	2026-05-06 18:25:41.64439+07
\.


--
-- TOC entry 6693 (class 0 OID 32741)
-- Dependencies: 264
-- Data for Name: yeu_cau_danh_muc; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.yeu_cau_danh_muc (yeu_cau_id, danh_muc_id, is_primary, created_at) FROM stdin;
20000000-0000-0000-0000-000000000002	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000003	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000004	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000005	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000006	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000007	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000008	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000009	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000010	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000001	f3b98bed-4df6-4e1b-b1c4-dfd58eb21052	t	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000003	53567045-ae95-4c28-bd67-604a3ab01243	f	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000006	53567045-ae95-4c28-bd67-604a3ab01243	f	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000007	53567045-ae95-4c28-bd67-604a3ab01243	f	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000009	53567045-ae95-4c28-bd67-604a3ab01243	f	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000004	fc7be0c3-9fb3-4591-9336-c7e0d3234e2e	f	2026-03-29 10:40:14.06589+07
20000000-0000-0000-0000-000000000006	9c3b958f-9c9a-4b4f-8ee7-0a030a4b72e3	f	2026-03-29 10:40:14.06589+07
\.


--
-- TOC entry 6683 (class 0 OID 30864)
-- Dependencies: 249
-- Data for Name: yeu_cau_hoan_tra; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.yeu_cau_hoan_tra (id, chien_dich_id, owner_user_id, method, requested_at, status, note, approved_by_admin, approved_at, scheduled_at, location_note) FROM stdin;
c0000000-0000-0000-0000-000000000001	60000000-0000-0000-0000-000000000001	00000000-0000-0000-0000-000000000005	PICKUP	2026-03-18 11:00:00+07	CLOSED	Đề nghị nhận lại tài sản sau khi chiến dịch kết thúc	00000000-0000-0000-0000-000000000001	2026-03-18 12:00:00+07	2026-03-19 11:00:00+07	Điểm tập kết chiến dịch
c0000000-0000-0000-0000-000000000002	60000000-0000-0000-0000-000000000003	00000000-0000-0000-0000-000000000005	PICKUP	2026-03-20 11:00:00+07	CLOSED	Đề nghị nhận lại tài sản sau khi chiến dịch kết thúc	00000000-0000-0000-0000-000000000001	2026-03-20 12:00:00+07	2026-03-21 11:00:00+07	Điểm tập kết chiến dịch
c0000000-0000-0000-0000-000000000003	60000000-0000-0000-0000-000000000005	00000000-0000-0000-0000-000000000005	PICKUP	2026-03-22 11:00:00+07	CLOSED	Đề nghị nhận lại tài sản sau khi chiến dịch kết thúc	00000000-0000-0000-0000-000000000001	2026-03-22 12:00:00+07	2026-03-23 11:00:00+07	Điểm tập kết chiến dịch
c0000000-0000-0000-0000-000000000004	60000000-0000-0000-0000-000000000007	00000000-0000-0000-0000-000000000005	PICKUP	2026-03-24 11:00:00+07	CLOSED	Đề nghị nhận lại tài sản sau khi chiến dịch kết thúc	00000000-0000-0000-0000-000000000001	2026-03-24 12:00:00+07	2026-03-25 11:00:00+07	Điểm tập kết chiến dịch
c0000000-0000-0000-0000-000000000005	60000000-0000-0000-0000-000000000009	00000000-0000-0000-0000-000000000005	PICKUP	2026-03-26 11:00:00+07	CLOSED	Đề nghị nhận lại tài sản sau khi chiến dịch kết thúc	00000000-0000-0000-0000-000000000001	2026-03-26 12:00:00+07	2026-03-27 11:00:00+07	Điểm tập kết chiến dịch
\.


--
-- TOC entry 6684 (class 0 OID 30898)
-- Dependencies: 250
-- Data for Name: yeu_cau_hoan_tra_item; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.yeu_cau_hoan_tra_item (id, return_request_id, tai_san_id) FROM stdin;
c1000000-0000-0000-0000-000000000001	c0000000-0000-0000-0000-000000000001	b0000000-0000-0000-0000-000000000001
c1000000-0000-0000-0000-000000000002	c0000000-0000-0000-0000-000000000002	b0000000-0000-0000-0000-000000000002
c1000000-0000-0000-0000-000000000003	c0000000-0000-0000-0000-000000000003	b0000000-0000-0000-0000-000000000003
c1000000-0000-0000-0000-000000000004	c0000000-0000-0000-0000-000000000004	b0000000-0000-0000-0000-000000000004
c1000000-0000-0000-0000-000000000005	c0000000-0000-0000-0000-000000000005	b0000000-0000-0000-0000-000000000005
\.


--
-- TOC entry 6665 (class 0 OID 30360)
-- Dependencies: 231
-- Data for Name: yeu_cau_nhu_cau; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.yeu_cau_nhu_cau (id, yeu_cau_id, kind, vat_pham_id, ten_tu_do, unit, qty, amount, note) FROM stdin;
40000000-0000-0000-0000-000000000001	20000000-0000-0000-0000-000000000001	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	58000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000002	20000000-0000-0000-0000-000000000001	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	920.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000003	20000000-0000-0000-0000-000000000001	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	2.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
40000000-0000-0000-0000-000000000004	20000000-0000-0000-0000-000000000002	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	66000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000005	20000000-0000-0000-0000-000000000002	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1040.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000006	20000000-0000-0000-0000-000000000002	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	3.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
40000000-0000-0000-0000-000000000007	20000000-0000-0000-0000-000000000003	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	74000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000008	20000000-0000-0000-0000-000000000003	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1160.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000009	20000000-0000-0000-0000-000000000003	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	1.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
40000000-0000-0000-0000-000000000010	20000000-0000-0000-0000-000000000004	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	82000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000011	20000000-0000-0000-0000-000000000004	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1280.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000012	20000000-0000-0000-0000-000000000004	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	2.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
40000000-0000-0000-0000-000000000013	20000000-0000-0000-0000-000000000005	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	90000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000014	20000000-0000-0000-0000-000000000005	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1400.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000015	20000000-0000-0000-0000-000000000005	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	3.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
40000000-0000-0000-0000-000000000016	20000000-0000-0000-0000-000000000006	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	98000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000017	20000000-0000-0000-0000-000000000006	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1520.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000018	20000000-0000-0000-0000-000000000006	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	1.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
40000000-0000-0000-0000-000000000019	20000000-0000-0000-0000-000000000007	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	106000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000020	20000000-0000-0000-0000-000000000007	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1640.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000021	20000000-0000-0000-0000-000000000007	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	2.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
40000000-0000-0000-0000-000000000022	20000000-0000-0000-0000-000000000008	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	114000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000023	20000000-0000-0000-0000-000000000008	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1760.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000024	20000000-0000-0000-0000-000000000008	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	3.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
40000000-0000-0000-0000-000000000025	20000000-0000-0000-0000-000000000009	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	122000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000026	20000000-0000-0000-0000-000000000009	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	1880.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000027	20000000-0000-0000-0000-000000000009	ASSET	30000000-0000-0000-0000-000000000003	\N	chiếc	1.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
40000000-0000-0000-0000-000000000028	20000000-0000-0000-0000-000000000010	CASH	\N	Quỹ mua nhu yếu phẩm khẩn cấp	\N	\N	130000000.00	Phục vụ mua hàng hóa thiết yếu tại địa phương
40000000-0000-0000-0000-000000000029	20000000-0000-0000-0000-000000000010	ITEM	30000000-0000-0000-0000-000000000001	\N	kg	2000.000	\N	Gạo cấp phát cho các hộ dân bị ảnh hưởng
40000000-0000-0000-0000-000000000030	20000000-0000-0000-0000-000000000010	SERVICE	30000000-0000-0000-0000-000000000004	\N	chuyến	2.000	\N	Hỗ trợ tiếp cận và trung chuyển hàng cứu trợ
963ad1b0-610d-4831-882f-d4330afb815b	eb7e65ce-da68-4601-904c-b7fc033ec7ed	CASH	\N	fds	VNĐ	\N	10000000.00	dsf
319ff5ed-24b9-4437-81c9-fe905211a6bc	eb7e65ce-da68-4601-904c-b7fc033ec7ed	SERVICE	\N	sdf	sdf	1298.000	\N	sdf
efd1c436-b2aa-4a08-8e12-88bf56e9c0bc	29ea3e2b-35c9-4d28-b00b-f697fe2c1a54	HUMAN	\N	Cứu ng	người	2.000	\N	
66e37f2e-a4b1-44cd-a113-b0ee2037cd87	29ea3e2b-35c9-4d28-b00b-f697fe2c1a54	CASH	\N	đồ ăn	VNĐ	\N	100000.00	
271264ad-7411-4fd8-9053-2bd513772941	6772c0bb-29ff-4765-9eac-44567ff26835	CASH	\N	á	VNĐ	\N	14231230000.00	
9d31d743-e722-4dc8-bc23-c8180689ebbb	5727c3cd-4382-4d92-8571-07785b31bde9	CASH	\N	qưd	VNĐ	\N	112000000.00	
96af5793-58b8-4b53-9922-af2243bb784e	a3fc9863-9394-4c59-b237-b929177619fc	CASH	\N	21e	VNĐ	\N	12300000.00	
31d88d77-d955-49a5-b8fa-11a098b32dc1	ded7322b-d6ac-445c-b2b4-3edf7ed2e8ba	ITEM	\N	suất ăn	suất	70.000	\N	
e018744f-129b-479b-8712-f73cde2f2efe	122f201c-4c03-4208-b4e0-710cadfd1434	HUMAN	\N	Tài xế thuyền	người	1.000	\N	
64582dff-4f22-44bb-990b-8ce83ee14dfb	7489cd7a-6a27-4d16-a9ba-2305f8530c68	HUMAN	\N	Ho tro nguoi	nguoi	2.000	\N	
cdd3741d-2576-47c9-8c59-0e1a223f02af	e4801e17-b110-4e97-b698-aee6aa523703	CASH	\N	tiền sửa nhà	VNĐ	\N	100000000.00	tậm 
1fcbaae0-eb98-429a-a731-6a3bad8064e7	e4801e17-b110-4e97-b698-aee6aa523703	ITEM	\N	Thuyền	chiếc	3000.000	\N	ngon
8a355d15-9ef8-4df8-892e-43fc10ca35a4	b3cca5f2-9035-44a8-ac49-a08bb4de1f27	CASH	\N	tiền sửa nhà	VNĐ	\N	100000000.00	tậm
8358156d-99ad-4452-a4e2-11f000ade157	b3cca5f2-9035-44a8-ac49-a08bb4de1f27	ITEM	\N	Thuyền	chiếc	3000.000	\N	ngon
861609c9-df26-4c04-b02d-62c687e1d399	d8e3987f-f012-4c28-90c4-46c9c1e85f49	CASH	\N	sd	VNĐ	\N	100000.00	
2b7c8170-6b44-4d64-946c-778160f666c1	818de5d1-8b03-4b3f-a4a4-abcafe69adf9	CASH	\N	Tiền	VNĐ	\N	10000000.00	
9472201b-ffff-4ffb-83e4-74832f3c58ea	aee37eea-fe65-4811-8191-544e3302f224	CASH	\N	123	VNĐ	\N	12000000.00	
922f3126-b93a-4d16-8f6e-ff125bf911b1	aee37eea-fe65-4811-8191-544e3302f224	CASH	\N	a	VNĐ	\N	10000000000.00	
cab607fe-f373-4de1-9823-731aa96f58f9	aee37eea-fe65-4811-8191-544e3302f224	ITEM	\N	Xe	Chiếc	12.000	\N	
7ea8e4c3-ab0a-444d-a42f-8b392c4c636c	aee37eea-fe65-4811-8191-544e3302f224	HUMAN	\N	Bưng đồ	Người	123.000	\N	
c2652e83-0f79-4817-84b7-a3ae74c69eb7	5727c3cd-4382-4d92-8571-07785b31bde9	ITEM	\N	Thuyền	Chiếc	12.000	\N	
aed82158-ef35-49d4-93d2-e8962b35ea37	ea0af09c-e2dd-4b31-a593-7ec96fc3bd85	CASH	\N	abc	VNĐ	\N	1000000.00	
55db4423-9ac4-4e31-b31d-eef53108073a	ea0af09c-e2dd-4b31-a593-7ec96fc3bd85	ITEM	\N	thuyen	chiec	2.000	\N	
f0dfe64b-3e9e-4b54-bf6d-a0d8025e2d76	3e9786ac-b26c-491f-a0dd-86d19d9510c1	CASH	\N	Tiền	VNĐ	\N	10000000.00	
5555c010-877d-45d6-8533-8f7908609e50	988a00ff-e703-4218-bbc8-c9ad02ed1baa	CASH	\N	Tiền đăng ký đồ án	VNĐ	\N	14000000.00	Cần gấp
d0685fa7-e637-4a98-ad7e-0b38728bd6ec	988a00ff-e703-4218-bbc8-c9ad02ed1baa	ITEM	\N	Lương thực	kg	99.000	\N	
1842ff30-66d2-4cc1-83fc-6573804d0957	988a00ff-e703-4218-bbc8-c9ad02ed1baa	ITEM	\N	Điểm	Điểm	10.000	\N	
4f89007e-c71a-40c3-b927-7308ef37e467	8eb42cdc-f4ed-4879-b926-799a88b0cae7	CASH	\N	abvc	VNĐ	\N	100000.00	
9f6c996b-be77-4cdd-9372-f79a66d3e250	29ea3e2b-35c9-4d28-b00b-f697fe2c1a54	ITEM	\N	Điểm	Điểm	10.000	\N	
a0073a3c-4ed9-4b63-9d5b-77dbccca6f69	2923d803-dbac-4822-9400-b90e8b8d8f5e	ITEM	\N	Gạo	kg	10.000	\N	
109fc600-c43c-454d-8029-b4a8c69a53e7	2923d803-dbac-4822-9400-b90e8b8d8f5e	ITEM	\N	Tủ lạnh	Cái	2.000	\N	
d12c03ed-5292-4535-b04c-ae23cc0ce458	2923d803-dbac-4822-9400-b90e8b8d8f5e	ITEM	\N	Tivi	Cái	2.000	\N	
abc9d6aa-b34f-4702-8d37-b1b6ac57e4bf	2923d803-dbac-4822-9400-b90e8b8d8f5e	CASH	\N	Tiền	đ	\N	100000000.00	
b1a71776-92a9-44c7-80d8-fe10c27c2513	1fb83e1b-4abf-4a64-bfe4-33ef1799be76	CASH	\N	Tiền	VNĐ	\N	10000000.00	
f47f3666-3df8-4333-8948-d241cce6ca3d	1fb83e1b-4abf-4a64-bfe4-33ef1799be76	ITEM	\N	Gạo	kg	100.000	\N	
\.


--
-- TOC entry 6234 (class 2606 OID 30286)
-- Name: attachment attachment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attachment
    ADD CONSTRAINT attachment_pkey PRIMARY KEY (id);


--
-- TOC entry 6345 (class 2606 OID 31043)
-- Name: audit_log audit_log_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_pkey PRIMARY KEY (id);


--
-- TOC entry 6342 (class 2606 OID 31013)
-- Name: bao_cao_hien_truong bao_cao_hien_truong_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bao_cao_hien_truong
    ADD CONSTRAINT bao_cao_hien_truong_pkey PRIMARY KEY (id);


--
-- TOC entry 6375 (class 2606 OID 41100)
-- Name: campaign_open_notification campaign_open_notification_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification
    ADD CONSTRAINT campaign_open_notification_pkey PRIMARY KEY (id);


--
-- TOC entry 6380 (class 2606 OID 41148)
-- Name: campaign_open_notification_recipient campaign_open_notification_recipient_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification_recipient
    ADD CONSTRAINT campaign_open_notification_recipient_pkey PRIMARY KEY (id);


--
-- TOC entry 6386 (class 2606 OID 41182)
-- Name: campaign_open_notification_template campaign_open_notification_template_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification_template
    ADD CONSTRAINT campaign_open_notification_template_code_key UNIQUE (code);


--
-- TOC entry 6388 (class 2606 OID 41180)
-- Name: campaign_open_notification_template campaign_open_notification_template_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification_template
    ADD CONSTRAINT campaign_open_notification_template_pkey PRIMARY KEY (id);


--
-- TOC entry 6397 (class 2606 OID 49466)
-- Name: campaign_report campaign_report_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_report
    ADD CONSTRAINT campaign_report_pkey PRIMARY KEY (id);


--
-- TOC entry 6281 (class 2606 OID 30485)
-- Name: campaign_role campaign_role_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_role
    ADD CONSTRAINT campaign_role_pkey PRIMARY KEY (code);


--
-- TOC entry 6369 (class 2606 OID 32772)
-- Name: chien_dich_danh_muc chien_dich_danh_muc_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_danh_muc
    ADD CONSTRAINT chien_dich_danh_muc_pkey PRIMARY KEY (chien_dich_id, danh_muc_id);


--
-- TOC entry 6390 (class 2606 OID 41193)
-- Name: chien_dich_diem_tap_ket chien_dich_diem_tap_ket_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_diem_tap_ket
    ADD CONSTRAINT chien_dich_diem_tap_ket_pkey PRIMARY KEY (chien_dich_id, diem_tap_ket_id);


--
-- TOC entry 6261 (class 2606 OID 30429)
-- Name: chien_dich chien_dich_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich
    ADD CONSTRAINT chien_dich_pkey PRIMARY KEY (id);


--
-- TOC entry 6263 (class 2606 OID 30431)
-- Name: chien_dich chien_dich_public_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich
    ADD CONSTRAINT chien_dich_public_slug_key UNIQUE (public_slug);


--
-- TOC entry 6283 (class 2606 OID 30495)
-- Name: chien_dich_user_role chien_dich_user_role_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_user_role
    ADD CONSTRAINT chien_dich_user_role_pkey PRIMARY KEY (chien_dich_id, user_id, role_code);


--
-- TOC entry 6362 (class 2606 OID 32740)
-- Name: danh_muc danh_muc_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_muc
    ADD CONSTRAINT danh_muc_code_key UNIQUE (code);


--
-- TOC entry 6364 (class 2606 OID 32738)
-- Name: danh_muc danh_muc_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.danh_muc
    ADD CONSTRAINT danh_muc_pkey PRIMARY KEY (id);


--
-- TOC entry 6271 (class 2606 OID 30453)
-- Name: diem_cuu_tro diem_cuu_tro_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.diem_cuu_tro
    ADD CONSTRAINT diem_cuu_tro_pkey PRIMARY KEY (id);


--
-- TOC entry 6276 (class 2606 OID 30470)
-- Name: diem_tap_ket diem_tap_ket_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.diem_tap_ket
    ADD CONSTRAINT diem_tap_ket_pkey PRIMARY KEY (id);


--
-- TOC entry 6372 (class 2606 OID 32797)
-- Name: dieu_phoi_nhat_ky dieu_phoi_nhat_ky_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dieu_phoi_nhat_ky
    ADD CONSTRAINT dieu_phoi_nhat_ky_pkey PRIMARY KEY (id);


--
-- TOC entry 6293 (class 2606 OID 30598)
-- Name: dong_gop_item dong_gop_item_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dong_gop_item
    ADD CONSTRAINT dong_gop_item_pkey PRIMARY KEY (id);


--
-- TOC entry 6289 (class 2606 OID 30570)
-- Name: dong_gop dong_gop_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dong_gop
    ADD CONSTRAINT dong_gop_pkey PRIMARY KEY (id);


--
-- TOC entry 6237 (class 2606 OID 30305)
-- Name: entity_attachment entity_attachment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entity_attachment
    ADD CONSTRAINT entity_attachment_pkey PRIMARY KEY (id);


--
-- TOC entry 6403 (class 2606 OID 49516)
-- Name: flyway_schema_history flyway_schema_history_pk; Type: CONSTRAINT; Schema: public; Owner: cuutro_user
--

ALTER TABLE ONLY public.flyway_schema_history
    ADD CONSTRAINT flyway_schema_history_pk PRIMARY KEY (installed_rank);


--
-- TOC entry 6297 (class 2606 OID 30629)
-- Name: giao_dich_tien giao_dich_tien_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.giao_dich_tien
    ADD CONSTRAINT giao_dich_tien_pkey PRIMARY KEY (id);


--
-- TOC entry 6340 (class 2606 OID 30989)
-- Name: hoat_dong hoat_dong_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hoat_dong
    ADD CONSTRAINT hoat_dong_pkey PRIMARY KEY (id);


--
-- TOC entry 6314 (class 2606 OID 30775)
-- Name: kho_giao_dich kho_giao_dich_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kho_giao_dich
    ADD CONSTRAINT kho_giao_dich_pkey PRIMARY KEY (id);


--
-- TOC entry 6308 (class 2606 OID 30724)
-- Name: kho kho_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kho
    ADD CONSTRAINT kho_pkey PRIMARY KEY (id);


--
-- TOC entry 6356 (class 2606 OID 31587)
-- Name: lich_su_bien_dong_tk lich_su_bien_dong_tk_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_bien_dong_tk
    ADD CONSTRAINT lich_su_bien_dong_tk_pkey PRIMARY KEY (id);


--
-- TOC entry 6287 (class 2606 OID 30543)
-- Name: nhu_cau nhu_cau_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nhu_cau
    ADD CONSTRAINT nhu_cau_pkey PRIMARY KEY (id);


--
-- TOC entry 6335 (class 2606 OID 30931)
-- Name: phieu_hoan_tra phieu_hoan_tra_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phieu_hoan_tra
    ADD CONSTRAINT phieu_hoan_tra_pkey PRIMARY KEY (id);


--
-- TOC entry 6394 (class 2606 OID 41227)
-- Name: yeu_cau_beneficiary pk_yeu_cau_beneficiary; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_beneficiary
    ADD CONSTRAINT pk_yeu_cau_beneficiary PRIMARY KEY (id);


--
-- TOC entry 6351 (class 2606 OID 31065)
-- Name: public_share public_share_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_share
    ADD CONSTRAINT public_share_pkey PRIMARY KEY (id);


--
-- TOC entry 6353 (class 2606 OID 31067)
-- Name: public_share public_share_token_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_share
    ADD CONSTRAINT public_share_token_key UNIQUE (token);


--
-- TOC entry 6338 (class 2606 OID 30958)
-- Name: su_co_tai_san su_co_tai_san_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.su_co_tai_san
    ADD CONSTRAINT su_co_tai_san_pkey PRIMARY KEY (id);


--
-- TOC entry 6318 (class 2606 OID 30808)
-- Name: tai_san tai_san_asset_tag_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san
    ADD CONSTRAINT tai_san_asset_tag_key UNIQUE (asset_tag);


--
-- TOC entry 6323 (class 2606 OID 30842)
-- Name: tai_san_di_chuyen tai_san_di_chuyen_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san_di_chuyen
    ADD CONSTRAINT tai_san_di_chuyen_pkey PRIMARY KEY (id);


--
-- TOC entry 6320 (class 2606 OID 30806)
-- Name: tai_san tai_san_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san
    ADD CONSTRAINT tai_san_pkey PRIMARY KEY (id);


--
-- TOC entry 6259 (class 2606 OID 30397)
-- Name: tien_tram tien_tram_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tien_tram
    ADD CONSTRAINT tien_tram_pkey PRIMARY KEY (id);


--
-- TOC entry 6305 (class 2606 OID 30696)
-- Name: tiep_nhan_item tiep_nhan_item_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tiep_nhan_item
    ADD CONSTRAINT tiep_nhan_item_pkey PRIMARY KEY (id);


--
-- TOC entry 6302 (class 2606 OID 30660)
-- Name: tiep_nhan tiep_nhan_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tiep_nhan
    ADD CONSTRAINT tiep_nhan_pkey PRIMARY KEY (id);


--
-- TOC entry 6310 (class 2606 OID 30752)
-- Name: ton_kho ton_kho_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ton_kho
    ADD CONSTRAINT ton_kho_pkey PRIMARY KEY (kho_id, vat_pham_id);


--
-- TOC entry 6358 (class 2606 OID 31589)
-- Name: lich_su_bien_dong_tk uq_lich_su_ma_stk; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lich_su_bien_dong_tk
    ADD CONSTRAINT uq_lich_su_ma_stk UNIQUE (ma_gd_ngoai, so_tai_khoan);


--
-- TOC entry 6330 (class 2606 OID 30908)
-- Name: yeu_cau_hoan_tra_item uq_return_asset_once; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_hoan_tra_item
    ADD CONSTRAINT uq_return_asset_once UNIQUE (return_request_id, tai_san_id);


--
-- TOC entry 6230 (class 2606 OID 30252)
-- Name: user_account_role user_account_role_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_account_role
    ADD CONSTRAINT user_account_role_pkey PRIMARY KEY (user_id);


--
-- TOC entry 6224 (class 2606 OID 30242)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 6226 (class 2606 OID 30244)
-- Name: users users_phone_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_phone_key UNIQUE (phone);


--
-- TOC entry 6228 (class 2606 OID 30240)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 6251 (class 2606 OID 30359)
-- Name: vat_pham vat_pham_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vat_pham
    ADD CONSTRAINT vat_pham_code_key UNIQUE (code);


--
-- TOC entry 6253 (class 2606 OID 30357)
-- Name: vat_pham vat_pham_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vat_pham
    ADD CONSTRAINT vat_pham_pkey PRIMARY KEY (id);


--
-- TOC entry 6232 (class 2606 OID 30267)
-- Name: volunteer_profile volunteer_profile_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_profile
    ADD CONSTRAINT volunteer_profile_pkey PRIMARY KEY (user_id);


--
-- TOC entry 6367 (class 2606 OID 32751)
-- Name: yeu_cau_danh_muc yeu_cau_danh_muc_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_danh_muc
    ADD CONSTRAINT yeu_cau_danh_muc_pkey PRIMARY KEY (yeu_cau_id, danh_muc_id);


--
-- TOC entry 6332 (class 2606 OID 30906)
-- Name: yeu_cau_hoan_tra_item yeu_cau_hoan_tra_item_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_hoan_tra_item
    ADD CONSTRAINT yeu_cau_hoan_tra_item_pkey PRIMARY KEY (id);


--
-- TOC entry 6327 (class 2606 OID 30880)
-- Name: yeu_cau_hoan_tra yeu_cau_hoan_tra_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_hoan_tra
    ADD CONSTRAINT yeu_cau_hoan_tra_pkey PRIMARY KEY (id);


--
-- TOC entry 6256 (class 2606 OID 30372)
-- Name: yeu_cau_nhu_cau yeu_cau_nhu_cau_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_nhu_cau
    ADD CONSTRAINT yeu_cau_nhu_cau_pkey PRIMARY KEY (id);


--
-- TOC entry 6249 (class 2606 OID 30330)
-- Name: yeu_cau yeu_cau_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau
    ADD CONSTRAINT yeu_cau_pkey PRIMARY KEY (id);


--
-- TOC entry 6404 (class 1259 OID 49517)
-- Name: flyway_schema_history_s_idx; Type: INDEX; Schema: public; Owner: cuutro_user
--

CREATE INDEX flyway_schema_history_s_idx ON public.flyway_schema_history USING btree (success);


--
-- TOC entry 6321 (class 1259 OID 30863)
-- Name: idx_asset_move_asset; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_asset_move_asset ON public.tai_san_di_chuyen USING btree (tai_san_id, moved_at DESC);


--
-- TOC entry 6235 (class 1259 OID 41183)
-- Name: idx_attachment_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attachment_type ON public.attachment USING btree (attachment_type);


--
-- TOC entry 6346 (class 1259 OID 41184)
-- Name: idx_audit_campaign_open; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_campaign_open ON public.audit_log USING btree (entity_type, action, at_time DESC);


--
-- TOC entry 6347 (class 1259 OID 31049)
-- Name: idx_audit_entity; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_entity ON public.audit_log USING btree (entity_type, entity_id, at_time DESC);


--
-- TOC entry 6348 (class 1259 OID 31050)
-- Name: idx_audit_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_time ON public.audit_log USING btree (at_time DESC);


--
-- TOC entry 6343 (class 1259 OID 31029)
-- Name: idx_bao_cao_hd; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_bao_cao_hd ON public.bao_cao_hien_truong USING btree (hoat_dong_id, status, submitted_at DESC);


--
-- TOC entry 6398 (class 1259 OID 49497)
-- Name: idx_campaign_report_campaign; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_campaign_report_campaign ON public.campaign_report USING btree (campaign_id, created_at DESC);


--
-- TOC entry 6399 (class 1259 OID 49499)
-- Name: idx_campaign_report_pdf_attachment; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_campaign_report_pdf_attachment ON public.campaign_report USING btree (pdf_attachment_id);


--
-- TOC entry 6400 (class 1259 OID 49500)
-- Name: idx_campaign_report_public; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_campaign_report_public ON public.campaign_report USING btree (campaign_id, published_at DESC) WHERE ((status = 'PUBLISHED'::public.campaign_report_status) AND (visibility = 'PUBLIC'::public.campaign_report_visibility));


--
-- TOC entry 6401 (class 1259 OID 49498)
-- Name: idx_campaign_report_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_campaign_report_status ON public.campaign_report USING btree (status, visibility, created_at DESC);


--
-- TOC entry 6284 (class 1259 OID 30516)
-- Name: idx_cd_user_role_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_cd_user_role_user ON public.chien_dich_user_role USING btree (user_id);


--
-- TOC entry 6370 (class 1259 OID 32824)
-- Name: idx_chien_dich_danh_muc_dm; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_chien_dich_danh_muc_dm ON public.chien_dich_danh_muc USING btree (danh_muc_id, chien_dich_id);


--
-- TOC entry 6264 (class 1259 OID 32822)
-- Name: idx_chien_dich_is_sos; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_chien_dich_is_sos ON public.chien_dich USING btree (support_status_updated_at DESC) WHERE (is_sos = true);


--
-- TOC entry 6265 (class 1259 OID 41067)
-- Name: idx_chien_dich_open_notify_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_chien_dich_open_notify_status ON public.chien_dich USING btree (last_open_notification_status);


--
-- TOC entry 6266 (class 1259 OID 41066)
-- Name: idx_chien_dich_opened_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_chien_dich_opened_at ON public.chien_dich USING btree (opened_at DESC);


--
-- TOC entry 6267 (class 1259 OID 30442)
-- Name: idx_chien_dich_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_chien_dich_status ON public.chien_dich USING btree (status, fundraising_end_at);


--
-- TOC entry 6268 (class 1259 OID 32821)
-- Name: idx_chien_dich_support_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_chien_dich_support_status ON public.chien_dich USING btree (support_status, support_status_updated_at DESC);


--
-- TOC entry 6269 (class 1259 OID 32820)
-- Name: idx_chien_dich_verified_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_chien_dich_verified_at ON public.chien_dich USING btree (verified_at DESC) WHERE (verified_at IS NOT NULL);


--
-- TOC entry 6376 (class 1259 OID 41121)
-- Name: idx_con_campaign; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_con_campaign ON public.campaign_open_notification USING btree (chien_dich_id, triggered_at DESC);


--
-- TOC entry 6377 (class 1259 OID 41122)
-- Name: idx_con_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_con_status ON public.campaign_open_notification USING btree (status, triggered_at DESC);


--
-- TOC entry 6381 (class 1259 OID 41160)
-- Name: idx_conr_delivery_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_conr_delivery_status ON public.campaign_open_notification_recipient USING btree (delivery_status);


--
-- TOC entry 6382 (class 1259 OID 41161)
-- Name: idx_conr_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_conr_email ON public.campaign_open_notification_recipient USING btree (email);


--
-- TOC entry 6383 (class 1259 OID 41159)
-- Name: idx_conr_notification; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_conr_notification ON public.campaign_open_notification_recipient USING btree (notification_id);


--
-- TOC entry 6272 (class 1259 OID 30459)
-- Name: idx_diem_cuu_tro_cd; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_diem_cuu_tro_cd ON public.diem_cuu_tro USING btree (chien_dich_id);


--
-- TOC entry 6273 (class 1259 OID 32817)
-- Name: idx_diem_cuu_tro_geo_gix; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_diem_cuu_tro_geo_gix ON public.diem_cuu_tro USING gist (geo);


--
-- TOC entry 6274 (class 1259 OID 32816)
-- Name: idx_diem_cuu_tro_geom_gix; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_diem_cuu_tro_geom_gix ON public.diem_cuu_tro USING gist (geom);


--
-- TOC entry 6277 (class 1259 OID 30476)
-- Name: idx_diem_tap_ket_cd; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_diem_tap_ket_cd ON public.diem_tap_ket USING btree (chien_dich_id);


--
-- TOC entry 6278 (class 1259 OID 32819)
-- Name: idx_diem_tap_ket_geo_gix; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_diem_tap_ket_geo_gix ON public.diem_tap_ket USING gist (geo);


--
-- TOC entry 6279 (class 1259 OID 32818)
-- Name: idx_diem_tap_ket_geom_gix; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_diem_tap_ket_geom_gix ON public.diem_tap_ket USING gist (geom);


--
-- TOC entry 6373 (class 1259 OID 32803)
-- Name: idx_dieu_phoi_nhat_ky_entity; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_dieu_phoi_nhat_ky_entity ON public.dieu_phoi_nhat_ky USING btree (entity_type, entity_id, created_at DESC);


--
-- TOC entry 6290 (class 1259 OID 30581)
-- Name: idx_dong_gop_cd_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_dong_gop_cd_status ON public.dong_gop USING btree (chien_dich_id, status, created_at DESC);


--
-- TOC entry 6294 (class 1259 OID 30614)
-- Name: idx_dong_gop_item_dg; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_dong_gop_item_dg ON public.dong_gop_item USING btree (dong_gop_id);


--
-- TOC entry 6295 (class 1259 OID 30615)
-- Name: idx_dong_gop_item_need; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_dong_gop_item_need ON public.dong_gop_item USING btree (nhu_cau_id);


--
-- TOC entry 6291 (class 1259 OID 30582)
-- Name: idx_dong_gop_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_dong_gop_user ON public.dong_gop USING btree (user_id, created_at DESC);


--
-- TOC entry 6238 (class 1259 OID 30311)
-- Name: idx_entity_attachment_entity; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_entity_attachment_entity ON public.entity_attachment USING btree (entity_type, entity_id);


--
-- TOC entry 6298 (class 1259 OID 30645)
-- Name: idx_giao_dich_tien_dg; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_giao_dich_tien_dg ON public.giao_dich_tien USING btree (dong_gop_id, status);


--
-- TOC entry 6336 (class 1259 OID 30974)
-- Name: idx_issue_asset_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_issue_asset_status ON public.su_co_tai_san USING btree (tai_san_id, status);


--
-- TOC entry 6306 (class 1259 OID 30740)
-- Name: idx_kho_cd; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_kho_cd ON public.kho USING btree (chien_dich_id, kho_type);


--
-- TOC entry 6311 (class 1259 OID 30791)
-- Name: idx_kho_tx_kho_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_kho_tx_kho_time ON public.kho_giao_dich USING btree (kho_id, created_at DESC);


--
-- TOC entry 6312 (class 1259 OID 30792)
-- Name: idx_kho_tx_ref; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_kho_tx_ref ON public.kho_giao_dich USING btree (ref_type, ref_id);


--
-- TOC entry 6354 (class 1259 OID 31590)
-- Name: idx_lich_su_stk_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_lich_su_stk_time ON public.lich_su_bien_dong_tk USING btree (so_tai_khoan, thoi_diem DESC);


--
-- TOC entry 6285 (class 1259 OID 30554)
-- Name: idx_nhu_cau_cd; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_nhu_cau_cd ON public.nhu_cau USING btree (chien_dich_id, status, priority);


--
-- TOC entry 6333 (class 1259 OID 30942)
-- Name: idx_phieu_hoan_tra_req; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_phieu_hoan_tra_req ON public.phieu_hoan_tra USING btree (return_request_id);


--
-- TOC entry 6349 (class 1259 OID 31078)
-- Name: idx_public_share_cd; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_public_share_cd ON public.public_share USING btree (chien_dich_id, revoked_at);


--
-- TOC entry 6328 (class 1259 OID 30919)
-- Name: idx_return_item_req; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_return_item_req ON public.yeu_cau_hoan_tra_item USING btree (return_request_id);


--
-- TOC entry 6324 (class 1259 OID 30896)
-- Name: idx_return_req_cd; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_return_req_cd ON public.yeu_cau_hoan_tra USING btree (chien_dich_id, status, requested_at DESC);


--
-- TOC entry 6325 (class 1259 OID 30897)
-- Name: idx_return_req_owner; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_return_req_owner ON public.yeu_cau_hoan_tra USING btree (owner_user_id, requested_at DESC);


--
-- TOC entry 6315 (class 1259 OID 30830)
-- Name: idx_tai_san_kho; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tai_san_kho ON public.tai_san USING btree (current_kho_id);


--
-- TOC entry 6316 (class 1259 OID 30829)
-- Name: idx_tai_san_owner; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tai_san_owner ON public.tai_san USING btree (owner_user_id, status);


--
-- TOC entry 6257 (class 1259 OID 30413)
-- Name: idx_tien_tram_yc; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tien_tram_yc ON public.tien_tram USING btree (yeu_cau_id, created_at DESC);


--
-- TOC entry 6299 (class 1259 OID 30681)
-- Name: idx_tiep_nhan_cd; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tiep_nhan_cd ON public.tiep_nhan USING btree (chien_dich_id, received_at DESC);


--
-- TOC entry 6300 (class 1259 OID 30682)
-- Name: idx_tiep_nhan_dtk; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tiep_nhan_dtk ON public.tiep_nhan USING btree (diem_tap_ket_id, received_at DESC);


--
-- TOC entry 6303 (class 1259 OID 30712)
-- Name: idx_tiep_nhan_item_tn; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tiep_nhan_item_tn ON public.tiep_nhan_item USING btree (tiep_nhan_id);


--
-- TOC entry 6391 (class 1259 OID 41234)
-- Name: idx_yc_beneficiary_phone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yc_beneficiary_phone ON public.yeu_cau_beneficiary USING btree (phone);


--
-- TOC entry 6392 (class 1259 OID 41233)
-- Name: idx_yc_beneficiary_yc_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yc_beneficiary_yc_id ON public.yeu_cau_beneficiary USING btree (yeu_cau_id);


--
-- TOC entry 6254 (class 1259 OID 30383)
-- Name: idx_yc_need_yc; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yc_need_yc ON public.yeu_cau_nhu_cau USING btree (yeu_cau_id);


--
-- TOC entry 6365 (class 1259 OID 32823)
-- Name: idx_yeu_cau_danh_muc_dm; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_danh_muc_dm ON public.yeu_cau_danh_muc USING btree (danh_muc_id, yeu_cau_id);


--
-- TOC entry 6239 (class 1259 OID 32815)
-- Name: idx_yeu_cau_duplicate_of_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_duplicate_of_id ON public.yeu_cau USING btree (duplicate_of_id);


--
-- TOC entry 6240 (class 1259 OID 32810)
-- Name: idx_yeu_cau_geo_gix; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_geo_gix ON public.yeu_cau USING gist (geo);


--
-- TOC entry 6241 (class 1259 OID 32809)
-- Name: idx_yeu_cau_geom_gix; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_geom_gix ON public.yeu_cau USING gist (geom);


--
-- TOC entry 6242 (class 1259 OID 32813)
-- Name: idx_yeu_cau_is_sos; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_is_sos ON public.yeu_cau USING btree (support_status_updated_at DESC) WHERE (is_sos = true);


--
-- TOC entry 6243 (class 1259 OID 32814)
-- Name: idx_yeu_cau_location_hash; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_location_hash ON public.yeu_cau USING btree (location_hash);


--
-- TOC entry 6244 (class 1259 OID 30342)
-- Name: idx_yeu_cau_severity_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_severity_created ON public.yeu_cau USING btree (severity, created_at DESC);


--
-- TOC entry 6245 (class 1259 OID 30341)
-- Name: idx_yeu_cau_status_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_status_created ON public.yeu_cau USING btree (status, created_at DESC);


--
-- TOC entry 6246 (class 1259 OID 32812)
-- Name: idx_yeu_cau_support_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_support_status ON public.yeu_cau USING btree (support_status, support_status_updated_at DESC);


--
-- TOC entry 6247 (class 1259 OID 32811)
-- Name: idx_yeu_cau_verified_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_yeu_cau_verified_at ON public.yeu_cau USING btree (verified_at DESC) WHERE (verified_at IS NOT NULL);


--
-- TOC entry 6378 (class 1259 OID 41123)
-- Name: uq_con_verify_token; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_con_verify_token ON public.campaign_open_notification USING btree (verify_token) WHERE (verify_token IS NOT NULL);


--
-- TOC entry 6384 (class 1259 OID 41162)
-- Name: uq_conr_notification_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_conr_notification_email ON public.campaign_open_notification_recipient USING btree (notification_id, email);


--
-- TOC entry 6395 (class 1259 OID 41235)
-- Name: uq_yc_beneficiary_one_primary; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_yc_beneficiary_one_primary ON public.yeu_cau_beneficiary USING btree (yeu_cau_id) WHERE (is_primary = true);


--
-- TOC entry 6502 (class 2620 OID 32808)
-- Name: chien_dich trg_chien_dich_support_status_log; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_chien_dich_support_status_log AFTER UPDATE OF support_status ON public.chien_dich FOR EACH ROW EXECUTE FUNCTION public.log_support_status_change('chien_dich');


--
-- TOC entry 6503 (class 2620 OID 32805)
-- Name: diem_cuu_tro trg_diem_cuu_tro_sync_point; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_diem_cuu_tro_sync_point BEFORE INSERT OR UPDATE OF lat, lng ON public.diem_cuu_tro FOR EACH ROW EXECUTE FUNCTION public.sync_point_cols();


--
-- TOC entry 6504 (class 2620 OID 32806)
-- Name: diem_tap_ket trg_diem_tap_ket_sync_point; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_diem_tap_ket_sync_point BEFORE INSERT OR UPDATE OF lat, lng ON public.diem_tap_ket FOR EACH ROW EXECUTE FUNCTION public.sync_point_cols();


--
-- TOC entry 6500 (class 2620 OID 32807)
-- Name: yeu_cau trg_yeu_cau_support_status_log; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_yeu_cau_support_status_log AFTER UPDATE OF support_status ON public.yeu_cau FOR EACH ROW EXECUTE FUNCTION public.log_support_status_change('yeu_cau');


--
-- TOC entry 6501 (class 2620 OID 32804)
-- Name: yeu_cau trg_yeu_cau_sync_map_fields; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_yeu_cau_sync_map_fields BEFORE INSERT OR UPDATE OF lat, lng, address_text ON public.yeu_cau FOR EACH ROW EXECUTE FUNCTION public.sync_yeu_cau_map_fields();


--
-- TOC entry 6407 (class 2606 OID 30287)
-- Name: attachment attachment_uploader_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attachment
    ADD CONSTRAINT attachment_uploader_user_id_fkey FOREIGN KEY (uploader_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6477 (class 2606 OID 31044)
-- Name: audit_log audit_log_actor_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_actor_user_id_fkey FOREIGN KEY (actor_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6474 (class 2606 OID 31024)
-- Name: bao_cao_hien_truong bao_cao_hien_truong_approved_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bao_cao_hien_truong
    ADD CONSTRAINT bao_cao_hien_truong_approved_by_admin_fkey FOREIGN KEY (approved_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6475 (class 2606 OID 31014)
-- Name: bao_cao_hien_truong bao_cao_hien_truong_hoat_dong_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bao_cao_hien_truong
    ADD CONSTRAINT bao_cao_hien_truong_hoat_dong_id_fkey FOREIGN KEY (hoat_dong_id) REFERENCES public.hoat_dong(id) ON DELETE CASCADE;


--
-- TOC entry 6476 (class 2606 OID 31019)
-- Name: bao_cao_hien_truong bao_cao_hien_truong_submitted_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bao_cao_hien_truong
    ADD CONSTRAINT bao_cao_hien_truong_submitted_by_fkey FOREIGN KEY (submitted_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6485 (class 2606 OID 41101)
-- Name: campaign_open_notification campaign_open_notification_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification
    ADD CONSTRAINT campaign_open_notification_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6489 (class 2606 OID 41149)
-- Name: campaign_open_notification_recipient campaign_open_notification_recipient_notification_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification_recipient
    ADD CONSTRAINT campaign_open_notification_recipient_notification_id_fkey FOREIGN KEY (notification_id) REFERENCES public.campaign_open_notification(id) ON DELETE CASCADE;


--
-- TOC entry 6490 (class 2606 OID 41154)
-- Name: campaign_open_notification_recipient campaign_open_notification_recipient_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification_recipient
    ADD CONSTRAINT campaign_open_notification_recipient_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6486 (class 2606 OID 41116)
-- Name: campaign_open_notification campaign_open_notification_signed_attachment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification
    ADD CONSTRAINT campaign_open_notification_signed_attachment_id_fkey FOREIGN KEY (signed_attachment_id) REFERENCES public.attachment(id) ON DELETE SET NULL;


--
-- TOC entry 6487 (class 2606 OID 41111)
-- Name: campaign_open_notification campaign_open_notification_signer_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification
    ADD CONSTRAINT campaign_open_notification_signer_user_id_fkey FOREIGN KEY (signer_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6488 (class 2606 OID 41106)
-- Name: campaign_open_notification campaign_open_notification_triggered_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_open_notification
    ADD CONSTRAINT campaign_open_notification_triggered_by_admin_fkey FOREIGN KEY (triggered_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6494 (class 2606 OID 49467)
-- Name: campaign_report campaign_report_campaign_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_report
    ADD CONSTRAINT campaign_report_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6495 (class 2606 OID 49472)
-- Name: campaign_report campaign_report_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_report
    ADD CONSTRAINT campaign_report_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6496 (class 2606 OID 49477)
-- Name: campaign_report campaign_report_pdf_attachment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_report
    ADD CONSTRAINT campaign_report_pdf_attachment_id_fkey FOREIGN KEY (pdf_attachment_id) REFERENCES public.attachment(id) ON DELETE RESTRICT;


--
-- TOC entry 6497 (class 2606 OID 49487)
-- Name: campaign_report campaign_report_published_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_report
    ADD CONSTRAINT campaign_report_published_by_fkey FOREIGN KEY (published_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6498 (class 2606 OID 49482)
-- Name: campaign_report campaign_report_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_report
    ADD CONSTRAINT campaign_report_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6499 (class 2606 OID 49492)
-- Name: campaign_report campaign_report_unpublished_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_report
    ADD CONSTRAINT campaign_report_unpublished_by_fkey FOREIGN KEY (unpublished_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6418 (class 2606 OID 30437)
-- Name: chien_dich chien_dich_created_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich
    ADD CONSTRAINT chien_dich_created_by_admin_fkey FOREIGN KEY (created_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6482 (class 2606 OID 32773)
-- Name: chien_dich_danh_muc chien_dich_danh_muc_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_danh_muc
    ADD CONSTRAINT chien_dich_danh_muc_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6483 (class 2606 OID 32778)
-- Name: chien_dich_danh_muc chien_dich_danh_muc_danh_muc_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_danh_muc
    ADD CONSTRAINT chien_dich_danh_muc_danh_muc_id_fkey FOREIGN KEY (danh_muc_id) REFERENCES public.danh_muc(id) ON DELETE CASCADE;


--
-- TOC entry 6491 (class 2606 OID 41194)
-- Name: chien_dich_diem_tap_ket chien_dich_diem_tap_ket_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_diem_tap_ket
    ADD CONSTRAINT chien_dich_diem_tap_ket_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6492 (class 2606 OID 41199)
-- Name: chien_dich_diem_tap_ket chien_dich_diem_tap_ket_diem_tap_ket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_diem_tap_ket
    ADD CONSTRAINT chien_dich_diem_tap_ket_diem_tap_ket_id_fkey FOREIGN KEY (diem_tap_ket_id) REFERENCES public.diem_tap_ket(id) ON DELETE CASCADE;


--
-- TOC entry 6419 (class 2606 OID 41061)
-- Name: chien_dich chien_dich_opened_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich
    ADD CONSTRAINT chien_dich_opened_by_admin_fkey FOREIGN KEY (opened_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6425 (class 2606 OID 30511)
-- Name: chien_dich_user_role chien_dich_user_role_assigned_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_user_role
    ADD CONSTRAINT chien_dich_user_role_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6426 (class 2606 OID 30496)
-- Name: chien_dich_user_role chien_dich_user_role_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_user_role
    ADD CONSTRAINT chien_dich_user_role_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6427 (class 2606 OID 30506)
-- Name: chien_dich_user_role chien_dich_user_role_role_code_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_user_role
    ADD CONSTRAINT chien_dich_user_role_role_code_fkey FOREIGN KEY (role_code) REFERENCES public.campaign_role(code) ON DELETE RESTRICT;


--
-- TOC entry 6428 (class 2606 OID 30501)
-- Name: chien_dich_user_role chien_dich_user_role_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich_user_role
    ADD CONSTRAINT chien_dich_user_role_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6420 (class 2606 OID 32717)
-- Name: chien_dich chien_dich_verified_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich
    ADD CONSTRAINT chien_dich_verified_by_admin_fkey FOREIGN KEY (verified_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6421 (class 2606 OID 30432)
-- Name: chien_dich chien_dich_yeu_cau_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich
    ADD CONSTRAINT chien_dich_yeu_cau_id_fkey FOREIGN KEY (yeu_cau_id) REFERENCES public.yeu_cau(id) ON DELETE SET NULL;


--
-- TOC entry 6423 (class 2606 OID 30454)
-- Name: diem_cuu_tro diem_cuu_tro_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.diem_cuu_tro
    ADD CONSTRAINT diem_cuu_tro_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6424 (class 2606 OID 30471)
-- Name: diem_tap_ket diem_tap_ket_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.diem_tap_ket
    ADD CONSTRAINT diem_tap_ket_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6484 (class 2606 OID 32798)
-- Name: dieu_phoi_nhat_ky dieu_phoi_nhat_ky_actor_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dieu_phoi_nhat_ky
    ADD CONSTRAINT dieu_phoi_nhat_ky_actor_user_id_fkey FOREIGN KEY (actor_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6431 (class 2606 OID 30571)
-- Name: dong_gop dong_gop_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dong_gop
    ADD CONSTRAINT dong_gop_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6433 (class 2606 OID 30599)
-- Name: dong_gop_item dong_gop_item_dong_gop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dong_gop_item
    ADD CONSTRAINT dong_gop_item_dong_gop_id_fkey FOREIGN KEY (dong_gop_id) REFERENCES public.dong_gop(id) ON DELETE CASCADE;


--
-- TOC entry 6434 (class 2606 OID 30604)
-- Name: dong_gop_item dong_gop_item_nhu_cau_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dong_gop_item
    ADD CONSTRAINT dong_gop_item_nhu_cau_id_fkey FOREIGN KEY (nhu_cau_id) REFERENCES public.nhu_cau(id) ON DELETE SET NULL;


--
-- TOC entry 6435 (class 2606 OID 30609)
-- Name: dong_gop_item dong_gop_item_vat_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dong_gop_item
    ADD CONSTRAINT dong_gop_item_vat_pham_id_fkey FOREIGN KEY (vat_pham_id) REFERENCES public.vat_pham(id) ON DELETE SET NULL;


--
-- TOC entry 6432 (class 2606 OID 30576)
-- Name: dong_gop dong_gop_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.dong_gop
    ADD CONSTRAINT dong_gop_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6408 (class 2606 OID 30306)
-- Name: entity_attachment entity_attachment_attachment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entity_attachment
    ADD CONSTRAINT entity_attachment_attachment_id_fkey FOREIGN KEY (attachment_id) REFERENCES public.attachment(id) ON DELETE CASCADE;


--
-- TOC entry 6422 (class 2606 OID 41124)
-- Name: chien_dich fk_chien_dich_last_open_notification; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chien_dich
    ADD CONSTRAINT fk_chien_dich_last_open_notification FOREIGN KEY (last_open_notification_id) REFERENCES public.campaign_open_notification(id) ON DELETE SET NULL;


--
-- TOC entry 6493 (class 2606 OID 41228)
-- Name: yeu_cau_beneficiary fk_yc_beneficiary_yc; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_beneficiary
    ADD CONSTRAINT fk_yc_beneficiary_yc FOREIGN KEY (yeu_cau_id) REFERENCES public.yeu_cau(id) ON DELETE CASCADE;


--
-- TOC entry 6436 (class 2606 OID 30630)
-- Name: giao_dich_tien giao_dich_tien_dong_gop_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.giao_dich_tien
    ADD CONSTRAINT giao_dich_tien_dong_gop_id_fkey FOREIGN KEY (dong_gop_id) REFERENCES public.dong_gop(id) ON DELETE CASCADE;


--
-- TOC entry 6437 (class 2606 OID 30635)
-- Name: giao_dich_tien giao_dich_tien_evidence_attachment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.giao_dich_tien
    ADD CONSTRAINT giao_dich_tien_evidence_attachment_id_fkey FOREIGN KEY (evidence_attachment_id) REFERENCES public.attachment(id) ON DELETE SET NULL;


--
-- TOC entry 6438 (class 2606 OID 30640)
-- Name: giao_dich_tien giao_dich_tien_verified_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.giao_dich_tien
    ADD CONSTRAINT giao_dich_tien_verified_by_admin_fkey FOREIGN KEY (verified_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6472 (class 2606 OID 30990)
-- Name: hoat_dong hoat_dong_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hoat_dong
    ADD CONSTRAINT hoat_dong_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6473 (class 2606 OID 30995)
-- Name: hoat_dong hoat_dong_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hoat_dong
    ADD CONSTRAINT hoat_dong_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6446 (class 2606 OID 30725)
-- Name: kho kho_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kho
    ADD CONSTRAINT kho_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6447 (class 2606 OID 30735)
-- Name: kho kho_diem_cuu_tro_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kho
    ADD CONSTRAINT kho_diem_cuu_tro_id_fkey FOREIGN KEY (diem_cuu_tro_id) REFERENCES public.diem_cuu_tro(id) ON DELETE CASCADE;


--
-- TOC entry 6448 (class 2606 OID 30730)
-- Name: kho kho_diem_tap_ket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kho
    ADD CONSTRAINT kho_diem_tap_ket_id_fkey FOREIGN KEY (diem_tap_ket_id) REFERENCES public.diem_tap_ket(id) ON DELETE CASCADE;


--
-- TOC entry 6451 (class 2606 OID 30786)
-- Name: kho_giao_dich kho_giao_dich_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kho_giao_dich
    ADD CONSTRAINT kho_giao_dich_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6452 (class 2606 OID 30776)
-- Name: kho_giao_dich kho_giao_dich_kho_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kho_giao_dich
    ADD CONSTRAINT kho_giao_dich_kho_id_fkey FOREIGN KEY (kho_id) REFERENCES public.kho(id) ON DELETE CASCADE;


--
-- TOC entry 6453 (class 2606 OID 30781)
-- Name: kho_giao_dich kho_giao_dich_vat_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.kho_giao_dich
    ADD CONSTRAINT kho_giao_dich_vat_pham_id_fkey FOREIGN KEY (vat_pham_id) REFERENCES public.vat_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 6429 (class 2606 OID 30544)
-- Name: nhu_cau nhu_cau_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nhu_cau
    ADD CONSTRAINT nhu_cau_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6430 (class 2606 OID 30549)
-- Name: nhu_cau nhu_cau_vat_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.nhu_cau
    ADD CONSTRAINT nhu_cau_vat_pham_id_fkey FOREIGN KEY (vat_pham_id) REFERENCES public.vat_pham(id) ON DELETE SET NULL;


--
-- TOC entry 6467 (class 2606 OID 30937)
-- Name: phieu_hoan_tra phieu_hoan_tra_processed_by_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phieu_hoan_tra
    ADD CONSTRAINT phieu_hoan_tra_processed_by_user_id_fkey FOREIGN KEY (processed_by_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6468 (class 2606 OID 30932)
-- Name: phieu_hoan_tra phieu_hoan_tra_return_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.phieu_hoan_tra
    ADD CONSTRAINT phieu_hoan_tra_return_request_id_fkey FOREIGN KEY (return_request_id) REFERENCES public.yeu_cau_hoan_tra(id) ON DELETE CASCADE;


--
-- TOC entry 6478 (class 2606 OID 31068)
-- Name: public_share public_share_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_share
    ADD CONSTRAINT public_share_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6479 (class 2606 OID 31073)
-- Name: public_share public_share_created_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.public_share
    ADD CONSTRAINT public_share_created_by_admin_fkey FOREIGN KEY (created_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6469 (class 2606 OID 30959)
-- Name: su_co_tai_san su_co_tai_san_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.su_co_tai_san
    ADD CONSTRAINT su_co_tai_san_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE SET NULL;


--
-- TOC entry 6470 (class 2606 OID 30969)
-- Name: su_co_tai_san su_co_tai_san_resolved_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.su_co_tai_san
    ADD CONSTRAINT su_co_tai_san_resolved_by_admin_fkey FOREIGN KEY (resolved_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6471 (class 2606 OID 30964)
-- Name: su_co_tai_san su_co_tai_san_tai_san_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.su_co_tai_san
    ADD CONSTRAINT su_co_tai_san_tai_san_id_fkey FOREIGN KEY (tai_san_id) REFERENCES public.tai_san(id) ON DELETE CASCADE;


--
-- TOC entry 6454 (class 2606 OID 30824)
-- Name: tai_san tai_san_current_kho_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san
    ADD CONSTRAINT tai_san_current_kho_id_fkey FOREIGN KEY (current_kho_id) REFERENCES public.kho(id) ON DELETE SET NULL;


--
-- TOC entry 6458 (class 2606 OID 30848)
-- Name: tai_san_di_chuyen tai_san_di_chuyen_from_kho_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san_di_chuyen
    ADD CONSTRAINT tai_san_di_chuyen_from_kho_id_fkey FOREIGN KEY (from_kho_id) REFERENCES public.kho(id) ON DELETE SET NULL;


--
-- TOC entry 6459 (class 2606 OID 30858)
-- Name: tai_san_di_chuyen tai_san_di_chuyen_moved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san_di_chuyen
    ADD CONSTRAINT tai_san_di_chuyen_moved_by_fkey FOREIGN KEY (moved_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6460 (class 2606 OID 30843)
-- Name: tai_san_di_chuyen tai_san_di_chuyen_tai_san_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san_di_chuyen
    ADD CONSTRAINT tai_san_di_chuyen_tai_san_id_fkey FOREIGN KEY (tai_san_id) REFERENCES public.tai_san(id) ON DELETE CASCADE;


--
-- TOC entry 6461 (class 2606 OID 30853)
-- Name: tai_san_di_chuyen tai_san_di_chuyen_to_kho_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san_di_chuyen
    ADD CONSTRAINT tai_san_di_chuyen_to_kho_id_fkey FOREIGN KEY (to_kho_id) REFERENCES public.kho(id) ON DELETE SET NULL;


--
-- TOC entry 6455 (class 2606 OID 30819)
-- Name: tai_san tai_san_dong_gop_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san
    ADD CONSTRAINT tai_san_dong_gop_item_id_fkey FOREIGN KEY (dong_gop_item_id) REFERENCES public.dong_gop_item(id) ON DELETE SET NULL;


--
-- TOC entry 6456 (class 2606 OID 30814)
-- Name: tai_san tai_san_owner_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san
    ADD CONSTRAINT tai_san_owner_user_id_fkey FOREIGN KEY (owner_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6457 (class 2606 OID 30809)
-- Name: tai_san tai_san_vat_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tai_san
    ADD CONSTRAINT tai_san_vat_pham_id_fkey FOREIGN KEY (vat_pham_id) REFERENCES public.vat_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 6415 (class 2606 OID 30403)
-- Name: tien_tram tien_tram_assigned_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tien_tram
    ADD CONSTRAINT tien_tram_assigned_user_id_fkey FOREIGN KEY (assigned_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6416 (class 2606 OID 30408)
-- Name: tien_tram tien_tram_verified_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tien_tram
    ADD CONSTRAINT tien_tram_verified_by_admin_fkey FOREIGN KEY (verified_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6417 (class 2606 OID 30398)
-- Name: tien_tram tien_tram_yeu_cau_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tien_tram
    ADD CONSTRAINT tien_tram_yeu_cau_id_fkey FOREIGN KEY (yeu_cau_id) REFERENCES public.yeu_cau(id) ON DELETE CASCADE;


--
-- TOC entry 6439 (class 2606 OID 30676)
-- Name: tiep_nhan tiep_nhan_admin_confirmed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tiep_nhan
    ADD CONSTRAINT tiep_nhan_admin_confirmed_by_fkey FOREIGN KEY (admin_confirmed_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6440 (class 2606 OID 30661)
-- Name: tiep_nhan tiep_nhan_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tiep_nhan
    ADD CONSTRAINT tiep_nhan_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6441 (class 2606 OID 30666)
-- Name: tiep_nhan tiep_nhan_diem_tap_ket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tiep_nhan
    ADD CONSTRAINT tiep_nhan_diem_tap_ket_id_fkey FOREIGN KEY (diem_tap_ket_id) REFERENCES public.diem_tap_ket(id) ON DELETE RESTRICT;


--
-- TOC entry 6443 (class 2606 OID 30702)
-- Name: tiep_nhan_item tiep_nhan_item_dong_gop_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tiep_nhan_item
    ADD CONSTRAINT tiep_nhan_item_dong_gop_item_id_fkey FOREIGN KEY (dong_gop_item_id) REFERENCES public.dong_gop_item(id) ON DELETE SET NULL;


--
-- TOC entry 6444 (class 2606 OID 30697)
-- Name: tiep_nhan_item tiep_nhan_item_tiep_nhan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tiep_nhan_item
    ADD CONSTRAINT tiep_nhan_item_tiep_nhan_id_fkey FOREIGN KEY (tiep_nhan_id) REFERENCES public.tiep_nhan(id) ON DELETE CASCADE;


--
-- TOC entry 6445 (class 2606 OID 30707)
-- Name: tiep_nhan_item tiep_nhan_item_vat_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tiep_nhan_item
    ADD CONSTRAINT tiep_nhan_item_vat_pham_id_fkey FOREIGN KEY (vat_pham_id) REFERENCES public.vat_pham(id) ON DELETE SET NULL;


--
-- TOC entry 6442 (class 2606 OID 30671)
-- Name: tiep_nhan tiep_nhan_received_by_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tiep_nhan
    ADD CONSTRAINT tiep_nhan_received_by_user_id_fkey FOREIGN KEY (received_by_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6449 (class 2606 OID 30753)
-- Name: ton_kho ton_kho_kho_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ton_kho
    ADD CONSTRAINT ton_kho_kho_id_fkey FOREIGN KEY (kho_id) REFERENCES public.kho(id) ON DELETE CASCADE;


--
-- TOC entry 6450 (class 2606 OID 30758)
-- Name: ton_kho ton_kho_vat_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ton_kho
    ADD CONSTRAINT ton_kho_vat_pham_id_fkey FOREIGN KEY (vat_pham_id) REFERENCES public.vat_pham(id) ON DELETE RESTRICT;


--
-- TOC entry 6405 (class 2606 OID 30253)
-- Name: user_account_role user_account_role_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_account_role
    ADD CONSTRAINT user_account_role_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6406 (class 2606 OID 30268)
-- Name: volunteer_profile volunteer_profile_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.volunteer_profile
    ADD CONSTRAINT volunteer_profile_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6409 (class 2606 OID 30336)
-- Name: yeu_cau yeu_cau_created_by_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau
    ADD CONSTRAINT yeu_cau_created_by_user_id_fkey FOREIGN KEY (created_by_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6480 (class 2606 OID 32757)
-- Name: yeu_cau_danh_muc yeu_cau_danh_muc_danh_muc_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_danh_muc
    ADD CONSTRAINT yeu_cau_danh_muc_danh_muc_id_fkey FOREIGN KEY (danh_muc_id) REFERENCES public.danh_muc(id) ON DELETE CASCADE;


--
-- TOC entry 6481 (class 2606 OID 32752)
-- Name: yeu_cau_danh_muc yeu_cau_danh_muc_yeu_cau_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_danh_muc
    ADD CONSTRAINT yeu_cau_danh_muc_yeu_cau_id_fkey FOREIGN KEY (yeu_cau_id) REFERENCES public.yeu_cau(id) ON DELETE CASCADE;


--
-- TOC entry 6410 (class 2606 OID 32706)
-- Name: yeu_cau yeu_cau_duplicate_of_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau
    ADD CONSTRAINT yeu_cau_duplicate_of_id_fkey FOREIGN KEY (duplicate_of_id) REFERENCES public.yeu_cau(id) ON DELETE SET NULL;


--
-- TOC entry 6462 (class 2606 OID 30891)
-- Name: yeu_cau_hoan_tra yeu_cau_hoan_tra_approved_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_hoan_tra
    ADD CONSTRAINT yeu_cau_hoan_tra_approved_by_admin_fkey FOREIGN KEY (approved_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6463 (class 2606 OID 30881)
-- Name: yeu_cau_hoan_tra yeu_cau_hoan_tra_chien_dich_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_hoan_tra
    ADD CONSTRAINT yeu_cau_hoan_tra_chien_dich_id_fkey FOREIGN KEY (chien_dich_id) REFERENCES public.chien_dich(id) ON DELETE CASCADE;


--
-- TOC entry 6465 (class 2606 OID 30909)
-- Name: yeu_cau_hoan_tra_item yeu_cau_hoan_tra_item_return_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_hoan_tra_item
    ADD CONSTRAINT yeu_cau_hoan_tra_item_return_request_id_fkey FOREIGN KEY (return_request_id) REFERENCES public.yeu_cau_hoan_tra(id) ON DELETE CASCADE;


--
-- TOC entry 6466 (class 2606 OID 30914)
-- Name: yeu_cau_hoan_tra_item yeu_cau_hoan_tra_item_tai_san_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_hoan_tra_item
    ADD CONSTRAINT yeu_cau_hoan_tra_item_tai_san_id_fkey FOREIGN KEY (tai_san_id) REFERENCES public.tai_san(id) ON DELETE RESTRICT;


--
-- TOC entry 6464 (class 2606 OID 30886)
-- Name: yeu_cau_hoan_tra yeu_cau_hoan_tra_owner_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_hoan_tra
    ADD CONSTRAINT yeu_cau_hoan_tra_owner_user_id_fkey FOREIGN KEY (owner_user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6413 (class 2606 OID 30378)
-- Name: yeu_cau_nhu_cau yeu_cau_nhu_cau_vat_pham_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_nhu_cau
    ADD CONSTRAINT yeu_cau_nhu_cau_vat_pham_id_fkey FOREIGN KEY (vat_pham_id) REFERENCES public.vat_pham(id) ON DELETE SET NULL;


--
-- TOC entry 6414 (class 2606 OID 30373)
-- Name: yeu_cau_nhu_cau yeu_cau_nhu_cau_yeu_cau_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau_nhu_cau
    ADD CONSTRAINT yeu_cau_nhu_cau_yeu_cau_id_fkey FOREIGN KEY (yeu_cau_id) REFERENCES public.yeu_cau(id) ON DELETE CASCADE;


--
-- TOC entry 6411 (class 2606 OID 30331)
-- Name: yeu_cau yeu_cau_requester_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau
    ADD CONSTRAINT yeu_cau_requester_user_id_fkey FOREIGN KEY (requester_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6412 (class 2606 OID 32701)
-- Name: yeu_cau yeu_cau_verified_by_admin_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.yeu_cau
    ADD CONSTRAINT yeu_cau_verified_by_admin_fkey FOREIGN KEY (verified_by_admin) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6708 (class 0 OID 0)
-- Dependencies: 8
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT ALL ON SCHEMA public TO cuutro_user;


--
-- TOC entry 6712 (class 0 OID 0)
-- Dependencies: 227
-- Name: TABLE attachment; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.attachment TO cuutro_user;


--
-- TOC entry 6713 (class 0 OID 0)
-- Dependencies: 255
-- Name: TABLE audit_log; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.audit_log TO cuutro_user;


--
-- TOC entry 6714 (class 0 OID 0)
-- Dependencies: 254
-- Name: TABLE bao_cao_hien_truong; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.bao_cao_hien_truong TO cuutro_user;


--
-- TOC entry 6715 (class 0 OID 0)
-- Dependencies: 268
-- Name: TABLE campaign_open_notification; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.campaign_open_notification TO cuutro_user;


--
-- TOC entry 6716 (class 0 OID 0)
-- Dependencies: 269
-- Name: TABLE campaign_open_notification_recipient; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.campaign_open_notification_recipient TO cuutro_user;


--
-- TOC entry 6717 (class 0 OID 0)
-- Dependencies: 270
-- Name: TABLE campaign_open_notification_template; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.campaign_open_notification_template TO cuutro_user;


--
-- TOC entry 6718 (class 0 OID 0)
-- Dependencies: 273
-- Name: TABLE campaign_report; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.campaign_report TO cuutro_user;


--
-- TOC entry 6719 (class 0 OID 0)
-- Dependencies: 236
-- Name: TABLE campaign_role; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.campaign_role TO cuutro_user;


--
-- TOC entry 6720 (class 0 OID 0)
-- Dependencies: 233
-- Name: TABLE chien_dich; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.chien_dich TO cuutro_user;


--
-- TOC entry 6721 (class 0 OID 0)
-- Dependencies: 265
-- Name: TABLE chien_dich_danh_muc; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.chien_dich_danh_muc TO cuutro_user;


--
-- TOC entry 6722 (class 0 OID 0)
-- Dependencies: 271
-- Name: TABLE chien_dich_diem_tap_ket; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.chien_dich_diem_tap_ket TO cuutro_user;


--
-- TOC entry 6723 (class 0 OID 0)
-- Dependencies: 237
-- Name: TABLE chien_dich_user_role; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.chien_dich_user_role TO cuutro_user;


--
-- TOC entry 6724 (class 0 OID 0)
-- Dependencies: 263
-- Name: TABLE danh_muc; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.danh_muc TO cuutro_user;


--
-- TOC entry 6725 (class 0 OID 0)
-- Dependencies: 234
-- Name: TABLE diem_cuu_tro; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.diem_cuu_tro TO cuutro_user;


--
-- TOC entry 6726 (class 0 OID 0)
-- Dependencies: 235
-- Name: TABLE diem_tap_ket; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.diem_tap_ket TO cuutro_user;


--
-- TOC entry 6727 (class 0 OID 0)
-- Dependencies: 266
-- Name: TABLE dieu_phoi_nhat_ky; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.dieu_phoi_nhat_ky TO cuutro_user;


--
-- TOC entry 6729 (class 0 OID 0)
-- Dependencies: 239
-- Name: TABLE dong_gop; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.dong_gop TO cuutro_user;


--
-- TOC entry 6731 (class 0 OID 0)
-- Dependencies: 240
-- Name: TABLE dong_gop_item; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.dong_gop_item TO cuutro_user;


--
-- TOC entry 6732 (class 0 OID 0)
-- Dependencies: 228
-- Name: TABLE entity_attachment; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.entity_attachment TO cuutro_user;


--
-- TOC entry 6734 (class 0 OID 0)
-- Dependencies: 241
-- Name: TABLE giao_dich_tien; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.giao_dich_tien TO cuutro_user;


--
-- TOC entry 6735 (class 0 OID 0)
-- Dependencies: 253
-- Name: TABLE hoat_dong; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.hoat_dong TO cuutro_user;


--
-- TOC entry 6736 (class 0 OID 0)
-- Dependencies: 244
-- Name: TABLE kho; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.kho TO cuutro_user;


--
-- TOC entry 6737 (class 0 OID 0)
-- Dependencies: 246
-- Name: TABLE kho_giao_dich; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.kho_giao_dich TO cuutro_user;


--
-- TOC entry 6738 (class 0 OID 0)
-- Dependencies: 257
-- Name: TABLE lich_su_bien_dong_tk; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.lich_su_bien_dong_tk TO cuutro_user;


--
-- TOC entry 6739 (class 0 OID 0)
-- Dependencies: 238
-- Name: TABLE nhu_cau; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.nhu_cau TO cuutro_user;


--
-- TOC entry 6740 (class 0 OID 0)
-- Dependencies: 251
-- Name: TABLE phieu_hoan_tra; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.phieu_hoan_tra TO cuutro_user;


--
-- TOC entry 6741 (class 0 OID 0)
-- Dependencies: 256
-- Name: TABLE public_share; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.public_share TO cuutro_user;


--
-- TOC entry 6742 (class 0 OID 0)
-- Dependencies: 252
-- Name: TABLE su_co_tai_san; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.su_co_tai_san TO cuutro_user;


--
-- TOC entry 6743 (class 0 OID 0)
-- Dependencies: 247
-- Name: TABLE tai_san; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.tai_san TO cuutro_user;


--
-- TOC entry 6744 (class 0 OID 0)
-- Dependencies: 248
-- Name: TABLE tai_san_di_chuyen; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.tai_san_di_chuyen TO cuutro_user;


--
-- TOC entry 6745 (class 0 OID 0)
-- Dependencies: 232
-- Name: TABLE tien_tram; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.tien_tram TO cuutro_user;


--
-- TOC entry 6746 (class 0 OID 0)
-- Dependencies: 242
-- Name: TABLE tiep_nhan; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.tiep_nhan TO cuutro_user;


--
-- TOC entry 6747 (class 0 OID 0)
-- Dependencies: 243
-- Name: TABLE tiep_nhan_item; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.tiep_nhan_item TO cuutro_user;


--
-- TOC entry 6748 (class 0 OID 0)
-- Dependencies: 245
-- Name: TABLE ton_kho; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.ton_kho TO cuutro_user;


--
-- TOC entry 6749 (class 0 OID 0)
-- Dependencies: 225
-- Name: TABLE user_account_role; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.user_account_role TO cuutro_user;


--
-- TOC entry 6750 (class 0 OID 0)
-- Dependencies: 224
-- Name: TABLE users; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.users TO cuutro_user;


--
-- TOC entry 6751 (class 0 OID 0)
-- Dependencies: 229
-- Name: TABLE yeu_cau; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.yeu_cau TO cuutro_user;


--
-- TOC entry 6752 (class 0 OID 0)
-- Dependencies: 264
-- Name: TABLE yeu_cau_danh_muc; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.yeu_cau_danh_muc TO cuutro_user;


--
-- TOC entry 6753 (class 0 OID 0)
-- Dependencies: 267
-- Name: TABLE v_map_items; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.v_map_items TO cuutro_user;


--
-- TOC entry 6754 (class 0 OID 0)
-- Dependencies: 230
-- Name: TABLE vat_pham; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.vat_pham TO cuutro_user;


--
-- TOC entry 6760 (class 0 OID 0)
-- Dependencies: 226
-- Name: TABLE volunteer_profile; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.volunteer_profile TO cuutro_user;


--
-- TOC entry 6761 (class 0 OID 0)
-- Dependencies: 272
-- Name: TABLE yeu_cau_beneficiary; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.yeu_cau_beneficiary TO cuutro_user;


--
-- TOC entry 6762 (class 0 OID 0)
-- Dependencies: 249
-- Name: TABLE yeu_cau_hoan_tra; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.yeu_cau_hoan_tra TO cuutro_user;


--
-- TOC entry 6763 (class 0 OID 0)
-- Dependencies: 250
-- Name: TABLE yeu_cau_hoan_tra_item; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.yeu_cau_hoan_tra_item TO cuutro_user;


--
-- TOC entry 6764 (class 0 OID 0)
-- Dependencies: 231
-- Name: TABLE yeu_cau_nhu_cau; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.yeu_cau_nhu_cau TO cuutro_user;


--
-- TOC entry 3324 (class 826 OID 31081)
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT SELECT,INSERT,DELETE,UPDATE ON TABLES TO cuutro_user;


-- Completed on 2026-05-15 20:49:08

--
-- PostgreSQL database dump complete
--

\unrestrict Yv28fmYDovnk3KPbgmbWndahfrNdTgWFeiUxU0pqqhTrrMqv7cY1HvqhhfcXLCo

