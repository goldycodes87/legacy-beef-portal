-- How the person found the ranch ("friend sent me", "googled", "knows Grant"),
-- captured by Taylor, the voice receptionist, on the phone. Free text so
-- nothing a caller says is lost. Applied to production 2026-12-17.
ALTER TABLE customers ADD COLUMN IF NOT EXISTS referral_source text;
ALTER TABLE waitlist  ADD COLUMN IF NOT EXISTS referral_source text;
