BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'jobs'
      AND column_name = 'summary'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'jobs'
      AND column_name = 'description'
  ) THEN
    ALTER TABLE "jobs" RENAME COLUMN "summary" TO "description";
  END IF;
END $$;

ALTER TABLE "jobs"
  ADD COLUMN IF NOT EXISTS "description" TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "requirements" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "preferred_qualifications" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "benefits" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "jobs"
  ALTER COLUMN "category" DROP NOT NULL,
  ALTER COLUMN "work_mode" DROP NOT NULL,
  ALTER COLUMN "employment_type" DROP NOT NULL,
  ALTER COLUMN "required_experience" DROP NOT NULL,
  ALTER COLUMN "application_deadline" DROP NOT NULL,
  ALTER COLUMN "responsibilities" DROP DEFAULT;

DO $$
DECLARE
  responsibilities_type TEXT;
BEGIN
  SELECT udt_name
  INTO responsibilities_type
  FROM information_schema.columns
  WHERE table_schema = current_schema()
    AND table_name = 'jobs'
    AND column_name = 'responsibilities';

  IF responsibilities_type = 'text' THEN
    ALTER TABLE "jobs"
      ALTER COLUMN "responsibilities" TYPE TEXT[]
      USING CASE
        WHEN btrim("responsibilities") = '' THEN ARRAY[]::TEXT[]
        ELSE ARRAY["responsibilities"]
      END;
  END IF;
END $$;

ALTER TABLE "jobs"
  ALTER COLUMN "responsibilities" SET DEFAULT ARRAY[]::TEXT[];

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'jobs'
      AND column_name = 'required_qualifications'
  ) AND EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'jobs'
      AND column_name = 'required_skills'
  ) THEN
    UPDATE "jobs"
    SET "requirements" = array_remove(
      ARRAY[
        NULLIF(btrim("required_qualifications"), ''),
        NULLIF(btrim("required_skills"), '')
      ],
      NULL::TEXT
    )
    WHERE cardinality("requirements") = 0
      AND (
        btrim("required_qualifications") <> ''
        OR btrim("required_skills") <> ''
      );
  END IF;
END $$;

COMMIT;
