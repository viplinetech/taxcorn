-- CreateEnum
CREATE TYPE "BusinessType" AS ENUM ('SOLE_TRADER', 'LIMITED_COMPANY', 'LANDLORD', 'PARTNERSHIP');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'SUPPORT', 'ADMIN');

-- CreateEnum
CREATE TYPE "SubscriptionPlan" AS ENUM ('FREE', 'VAT_ONLY', 'INCOME_TAX_ONLY', 'BUNDLE', 'CT600');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'PAST_DUE', 'CANCELLED', 'TRIALING');

-- CreateEnum
CREATE TYPE "ObligationStatus" AS ENUM ('OPEN', 'SUBMITTED', 'OVERDUE', 'DRAFT');

-- CreateEnum
CREATE TYPE "FilingStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'ACCEPTED', 'REJECTED', 'PROCESSING');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "phone" TEXT,
    "profilePhoto" TEXT,
    "passwordHash" TEXT,
    "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "businessName" TEXT,
    "businessType" "BusinessType",
    "utrNumber" TEXT,
    "vatNumber" TEXT,
    "companyNumber" TEXT,
    "businessAddress" TEXT,
    "onboardingComplete" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HMRCConnection" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT NOT NULL,
    "refreshToken" TEXT NOT NULL,
    "tokenExpiry" TIMESTAMP(3) NOT NULL,
    "governmentGatewayId" TEXT NOT NULL,
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSyncedAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "HMRCConnection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "plan" "SubscriptionPlan" NOT NULL,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "stripeCustomerId" TEXT,
    "stripeSubscriptionId" TEXT,
    "currentPeriodEnd" TIMESTAMP(3),
    "cancelAtPeriodEnd" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VATObligation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "periodKey" TEXT NOT NULL,
    "periodFrom" TIMESTAMP(3) NOT NULL,
    "periodTo" TIMESTAMP(3) NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "status" "ObligationStatus" NOT NULL DEFAULT 'OPEN',
    "hmrcStatus" TEXT,

    CONSTRAINT "VATObligation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VATReturn" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "vatObligationId" TEXT NOT NULL,
    "box1" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "box2" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "box3" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "box4" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "box5" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "box6" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "box7" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "box8" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "box9" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "status" "FilingStatus" NOT NULL DEFAULT 'DRAFT',
    "hmrcReference" TEXT,
    "submittedAt" TIMESTAMP(3),
    "receiptUrl" TEXT,
    "isDraft" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "VATReturn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncomeTaxObligation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taxYear" TEXT NOT NULL,
    "quarter" INTEGER NOT NULL,
    "periodFrom" TIMESTAMP(3) NOT NULL,
    "periodTo" TIMESTAMP(3) NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "status" "ObligationStatus" NOT NULL DEFAULT 'OPEN',

    CONSTRAINT "IncomeTaxObligation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncomeTaxSubmission" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taxYear" TEXT NOT NULL,
    "quarter" INTEGER NOT NULL,
    "income" JSONB NOT NULL,
    "expenses" JSONB NOT NULL,
    "totalIncome" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "totalExpenses" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "netProfit" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "status" "FilingStatus" NOT NULL DEFAULT 'DRAFT',
    "hmrcReference" TEXT,
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "IncomeTaxSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CT600Filing" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "accountingPeriodFrom" TIMESTAMP(3) NOT NULL,
    "accountingPeriodTo" TIMESTAMP(3) NOT NULL,
    "tradingIncome" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "taxDue" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "status" "FilingStatus" NOT NULL DEFAULT 'DRAFT',
    "hmrcReference" TEXT,
    "stripePaymentId" TEXT,
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "CT600Filing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "responseCode" INTEGER NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ipAddress" TEXT,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "lightLogoUrl" TEXT,
    "darkLogoUrl" TEXT,
    "siteIndexable" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" TEXT,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PricingPlan" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "price" DECIMAL(65,30) NOT NULL,
    "period" TEXT NOT NULL,
    "badge" TEXT,
    "highlight" BOOLEAN NOT NULL DEFAULT false,
    "features" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" TEXT,

    CONSTRAINT "PricingPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "actionUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "HMRCConnection_userId_key" ON "HMRCConnection"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PricingPlan_key_key" ON "PricingPlan"("key");

-- AddForeignKey
ALTER TABLE "HMRCConnection" ADD CONSTRAINT "HMRCConnection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VATObligation" ADD CONSTRAINT "VATObligation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VATReturn" ADD CONSTRAINT "VATReturn_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VATReturn" ADD CONSTRAINT "VATReturn_vatObligationId_fkey" FOREIGN KEY ("vatObligationId") REFERENCES "VATObligation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncomeTaxObligation" ADD CONSTRAINT "IncomeTaxObligation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncomeTaxSubmission" ADD CONSTRAINT "IncomeTaxSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CT600Filing" ADD CONSTRAINT "CT600Filing_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
