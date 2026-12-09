-- Which landing page a short-form lead came from ('contabilidade', 'contabilidade-carta').
-- Null for the full form and older rows.
ALTER TABLE seller_searches ADD COLUMN IF NOT EXISTS source text;
