-- CreateEnum
CREATE TYPE "CT600FilingScope" AS ENUM ('HMRC_ONLY', 'HMRC_AND_COMPANIES_HOUSE', 'COMPANIES_HOUSE_ONLY');

-- CreateEnum
CREATE TYPE "CT600AccountsType" AS ENUM ('MICRO_ENTITY', 'SMALL_COMPANY');

-- AlterTable
ALTER TABLE "CT600Filing"
  ADD COLUMN     "filingScope" "CT600FilingScope" NOT NULL DEFAULT 'HMRC_ONLY',
  ADD COLUMN     "companyNumber" TEXT,
  ADD COLUMN     "utr" TEXT,
  ADD COLUMN     "isFirstReturn" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN     "accountsType" "CT600AccountsType" NOT NULL DEFAULT 'MICRO_ENTITY',
  ADD COLUMN     "tradingProfit" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "lossesBroughtForward" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "capitalAllowances" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "netTradingProfit" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "propertyIncome" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "chargeableGains" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "profitsBeforeDonations" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "charitableDonations" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "profitsChargeable" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "associatedCompanies" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN     "taxAtMainRate" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "marginalRelief" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "totalAssets" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "totalLiabilities" DECIMAL(65,30) NOT NULL DEFAULT 0,
  ADD COLUMN     "accountsFileName" TEXT,
  ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable: tradingIncome is replaced by the box-level fields above
ALTER TABLE "CT600Filing" DROP COLUMN "tradingIncome";
