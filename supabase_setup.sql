-- Run this once in Supabase -> SQL Editor -> New Query -> Run

CREATE TABLE IF NOT EXISTS "Family" (
  "id" TEXT NOT NULL,
  "serialNumber" TEXT,
  "phone" TEXT NOT NULL,
  "headName" TEXT NOT NULL,
  "address" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Family_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Family_serialNumber_key" ON "Family"("serialNumber");
CREATE UNIQUE INDEX IF NOT EXISTS "Family_phone_key" ON "Family"("phone");
CREATE INDEX IF NOT EXISTS "Family_phone_idx" ON "Family"("phone");
CREATE INDEX IF NOT EXISTS "Family_headName_idx" ON "Family"("headName");
CREATE INDEX IF NOT EXISTS "Family_serialNumber_idx" ON "Family"("serialNumber");

CREATE TABLE IF NOT EXISTS "Member" (
  "id" TEXT NOT NULL,
  "familyId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "relation" TEXT NOT NULL DEFAULT 'Self',
  "phone" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Member_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Member_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "Family"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Member_name_idx" ON "Member"("name");
CREATE INDEX IF NOT EXISTS "Member_familyId_idx" ON "Member"("familyId");

CREATE TABLE IF NOT EXISTS "Measurement" (
  "id" TEXT NOT NULL,
  "memberId" TEXT NOT NULL,
  "garmentType" TEXT NOT NULL,
  "label" TEXT,
  "data" TEXT NOT NULL,
  "unit" TEXT NOT NULL DEFAULT 'inch',
  "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Measurement_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Measurement_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Measurement_memberId_garmentType_recordedAt_idx" ON "Measurement"("memberId", "garmentType", "recordedAt");

CREATE TABLE IF NOT EXISTS "Note" (
  "id" TEXT NOT NULL,
  "memberId" TEXT NOT NULL,
  "text" TEXT,
  "audioUrl" TEXT,
  "audioDuration" INTEGER,
  "garmentTag" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Note_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Note_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Note_memberId_createdAt_idx" ON "Note"("memberId", "createdAt");

CREATE TABLE IF NOT EXISTS "Order" (
  "id" TEXT NOT NULL,
  "billNumber" TEXT,
  "memberId" TEXT NOT NULL,
  "garmentSummary" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "totalAmount" DOUBLE PRECISION,
  "advancePaid" DOUBLE PRECISION,
  "deliveryDate" TIMESTAMP(3),
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Order_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Order_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "Order_billNumber_key" ON "Order"("billNumber");
CREATE INDEX IF NOT EXISTS "Order_billNumber_idx" ON "Order"("billNumber");
CREATE INDEX IF NOT EXISTS "Order_status_deliveryDate_idx" ON "Order"("status", "deliveryDate");
CREATE INDEX IF NOT EXISTS "Order_memberId_createdAt_idx" ON "Order"("memberId", "createdAt");
