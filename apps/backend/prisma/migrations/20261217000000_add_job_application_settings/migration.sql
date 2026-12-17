-- CreateEnum
CREATE TYPE "ApplicationMethod" AS ENUM ('IYDEED', 'EXTERNAL');

-- CreateEnum
CREATE TYPE "QuestionType" AS ENUM ('YES_NO', 'MULTIPLE_CHOICE', 'TEXT');

-- AlterTable
ALTER TABLE "jobs"
ADD COLUMN "application_method" "ApplicationMethod" NOT NULL DEFAULT 'IYDEED',
ADD COLUMN "external_application_url" TEXT;

-- CreateTable
CREATE TABLE "job_questions" (
    "id" UUID NOT NULL,
    "job_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "type" "QuestionType" NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT false,
    "options" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "job_questions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "job_questions_job_id_position_key" ON "job_questions"("job_id", "position");

-- AddForeignKey
ALTER TABLE "job_questions"
ADD CONSTRAINT "job_questions_job_id_fkey"
FOREIGN KEY ("job_id") REFERENCES "jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
