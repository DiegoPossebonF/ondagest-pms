/*
  Warnings:

  - A unique constraint covering the columns `[organizationId,number]` on the table `Booking` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable (nullable primeiro para permitir o backfill)
ALTER TABLE "Booking" ADD COLUMN "number" INTEGER;

-- Backfill: renumera sequencialmente por organização (ordem de criação)
UPDATE "Booking" AS b
SET "number" = sub.rn
FROM (
  SELECT "id", ROW_NUMBER() OVER (PARTITION BY "organizationId" ORDER BY "id") AS rn
  FROM "Booking"
) AS sub
WHERE b."id" = sub."id";

-- Torna a coluna obrigatória após o backfill
ALTER TABLE "Booking" ALTER COLUMN "number" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Booking_organizationId_number_key" ON "Booking"("organizationId", "number");

-- AlterTable (contador por organização)
ALTER TABLE "Organization" ADD COLUMN "bookingSequence" INTEGER NOT NULL DEFAULT 0;

-- Sincroniza o contador com o maior número já existente de cada organização
UPDATE "Organization" AS o
SET "bookingSequence" = COALESCE(
  (SELECT MAX(b."number") FROM "Booking" b WHERE b."organizationId" = o."id"),
  0
);
