/*
  Warnings:

  - You are about to drop the column `passengerId` on the `qr_codes` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[collectorId]` on the table `wallets` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `collectorId` to the `qr_codes` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "qr_codes" DROP CONSTRAINT "qr_codes_passengerId_fkey";

-- DropIndex
DROP INDEX "qr_codes_passengerId_expiresAt_idx";

-- AlterTable
ALTER TABLE "qr_codes" DROP COLUMN "passengerId",
ADD COLUMN     "collectorId" UUID NOT NULL;

-- AlterTable
ALTER TABLE "wallets" ADD COLUMN     "collectorId" UUID,
ALTER COLUMN "passengerId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "qr_codes_collectorId_expiresAt_idx" ON "qr_codes"("collectorId", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_collectorId_key" ON "wallets"("collectorId");

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_collectorId_fkey" FOREIGN KEY ("collectorId") REFERENCES "collectors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qr_codes" ADD CONSTRAINT "qr_codes_collectorId_fkey" FOREIGN KEY ("collectorId") REFERENCES "collectors"("id") ON DELETE CASCADE ON UPDATE CASCADE;
