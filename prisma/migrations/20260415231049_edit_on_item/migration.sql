/*
  Warnings:

  - You are about to drop the column `purchasePrice` on the `Item` table. All the data in the column will be lost.
  - You are about to drop the column `salePrice` on the `Item` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name,parentId]` on the table `Item` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "ItemType" AS ENUM ('MATERIAL', 'SUPPLY');

-- DropForeignKey
ALTER TABLE "Transaction" DROP CONSTRAINT "Transaction_customerId_fkey";

-- DropIndex
DROP INDEX "Item_name_key";

-- AlterTable
ALTER TABLE "Item" DROP COLUMN "purchasePrice",
DROP COLUMN "salePrice",
ADD COLUMN     "isLeaf" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "parentId" INTEGER,
ADD COLUMN     "type" "ItemType" NOT NULL DEFAULT 'MATERIAL';

-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "movementType" TEXT,
ADD COLUMN     "warehouse" TEXT;

-- CreateIndex
CREATE INDEX "Item_parentId_idx" ON "Item"("parentId");

-- CreateIndex
CREATE INDEX "Item_type_idx" ON "Item"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Item_name_parentId_key" ON "Item"("name", "parentId");

-- AddForeignKey
ALTER TABLE "Item" ADD CONSTRAINT "Item_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Item"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
