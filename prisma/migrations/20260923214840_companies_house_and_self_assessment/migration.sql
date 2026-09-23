-- CreateTable
CREATE TABLE "CompaniesHouseFiling" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "companyNumber" TEXT NOT NULL,
    "status" "FilingStatus" NOT NULL DEFAULT 'DRAFT',
    "reference" TEXT,
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "CompaniesHouseFiling_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SelfAssessmentReturn" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taxYear" TEXT NOT NULL,
    "totalIncome" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "totalExpenses" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "taxDue" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "status" "FilingStatus" NOT NULL DEFAULT 'DRAFT',
    "hmrcReference" TEXT,
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "SelfAssessmentReturn_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CompaniesHouseFiling" ADD CONSTRAINT "CompaniesHouseFiling_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SelfAssessmentReturn" ADD CONSTRAINT "SelfAssessmentReturn_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
