-- CreateEnum
CREATE TYPE "FamilyKinship" AS ENUM ('pai', 'mae', 'vo', 'va', 'outro');

-- AlterTable
ALTER TABLE "User" ADD COLUMN "familyKinship" "FamilyKinship" NOT NULL DEFAULT 'outro';

-- AlterTable
ALTER TABLE "FamilyRequest" ADD COLUMN "requestedKinship" "FamilyKinship";
