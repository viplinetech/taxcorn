-- Enables Row Level Security on every application table, with no policies defined.
-- This is a deny-all default for Supabase's anon/authenticated API roles (anyone
-- using supabase-js with the public anon key). It has ZERO effect on this app's own
-- Prisma connection, which uses the "postgres" role and bypasses RLS as the table
-- owner - so nothing about how TaxCorn currently works changes.
--
-- Purpose: closes off the classic Supabase misconfiguration where a future
-- client-side supabase-js call (using the public anon key) would otherwise be able
-- to read/write every row of every table with no restriction at all.
--
-- Run this once in the Supabase SQL Editor after each `prisma migrate dev` that adds
-- a new table, since new tables are NOT RLS-enabled by default.

ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "HMRCConnection" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Subscription" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "VATObligation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "VATReturn" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "IncomeTaxObligation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "IncomeTaxSubmission" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CT600Filing" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SiteSettings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PricingPlan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notification" ENABLE ROW LEVEL SECURITY;
