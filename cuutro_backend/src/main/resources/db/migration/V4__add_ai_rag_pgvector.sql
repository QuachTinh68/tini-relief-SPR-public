-- RAG tables. embedding_json luôn dùng được; cột vector(768) thêm khi đã cài pgvector.

BEGIN;

DO $$
BEGIN
    CREATE EXTENSION IF NOT EXISTS vector;
EXCEPTION
    WHEN insufficient_privilege THEN
        RAISE NOTICE 'Skip CREATE EXTENSION vector: insufficient_privilege';
    WHEN OTHERS THEN
        RAISE NOTICE 'Skip CREATE EXTENSION vector: %', SQLERRM;
END $$;

CREATE TABLE IF NOT EXISTS public.ai_document (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    source_type text NOT NULL,
    module text,
    role_scope text DEFAULT 'PUBLIC' NOT NULL,
    version_no integer DEFAULT 1 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    original_file_name text,
    original_mime_type text,
    source_url text,
    created_by uuid,
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now() NOT NULL,
    CONSTRAINT chk_ai_document_role_scope
        CHECK (role_scope IN ('PUBLIC', 'USER', 'VOLUNTEER', 'ADMIN')),
    CONSTRAINT chk_ai_document_source_type
        CHECK (source_type IN (
            'USECASE', 'USER_GUIDE', 'ADMIN_GUIDE', 'VOLUNTEER_GUIDE',
            'DATABASE_DOC', 'POLICY', 'FAQ', 'OTHER'
        ))
);

CREATE TABLE IF NOT EXISTS public.ai_document_chunk (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id uuid NOT NULL
        REFERENCES public.ai_document(id) ON DELETE CASCADE,
    chunk_index integer NOT NULL,
    heading text,
    content text NOT NULL,
    content_hash text,
    metadata_json jsonb,
    -- JSON array float, ví dụ [0.12,0.03,...] — dùng khi chưa có pgvector hoặc backup
    embedding_json text,
    token_count integer,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now() NOT NULL,
    CONSTRAINT uq_ai_chunk_document_index UNIQUE (document_id, chunk_index)
);

CREATE TABLE IF NOT EXISTS public.ai_chat_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid,
    question text NOT NULL,
    answer text,
    model_name text,
    embedding_model text,
    retrieved_chunks jsonb,
    latency_ms integer,
    error_message text,
    created_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ai_document_active_role
    ON public.ai_document(is_active, role_scope);

CREATE INDEX IF NOT EXISTS idx_ai_document_module
    ON public.ai_document(module);

CREATE INDEX IF NOT EXISTS idx_ai_chunk_document_id
    ON public.ai_document_chunk(document_id);

CREATE INDEX IF NOT EXISTS idx_ai_chunk_active
    ON public.ai_document_chunk(is_active);

-- Nâng cấp pgvector: thêm cột vector + HNSW (chạy tay bởi postgres nếu cần)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'vector') THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'ai_document_chunk'
              AND column_name = 'embedding'
        ) THEN
            ALTER TABLE public.ai_document_chunk
                ADD COLUMN embedding vector(768);
        END IF;

        CREATE INDEX IF NOT EXISTS idx_ai_chunk_embedding_hnsw
            ON public.ai_document_chunk
            USING hnsw (embedding vector_cosine_ops)
            WITH (m = 16, ef_construction = 64);
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Skip pgvector column/index: %', SQLERRM;
END $$;

COMMIT;
