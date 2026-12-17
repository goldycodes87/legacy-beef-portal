-- Quiet launch: a butcher date that exists and books normally through personal
-- start links, but is hidden from the homepage, the funnel listings, and the
-- agents' public availability until Grant publishes it. Gives the waitlist a
-- real head start. Applied to production 2026-12-17.
ALTER TABLE animals ADD COLUMN IF NOT EXISTS quiet boolean NOT NULL DEFAULT false;
