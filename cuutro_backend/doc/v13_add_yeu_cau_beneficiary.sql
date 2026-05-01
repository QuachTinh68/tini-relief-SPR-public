-- v13 - Add beneficiaries for relief requests (yeu_cau)
-- A relief request may represent one or many beneficiaries.

BEGIN;

ALTER TABLE public.yeu_cau
ADD COLUMN IF NOT EXISTS request_submitter_type text DEFAULT 'SELF' NOT NULL;

-- idempotent add constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'chk_yeu_cau_request_submitter_type'
  ) THEN
    ALTER TABLE public.yeu_cau
      ADD CONSTRAINT chk_yeu_cau_request_submitter_type
      CHECK (
        request_submitter_type IN (
          'SELF',
          'REPRESENTATIVE',
          'LOCAL_AUTHORITY',
          'VOLUNTEER',
          'ADMIN_IMPORT',
          'ORGANIZATION'
        )
      );
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.yeu_cau_beneficiary (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    yeu_cau_id uuid NOT NULL,

    kind text DEFAULT 'INDIVIDUAL' NOT NULL,

    name text NOT NULL,
    phone character varying(20),
    address_text text,

    affected_people integer,

    relation text,
    note text,

    -- IMPORTANT: default false so multiple rows won't violate the unique partial index.
    -- Backend should explicitly set exactly one row as primary when needed.
    is_primary boolean DEFAULT false NOT NULL,

    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,

    CONSTRAINT pk_yeu_cau_beneficiary PRIMARY KEY (id),

    CONSTRAINT fk_yc_beneficiary_yc
        FOREIGN KEY (yeu_cau_id)
        REFERENCES public.yeu_cau(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_yc_beneficiary_kind
        CHECK (
            kind IN (
                'SELF',
                'INDIVIDUAL',
                'HOUSEHOLD',
                'GROUP',
                'ORGANIZATION'
            )
        ),

    CONSTRAINT chk_yc_beneficiary_affected_people
        CHECK (
            affected_people IS NULL OR affected_people >= 0
        )
);

CREATE INDEX IF NOT EXISTS idx_yc_beneficiary_yc_id
ON public.yeu_cau_beneficiary(yeu_cau_id);

CREATE INDEX IF NOT EXISTS idx_yc_beneficiary_phone
ON public.yeu_cau_beneficiary(phone);

CREATE UNIQUE INDEX IF NOT EXISTS uq_yc_beneficiary_one_primary
ON public.yeu_cau_beneficiary(yeu_cau_id)
WHERE is_primary = true;

COMMIT;

